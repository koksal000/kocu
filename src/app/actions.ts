'use server';

import { generateHtmlApplication } from '@/ai/flows/generate-html-application';
import { refineCodeGenerationPrompt } from '@/ai/flows/refine-code-generation-prompt-flow';
import { editGeneratedCode } from '@/ai/flows/edit-generated-code';
import { enhanceGeneratedCode } from '@/ai/flows/enhance-generated-code';
import { conversationalCodeChat } from '@/ai/flows/conversational-code-chat-flow';
import type { ChatMessage } from '@/ai/flows/conversational-code-chat-flow';

async function validateApiKey() {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('Gemini API key is not configured. Please set the GEMINI_API_KEY environment variable in a .env.local file.');
  }
}

export async function generateCodeAction(prompt: string): Promise<{ success: boolean; data?: string; error?: string }> {
  try {
    await validateApiKey();
    const result = await generateHtmlApplication({ prompt });
    return { success: true, data: result.htmlCode };
  } catch (e: any) {
    console.error("generateCodeAction failed:", e);
    return { success: false, error: e.message || 'Failed to generate code.' };
  }
}

export async function refinePromptAction(prompt: string): Promise<{ success: boolean; data?: string; error?: string }> {
  try {
    await validateApiKey();
    const result = await refineCodeGenerationPrompt(prompt);
    return { success: true, data: result };
  } catch (e: any) {
    console.error("refinePromptAction failed:", e);
    return { success: false, error: e.message || 'Failed to refine prompt.' };
  }
}

export async function editCodeAction(currentHtmlCode: string, editInstructions: string): Promise<{ success: boolean; data?: string; error?: string }> {
  try {
    await validateApiKey();
    const result = await editGeneratedCode({ currentHtmlCode, editInstructions });
    return { success: true, data: result.modifiedHtmlCode };
  } catch (e: any) {
    console.error("editCodeAction failed:", e);
    return { success: false, error: e.message || 'Failed to edit code.' };
  }
}

export async function enhanceCodeAction(existingCode: string): Promise<{ success: boolean; data?: string; error?: string }> {
    const userPrompt = `Significantly expand and enhance this HTML application. Add new, complex features, improve the UI/UX, add detailed styling (including dark mode and responsiveness), and implement interactive JavaScript logic. The goal is to make the application much more robust and feature-rich. Increase the code size by 3-5 times.`;
    try {
        await validateApiKey();
        const result = await enhanceGeneratedCode({ existingCode, userPrompt });
        return { success: true, data: result.enhancedCode };
    } catch (e: any) {
        console.error("enhanceCodeAction failed:", e);
        return { success: false, error: e.message || 'Failed to enhance code.' };
    }
}

export async function conversationalCodeChatAction(
  currentCode: string,
  chatHistory: ChatMessage[],
  userMessage: string
): Promise<{ success: boolean; data?: string; error?: string }> {
  try {
    await validateApiKey();
    const result = await conversationalCodeChat({
      currentCode,
      chatHistory,
      userMessage,
    });
    return { success: true, data: result.aiResponse };
  } catch (e: any) {
    console.error("conversationalCodeChatAction failed:", e);
    return { success: false, error: e.message || 'Sohbet yanıtı alınamadı.' };
  }
}
