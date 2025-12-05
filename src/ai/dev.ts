
import { config } from 'dotenv';
config();

import { generateNextTurnFlow } from './flows/generate-next-turn';
import { ai } from './genkit';
import { testApiKey } from './flows/test-api-key-flow';
import { testLocalLlm } from './flows/test-local-llm-flow';
import { craftItemFlow } from './flows/craft-item-flow';
import { generateImageFlow } from './flows/generate-image-flow';
import { manageCombatScenarioFlow } from './flows/manage-combat-scenario';
import { queryGameDirectorFlow } from './flows/query-game-director';

ai.flow('generateNextTurnFlow', generateNextTurnFlow);
ai.flow('testApiKey', testApiKey);
ai.flow('testLocalLlm', testLocalLlm);
ai.flow('craftItemFlow', craftItemFlow);
ai.flow('generateImageFlow', generateImageFlow);
ai.flow('manageCombatScenarioFlow', manageCombatScenarioFlow);
ai.flow('queryGameDirectorFlow', queryGameDirectorFlow);
