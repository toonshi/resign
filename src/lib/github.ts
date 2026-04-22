export interface RepoInfo {
  name: string;
  description: string;
  files: { path: string; content: string }[];
}

export async function fetchRepoInfo(repoUrl: string): Promise<RepoInfo> {
  // Extract owner and repo name, cleaning up potential trailing slashes or .git
  const match = repoUrl.match(/github\.com\/([^/]+)\/([^/]+?)(?:\.git|\/|$)/);
  if (!match) {
    throw new Error('Invalid GitHub URL. Please use the format: https://github.com/owner/repo');
  }

  const [, owner, repo] = match;
  const baseUrl = `https://api.github.com/repos/${owner}/${repo}`;
  
  console.log(`Fetching from GitHub API: ${baseUrl}`);

  const headers: Record<string, string> = {
    'User-Agent': 'Capstone-Report-Generator',
    'Accept': 'application/vnd.github.v3+json',
  };

  if (process.env.GITHUB_TOKEN) {
    headers['Authorization'] = `token ${process.env.GITHUB_TOKEN}`;
  }

  // Fetch basic repo info
  const repoResponse = await fetch(baseUrl, { headers });

  if (!repoResponse.ok) {
    const errorText = await repoResponse.text();
    console.error(`GitHub API Error (${repoResponse.status}):`, errorText);
    throw new Error(`Failed to fetch repo info: ${repoResponse.statusText}`);
  }
  const repoData = await repoResponse.json();

  // Fetch files recursively (limit to some size/depth for now)
  const treeUrl = `${baseUrl}/git/trees/main?recursive=1`;
  const treeResponse = await fetch(treeUrl, { headers });
  
  if (!treeResponse.ok) {
    // Try 'master' branch if 'main' fails
    const masterTreeUrl = `${baseUrl}/git/trees/master?recursive=1`;
    const masterResponse = await fetch(masterTreeUrl, { headers });
    if (!masterResponse.ok) {
        throw new Error('Failed to fetch repo tree');
    }
    // Handle master branch
    return processTree(owner, repo, await masterResponse.json(), repoData, headers);
  }

  return processTree(owner, repo, await treeResponse.json(), repoData, headers);
}

async function processTree(owner: string, repo: string, treeData: any, repoData: any, headers: any): Promise<RepoInfo> {
    const files: { path: string; content: string }[] = [];
    
    // Select relevant files
    const importantFiles = treeData.tree.filter((item: any) => {
        if (item.type !== 'blob') return false;
        const path = item.path.toLowerCase();
        
        // Exclude common large/unnecessary folders
        if (path.includes('node_modules/') || path.includes('.git/') || path.includes('dist/') || path.includes('build/')) {
            return false;
        }

        return (
            path === 'readme.md' ||
            path === 'package.json' ||
            path === 'tsconfig.json' ||
            path === 'requirements.txt' ||
            path.endsWith('.ts') || 
            path.endsWith('.tsx') || 
            path.endsWith('.js') || 
            path.endsWith('.jsx') ||
            path.endsWith('.py') ||
            path.endsWith('.go')
        );
    }).slice(0, 30); // Increased limit to 30 files

    console.log(`Found ${importantFiles.length} relevant files in the repo.`);

    const filePromises = importantFiles.map(async (file: any) => {
        const fileUrl = `https://raw.githubusercontent.com/${owner}/${repo}/main/${file.path}`;
        let contentResponse = await fetch(fileUrl, { headers });
        
        if (!contentResponse.ok) {
            const masterFileUrl = `https://raw.githubusercontent.com/${owner}/${repo}/master/${file.path}`;
            contentResponse = await fetch(masterFileUrl, { headers });
        }

        if (contentResponse.ok) {
            return {
                path: file.path,
                content: await contentResponse.text()
            };
        }
        return null;
    });

    const results = await Promise.all(filePromises);
    files.push(...results.filter((f): f is { path: string; content: string } => f !== null));

    return {
        name: repoData.name,
        description: repoData.description || '',
        files
    };
}
