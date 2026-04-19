import { config } from 'dotenv';
config();

import '@/ai/flows/generate-html-application.ts';
import '@/ai/flows/enhance-generated-code.ts';
import '@/ai/flows/edit-generated-code.ts';
import '@/ai/flows/refine-code-generation-prompt-flow.ts';
import '@/ai/flows/conversational-code-chat-flow.ts';
