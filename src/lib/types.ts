import {z} from 'zod';
import { 
    PlayerStateSchema, 
    WorldStateSchema, 
    ActiveEffectSchema, 
    EnemySchema 
} from './schemas';

// --- Core Game Logic Types from Schemas ---

export type Enemy = z.infer<typeof EnemySchema>;
export type PlayerState = z.infer<typeof PlayerStateSchema>;
export type ActiveEffect = z.infer<typeof ActiveEffectSchema>;


// --- Flow Input/Output Types ---

// Types for generate-next-turn.ts
export interface GenerateNextTurnInput {
    gameState: string;
    playerAction: string;
    difficulty: string;
    gmPersonality: string;
}
export interface GenerateNextTurnOutput {
    story: string;
    playerState: PlayerState;
    inventory: string[];
    skills: string[];
    quests: string[];
    choices: string[];
    worldState: z.infer<typeof WorldStateSchema>;
    newCharacter?: string;
    newQuest?: string;
    currentLocation: string;
    newLocation?: string;
    discoveredLocations: string[];
    globalEvent?: string;
    sceneEntities: string[];
    companions?: string[];
    isCombat?: boolean;
    enemies?: Enemy[];
    activeEffects?: ActiveEffect[];
    imagePrompt?: string;
}

// Types for craft-item-flow.ts
export interface CraftItemInput {
    ingredients: string[];
    playerSkills?: string[];
}
export interface CraftItemOutput {
    success: boolean;
    consumedItems: string[];
    createdItem?: string;
    message: string;
}

// Types for manage-combat-scenario.ts
export interface ManageCombatScenarioInput {
    playerAction: string;
    playerState: PlayerState;
    enemies: Enemy[];
    combatLog?: string[];
}
export interface ManageCombatScenarioOutput {
    turnNarration: string;
    updatedPlayerState: PlayerState;
    updatedEnemies: Enemy[];
    choices: string[];
    isCombatOver: boolean;
    rewards?: {
        items?: string[];
        experience?: number;
    };
}

// Types for query-game-director.ts
export type DirectorMessage = {
  role: 'user' | 'model';
  content: string;
};

export interface QueryGameDirectorInput {
    playerQuery: string;
    gameState: string;
    conversationHistory?: Array<DirectorMessage>;
}
export interface QueryGameDirectorOutput {
    directorResponse: string;
}


// --- Client-Side State and Persistence Types ---

/**
 * The main state object for the game client. 
 * Story is an array of strings.
 */
export type GameState = Omit<GenerateNextTurnOutput, 'story'> & {
    id: string; // Unique ID for the game session
    story: string[]; // Keep a history of story segments
    isGameOver: boolean;
    gameStarted: boolean;
    isLoading: boolean;
    characterName: string;
    scenarioTitle: string;
    difficulty: 'آسان' | 'معمولی' | 'سخت';
    gmPersonality: string;
};

/**
 * Represents a saved game file
 */
export interface SaveFile {
    id: string; // Corresponds to GameState.id
    timestamp: number;
    gameState: GameState;
    characterName: string;
    scenarioTitle: string;
}

/**
 * Represents the data needed to start a new, custom game.
 */
export interface CustomScenario {
    title: string;
    character: string[];
    initialItems: string[];
    storyPrompt: string;
    difficulty: 'آسان' | 'معمولی' | 'سخت';
    gmPersonality: string;
}

/**
 * Represents an entry in the Hall of Fame for completed games.
 */
export interface HallOfFameEntry {
    id: string; // Unique ID from the game session
    characterName: string;
    scenarioTitle: string;
    outcome: string; // The final story segment describing the end
    daysSurvived: number;
    timestamp: number; // When the game ended
}


// --- Application Settings Types ---

export type ApiKey = {
  id: string;
  name: string;
  value: string;
  enabled: boolean;
  status?: 'valid' | 'invalid' | 'quota_exceeded' | 'unchecked';
};

export type HuggingFaceSettings = {
  enabled: boolean;
  apiKey: string;
  modelId: string;
  prioritize: boolean;
};

export type LocalLlmSettings = {
  enabled: boolean;
  endpoint: string;
  prioritize: boolean;
};

export type DeepseekSettings = {
  enabled: boolean;
  apiKey: string;
  modelId: string;
  prioritize: boolean;
  endpoint: string;
}

export type AppSettings = {
  theme: 'dark' | 'light';
  generateImages: boolean;
  geminiApiKeys: ApiKey[];
  huggingFace: HuggingFaceSettings;
  localLlm: LocalLlmSettings;
  deepseek: DeepseekSettings;
};
