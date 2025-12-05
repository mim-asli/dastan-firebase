
import { config } from 'dotenv';
config();

import { generateNextTurnFlow } from './flows/generate-next-turn';
import { ai } from './genkit';

ai.flow('generateNextTurnFlow', generateNextTurnFlow);
