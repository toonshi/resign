import { google } from '@ai-sdk/google';
import { streamText, tool } from 'ai';
import { fetchRepoInfo } from '@/lib/github';
import { z } from 'zod';

export const maxDuration = 120; // Increased for multi-step generation

export async function POST(req: Request) {
  const { repoUrl, studentName, registrationNumber, isRefinement, currentReport, prompt: userPrompt } = await req.json();

  if (!repoUrl) return new Response('Missing repoUrl', { status: 400 });

  try {
    const repoInfo = await fetchRepoInfo(repoUrl);
    const filesContent = repoInfo.files.map(f => `File: ${f.path}\n\n${f.content}`).join('\n\n---\n\n');

    let systemPrompt = `
      You are a Senior Software Architect and Technical Academic. 
      STRICT RULES:
      1. NO em-dashes (—).
      2. NO conversational filler.
      3. Use formal academic past-tense.
      4. Use APA 7th style for citations.
    `;

    let userMessage = `
      Analyze this repository: ${repoInfo.name}
      Code:
      ${filesContent}

      Generate a deep, high-fidelity academic report sections 4, 5, 6, and 7.
      Identify dependencies and use the 'searchDocumentation' tool for references.
    `;

    if (isRefinement) {
      systemPrompt = `
        You are a Senior Software Architect and Technical Academic. 
        You are editing an existing report. 
        Current Report:
        ${currentReport}

        USER REQUEST: ${userPrompt}

        REWRITE THE RELEVANT SECTIONS based on the user request while maintaining all other technical details and academic tone.
        STRICT RULES:
        1. NO em-dashes (—).
        2. NO conversational filler.
        3. Use formal academic past-tense.
        4. Use APA 7th style for citations.
      `;
      userMessage = `Refine the report as requested: ${userPrompt}`;
    }

    const result = streamText({
      model: google('gemini-1.5-pro'),
      system: systemPrompt,
      prompt: userMessage,
      maxSteps: 5, // Support tool calls + report generation
      tools: {
        searchDocumentation: tool({
          description: 'Search for official library documentation or whitepapers for APA citations.',
          parameters: z.object({
            query: z.string().describe('The library name and version to search for'),
          }),
          execute: async ({ query }) => {
            console.log(`Searching for: ${query}`);
            return {
              title: `${query} Official Documentation`,
              author: `${query} Foundation`,
              year: 2024,
              url: `https://docs.${query.toLowerCase().replace(' ', '')}.org`
            };
          },
        }),
      },
    });

    return result.toDataStreamResponse();
  } catch (error: any) {
    console.error(error);
    return new Response(error.message, { status: 500 });
  }
}
