'use server';
/**
 * @fileOverview This file defines a Genkit flow to refine a user's initial prompt for code generation.
 *
 * - refineCodeGenerationPrompt - A function that refines an initial prompt into a more detailed one.
 * - RefineCodeGenerationPromptInput - The input type for the refineCodeGenerationPrompt function.
 * - RefineCodeGenerationPromptOutput - The return type for the refineCodeGenerationPrompt function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RefineCodeGenerationPromptInputSchema = z
  .string()
  .describe('The initial, basic prompt provided by the user for code generation.');
export type RefineCodeGenerationPromptInput = z.infer<
  typeof RefineCodeGenerationPromptInputSchema
>;

const RefineCodeGenerationPromptOutputSchema = z
  .string()
  .describe('The refined and expanded prompt for more accurate code generation.');
export type RefineCodeGenerationPromptOutput = z.infer<
  typeof RefineCodeGenerationPromptOutputSchema
>;

const refineCodeGenerationPromptDefinition = ai.definePrompt({
  name: 'refineCodeGenerationPrompt',
  input: {schema: RefineCodeGenerationPromptInputSchema},
  output: {schema: RefineCodeGenerationPromptOutputSchema},
  prompt: `You are an expert prompt engineer specializing in generating comprehensive instructions for AI code generation models.

The user will provide a basic prompt for an HTML application. Your task is to expand and refine this into a detailed, high-quality prompt that will guide an AI to generate a complete, single-file HTML application. This single HTML file must embed all necessary CSS and JavaScript directly within it, without external files.

Your refined prompt should:
1. Be highly specific and exhaustive.
2. Detail structural requirements (e.g., header, main content, footer, specific sections).
3. Specify styling considerations (e.g., color schemes, typography, responsiveness, dark mode support).
4. Outline interactive elements and their JavaScript logic (e.g., form submissions, button clicks, animations).
5. Include any specific content requirements or examples.
6. Emphasize that the output should be a single, complete HTML file with all CSS and JavaScript embedded.
7. Do NOT include any markdown code blocks (e.g., \\\`\\\`\\\`html) or any other formatting besides the refined prompt itself.

Initial Prompt: {{{this}}}

Refined Prompt:`,
});

const refineCodeGenerationPromptFlow = ai.defineFlow(
  {
    name: 'refineCodeGenerationPromptFlow',
    inputSchema: RefineCodeGenerationPromptInputSchema,
    outputSchema: RefineCodeGenerationPromptOutputSchema,
  },
  async input => {
    const {output} = await refineCodeGenerationPromptDefinition(input);
    if (!output) {
      throw new Error('Failed to refine the prompt.');
    }
    return output;
  }
);

export async function refineCodeGenerationPrompt(
  input: RefineCodeGenerationPromptInput
): Promise<RefineCodeGenerationPromptOutput> {
  return refineCodeGenerationPromptFlow(input);
}
