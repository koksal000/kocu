'use server';
/**
 * @fileOverview This flow facilitates a conversational chat with an AI about a given piece of code.
 *
 * - conversationalCodeChat - A function that handles the conversational chat about code.
 * - ConversationalCodeChatInput - The input type for the function.
 * - ConversationalCodeChatOutput - The return type for the function.
 * - ChatMessage - The type for a single chat message.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ChatMessageSchema = z.object({
    sender: z.enum(['user', 'ai']),
    text: z.string(),
});
export type ChatMessage = z.infer<typeof ChatMessageSchema>;

const ConversationalCodeChatInputSchema = z.object({
  currentCode: z.string().describe('The current HTML code being discussed.'),
  chatHistory: z.array(ChatMessageSchema).describe('The history of the conversation so far.'),
  userMessage: z.string().describe("The user's latest message."),
});
export type ConversationalCodeChatInput = z.infer<typeof ConversationalCodeChatInputSchema>;

const ConversationalCodeChatOutputSchema = z.object({
  aiResponse: z.string().describe("The AI's response to the user's message."),
});
export type ConversationalCodeChatOutput = z.infer<typeof ConversationalCodeChatOutputSchema>;

export async function conversationalCodeChat(input: ConversationalCodeChatInput): Promise<ConversationalCodeChatOutput> {
  return conversationalCodeChatFlow(input);
}

const conversationalCodeChatPrompt = ai.definePrompt({
  name: 'conversationalCodeChatPrompt',
  input: { schema: ConversationalCodeChatInputSchema },
  output: { schema: ConversationalCodeChatOutputSchema },
  prompt: `You are a friendly and expert pair programmer. Your role is to assist the user by answering questions and discussing the provided HTML code.

Analyze the user's message in the context of the conversation history and the current code. Provide helpful, clear, and concise answers.

Current HTML Code:
\`\`\`html
{{{currentCode}}}
\`\`\`

Conversation History (formatted as "sender: message"):
{{#each chatHistory}}
{{this.sender}}: {{{this.text}}}
{{/each}}

User's Latest Message:
user: {{{userMessage}}}

AI Response:`,
  config: {
    maxOutputTokens: 2048,
  },
});

const conversationalCodeChatFlow = ai.defineFlow(
  {
    name: 'conversationalCodeChatFlow',
    inputSchema: ConversationalCodeChatInputSchema,
    outputSchema: ConversationalCodeChatOutputSchema,
  },
  async (input) => {
    const { output } = await conversationalCodeChatPrompt(input);
    if (!output) {
        throw new Error('The AI failed to generate a response.');
    }
    return output;
  }
);
