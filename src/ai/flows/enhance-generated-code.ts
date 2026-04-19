'use server';
/**
 * @fileOverview This flow enhances existing HTML code by significantly expanding it and adding new features
 * based on user instructions.
 *
 * - enhanceGeneratedCode - A function that handles the code enhancement process.
 * - EnhanceGeneratedCodeInput - The input type for the enhanceGeneratedCode function.
 * - EnhanceGeneratedCodeOutput - The return type for the enhanceGeneratedCode function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EnhanceGeneratedCodeInputSchema = z.object({
  existingCode: z.string().describe('The existing HTML code to be enhanced.'),
  userPrompt: z.string().describe('High-level instructions for enhancing the code.'),
});
export type EnhanceGeneratedCodeInput = z.infer<typeof EnhanceGeneratedCodeInputSchema>;

const EnhanceGeneratedCodeOutputSchema = z.object({
  enhancedCode: z.string().describe('The significantly expanded and enhanced HTML code.'),
});
export type EnhanceGeneratedCodeOutput = z.infer<typeof EnhanceGeneratedCodeOutputSchema>;

export async function enhanceGeneratedCode(
  input: EnhanceGeneratedCodeInput
): Promise<EnhanceGeneratedCodeOutput> {
  return enhanceGeneratedCodeFlow(input);
}

const enhanceCodePrompt = ai.definePrompt({
  name: 'enhanceCodePrompt',
  input: {schema: EnhanceGeneratedCodeInputSchema},
  output: {schema: EnhanceGeneratedCodeOutputSchema},
  prompt: `You are an expert web developer specializing in creating comprehensive and feature-rich single-file HTML applications. Your task is to significantly expand and add new features to the provided existing HTML code based on the user's high-level instructions. Aim to increase the code size by 3-5 times by adding substantial functionality, detailed styling, and interactive JavaScript.

Ensure that the output is a complete, single HTML file, embedding all CSS within <style> tags and all JavaScript within <script> tags. Do not produce partial code or external file references.

Existing HTML Code:
\\\`\\\`\\\`html
{{{existingCode}}}
\\\`\\\`\\\`

User's Enhancement Instructions:
{{{userPrompt}}}

Produce the enhanced, complete HTML code in the following JSON format:
`,
});

const enhanceGeneratedCodeFlow = ai.defineFlow(
  {
    name: 'enhanceGeneratedCodeFlow',
    inputSchema: EnhanceGeneratedCodeInputSchema,
    outputSchema: EnhanceGeneratedCodeOutputSchema,
  },
  async input => {
    const {output} = await enhanceCodePrompt(input);
    if (!output) {
      throw new Error('Failed to generate enhanced code.');
    }
    return output;
  }
);
