
import { config } from 'dotenv';
config();

import { generateNextTurnFlow } from './flows/generate-next-turn';
import { ai } from './genkit';
import { testApiKey } from './flows/test-api-key-flow';
import { testLocalLlm } from './flows/test-local-llm-flow';

ai.flow('generateNextTurnFlow', generateNextTurnFlow);
ai.flow('testApiKey', testApiKey);
ai.flow('testLocalLlm', testLocalLlm);
