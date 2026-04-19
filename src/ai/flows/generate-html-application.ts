'use server';
/**
 * @fileOverview A Genkit flow for generating a complete, single-file HTML application
 * (including embedded CSS and JS) based on a natural language prompt.
 *
 * - generateHtmlApplication - A function that handles the HTML application generation process.
 * - GenerateHtmlApplicationInput - The input type for the generateHtmlApplication function.
 * - GenerateHtmlApplicationOutput - The return type for the generateHtmlApplication function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateHtmlApplicationInputSchema = z.object({
  prompt: z
    .string()
    .describe(
      'A natural language description of the HTML application to generate. This should include details about the layout, styling, and functionality.'
    ),
});
export type GenerateHtmlApplicationInput = z.infer<
  typeof GenerateHtmlApplicationInputSchema
>;

const GenerateHtmlApplicationOutputSchema = z.object({
  htmlCode: z
    .string()
    .describe(
      'The complete, single-file HTML application code, including embedded CSS and JavaScript.'
    ),
});
export type GenerateHtmlApplicationOutput = z.infer<
  typeof GenerateHtmlApplicationOutputSchema
>;

export async function generateHtmlApplication(
  input: GenerateHtmlApplicationInput
): Promise<GenerateHtmlApplicationOutput> {
  return generateHtmlApplicationFlow(input);
}

const generateHtmlApplicationPrompt = ai.definePrompt({
  name: 'generateHtmlApplicationPrompt',
  input: {schema: GenerateHtmlApplicationInputSchema},
  output: {schema: GenerateHtmlApplicationOutputSchema},
  prompt: `You are an expert web developer specializing in creating single-file HTML applications.

Your task is to generate a complete HTML file, including all necessary CSS embedded within <style> tags in the <head> section and all necessary JavaScript embedded within <script> tags at the end of the <body> section. Do not use external CSS or JS files.

The user will provide a natural language description of the application they want. Your goal is to produce a functional and well-structured HTML application that meets their request.

Return ONLY the HTML code. Do not include any additional text, explanations, or markdown fences (e.g., \\\`\\\`\\\`html or \\\`\\\`\\\`). The output should be ready to be saved as an .html file.

Here is the user's request:
{{{prompt}}}`,
});

const generateHtmlApplicationFlow = ai.defineFlow(
  {
    name: 'generateHtmlApplicationFlow',
    inputSchema: GenerateHtmlApplicationInputSchema,
    outputSchema: GenerateHtmlApplicationOutputSchema,
  },
  async input => {
    const {output} = await generateHtmlApplicationPrompt(input);
    if (!output) {
      throw new Error('Failed to generate HTML application.');
    }
    return output;
  }
);
