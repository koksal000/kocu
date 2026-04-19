'use server';
/**
 * @fileOverview This flow allows an AI chatbot in 'Edit Code' mode to modify existing HTML code based on user instructions.
 *
 * - editGeneratedCode - A function that handles the modification of HTML code.
 * - EditGeneratedCodeInput - The input type for the editGeneratedCode function.
 * - EditGeneratedCodeOutput - The return type for the editGeneratedCode function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const EditGeneratedCodeInputSchema = z.object({
  currentHtmlCode: z.string().describe('The current HTML code to be edited.'),
  editInstructions: z.string().describe('Instructions for how to modify the HTML code.'),
});
export type EditGeneratedCodeInput = z.infer<typeof EditGeneratedCodeInputSchema>;

const EditGeneratedCodeOutputSchema = z.object({
  modifiedHtmlCode: z.string().describe('The modified HTML code after applying instructions.'),
});
export type EditGeneratedCodeOutput = z.infer<typeof EditGeneratedCodeOutputSchema>;

export async function editGeneratedCode(input: EditGeneratedCodeInput): Promise<EditGeneratedCodeOutput> {
  return editGeneratedCodeFlow(input);
}

const editGeneratedCodePrompt = ai.definePrompt({
  name: 'editGeneratedCodePrompt',
  input: { schema: EditGeneratedCodeInputSchema },
  output: { schema: EditGeneratedCodeOutputSchema },
  prompt: `You are an expert HTML developer. Your task is to modify the provided HTML code based on the user's instructions.

Return ONLY the complete, modified HTML code. Do not include any conversational text, markdown formatting (like \`\`\`html), or any other output beyond the HTML itself.

Current HTML Code:

\`\`\`html
{{{currentHtmlCode}}}
\`\`\`

Edit Instructions:
{{{editInstructions}}}
`,
});

const editGeneratedCodeFlow = ai.defineFlow(
  {
    name: 'editGeneratedCodeFlow',
    inputSchema: EditGeneratedCodeInputSchema,
    outputSchema: EditGeneratedCodeOutputSchema,
  },
  async (input) => {
    const { output } = await editGeneratedCodePrompt(input);
    return output!;
  }
);
