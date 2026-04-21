import { google } from '@ai-sdk/google';
import { streamText } from 'ai';
import { fetchRepoInfo } from '@/lib/github';

export const maxDuration = 60; // Set a longer duration if needed

export async function POST(req: Request) {
  const { repoUrl, template } = await req.json();

  if (!repoUrl) {
    return new Response('Missing repoUrl', { status: 400 });
  }

  try {
    const repoInfo = await fetchRepoInfo(repoUrl);
    
    // Prepare the files for the LLM
    const filesContent = repoInfo.files.map(f => `File: ${f.path}\n\n${f.content}`).join('\n\n---\n\n');

    const prompt = `
      You are an expert technical writer specializing in academic capstone reports for Computer Science.
      I have a GitHub repository for a project called "${repoInfo.name}".
      Description: ${repoInfo.description}

      Below are some key files from the repository:
      ${filesContent}

      Generate a comprehensive capstone report based on this project. 
      The report should include:
      1. Abstract: A concise summary of the project.
      2. System Architecture: A detailed explanation of the architecture, including components, data flow, and technologies used.
      3. Implementation Details: Key features and how they were implemented.
      4. Testing: Strategies and results.
      5. Conclusion: Summary of findings and future work.
      6. References: APA style references for technologies used.

      If you include diagrams, use Mermaid.js syntax within code blocks.
      Ensure the tone is academic and formal.
      Follow the APA style for formatting and references.
    `;

    const result = streamText({
      model: google('gemini-1.5-pro'),
      prompt,
    });

    return result.toDataStreamResponse();
  } catch (error: any) {
    console.error('Error in generation:', error);
    return new Response(error.message || 'An error occurred during generation', { status: 500 });
  }
}
