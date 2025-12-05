
"use client";

import { useCallback } from "react";
import type { GameState, GenerateNextTurnInput, GenerateNextTurnOutput } from "@/lib/types";
import { useToast } from "./use-toast";
import { runFlow } from "@/lib/ai-actions";
import { useModelSelector } from "./use-model-selector";

export const PLAYER_ACTION_PREFIX = "> ";

interface UseGameActionsProps {
  setIsLoading: (loading: boolean) => void;
  onStateUpdate: (newState: GameState, isFinishedTurn: boolean) => void;
  onImagePrompt: (prompt: string) => void;
}

export function useGameActions({ setIsLoading, onStateUpdate, onImagePrompt }: UseGameActionsProps) {
    const { toast } = useToast();
    const modelConfig = useModelSelector();

    const handleGameOver = useCallback((state: GameState): GameState => {
        const finalState = { ...state, isGameOver: true, isLoading: false, choices: [] };
        if (finalState.playerState.health <= 0) {
            finalState.story.push("شما مرده‌اید. داستان شما در اینجا به پایان می‌رسد.");
        }
        return finalState;
    }, []);
    
    const processPlayerAction = useCallback(async (playerAction: string, currentState: GameState) => {
        if (!modelConfig) {
            toast({
                variant: "destructive",
                title: "پیکربندی هوش مصنوعی یافت نشد",
                description: "لطفاً یک کلید API برای Gemini اضافه کنید یا مدل محلی را در تنظیمات فعال کنید.",
            });
            return;
        }

        const isInitialTurn = currentState.story.length === 0;
        const formattedPlayerAction = playerAction.startsWith('دستورالعمل‌های سناریو') ? playerAction : `${PLAYER_ACTION_PREFIX}${playerAction}`;
        
        setIsLoading(true);

        const optimisticState: GameState = {
             ...currentState,
             story: [...currentState.story, formattedPlayerAction],
             choices: [],
             isLoading: true,
        }
        onStateUpdate(optimisticState, false);

        try {
            let nextState;
            // For now, we only handle the main story generation. Combat will be re-added later.
            const gameStateForAI = JSON.stringify(currentState);
            const nextTurnInput: GenerateNextTurnInput = {
                gameState: gameStateForAI,
                playerAction,
                difficulty: currentState.difficulty,
                gmPersonality: currentState.gmPersonality,
            };
            const nextTurn = await runFlow<{input: GenerateNextTurnInput, modelConfig: any}, GenerateNextTurnOutput>('generateNextTurnFlow', {input: nextTurnInput, modelConfig});

            if (nextTurn.imagePrompt) {
                 onImagePrompt(nextTurn.imagePrompt);
            }

            if (nextTurn.newCharacter) toast({ title: "شخصیت جدید", description: `شما با ${nextTurn.newCharacter} ملاقات کردید.` });
            if (nextTurn.newQuest) toast({ title: "مأموریت جدید", description: nextTurn.newQuest });
            if (nextTurn.newLocation) toast({ title: "مکان جدید کشف شد", description: `شما ${nextTurn.newLocation} را پیدا کردید.` });

            const { story: newStory, ...restOfNextTurn } = nextTurn;

            nextState = {
                ...currentState,
                ...restOfNextTurn,
                story: [isInitialTurn ? newStory : [...optimisticState.story, newStory]].flat(),
                gameStarted: true,
            };
            

            if (nextState.playerState.health <= 0) {
                nextState = handleGameOver(nextState);
            }
            
            onStateUpdate({...nextState, isLoading: false}, true);

        } catch (error: any) {
            console.error("Error processing player action:", error);
            
            let description = error.message || "یک خطای ناشناخته در هنگام پردازش اقدام شما رخ داد. لطفاً دوباره تلاش کنید.";
             if (error.message.includes("API key not valid")) {
                 description = "کلید API شما معتبر نیست. لطفاً آن را در صفحه تنظیمات بررسی کنید."
             }
            
            toast({
                variant: "destructive",
                title: "خطای هوش مصنوعی",
                description,
            });
            // Revert to the state before the action was attempted
            onStateUpdate({...currentState, isLoading: false}, false);
        } finally {
            setIsLoading(false);
        }
    }, [setIsLoading, onStateUpdate, onImagePrompt, toast, handleGameOver, modelConfig]);

    return { processPlayerAction };
}
