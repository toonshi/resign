export interface RepoInfo {
  name: string;
  description: string;
  files: { path: string; content: string }[];
}

export async function fetchRepoInfo(repoUrl: string): Promise<RepoInfo> {
  // Extract owner and repo name
  const match = repoUrl.match(/github\.com\/([^/]+)\/([^/]+)/);
  if (!match) {
    throw new Error('Invalid GitHub URL');
  }

  const [, owner, repo] = match;
  const baseUrl = `https://api.github.com/repos/${owner}/${repo}`;

  // Fetch basic repo info
  const repoResponse = await fetch(baseUrl);
  if (!repoResponse.ok) {
    throw new Error('Failed to fetch repo info');
  }
  const repoData = await repoResponse.json();

  // Fetch files recursively (limit to some size/depth for now)
  const treeUrl = `${baseUrl}/git/trees/main?recursive=1`;
  const treeResponse = await fetch(treeUrl);
  if (!treeResponse.ok) {
    // Try 'master' branch if 'main' fails
    const masterTreeUrl = `${baseUrl}/git/trees/master?recursive=1`;
    const masterResponse = await fetch(masterTreeUrl);
    if (!masterResponse.ok) {
        throw new Error('Failed to fetch repo tree');
    }
    // Handle master branch
    return processTree(owner, repo, await masterResponse.json(), repoData);
  }

  return processTree(owner, repo, await treeResponse.json(), repoData);
}

async function processTree(owner: string, repo: string, treeData: any, repoData: any): Promise<RepoInfo> {
    const files: { path: string; content: string }[] = [];
    
    // Select relevant files (README, package.json, etc. and key source files)
    const importantFiles = treeData.tree.filter((item: any) => {
        const path = item.path.toLowerCase();
        return (
            path === 'readme.md' ||
            path === 'package.json' ||
            path === 'tsconfig.json' ||
            path.includes('src/') && (path.endsWith('.ts') || path.endsWith('.tsx') || path.endsWith('.js') || path.endsWith('.jsx'))
        );
    }).slice(0, 20); // Limit to 20 files for now to avoid hitting context limits or API rate limits

    for (const file of importantFiles) {
        const fileUrl = `https://raw.githubusercontent.com/${owner}/${repo}/main/${file.path}`;
        const contentResponse = await fetch(fileUrl);
        if (contentResponse.ok) {
            files.push({
                path: file.path,
                content: await contentResponse.text()
            });
        } else {
            // Try master
            const masterFileUrl = `https://raw.githubusercontent.com/${owner}/${repo}/master/${file.path}`;
            const masterContentResponse = await fetch(masterFileUrl);
            if (masterContentResponse.ok) {
                files.push({
                    path: file.path,
                    content: await masterContentResponse.text()
                });
            }
        }
    }

    return {
        name: repoData.name,
        description: repoData.description || '',
        files
    };
}
