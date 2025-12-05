
"use client";

import { useCallback } from "react";
import type { GameState } from "@/lib/types";
import { useToast } from "./use-toast";

export const PLAYER_ACTION_PREFIX = "> ";

interface UseGameActionsProps {
  setIsLoading: (loading: boolean) => void;
  onStateUpdate: (newState: GameState, isFinishedTurn: boolean) => void;
  onImagePrompt: (prompt: string) => void;
}

export function useGameActions({ setIsLoading, onStateUpdate, onImagePrompt }: UseGameActionsProps) {
    const { toast } = useToast();

    const handleGameOver = useCallback((state: GameState): GameState => {
        const finalState = { ...state, isGameOver: true, isLoading: false, choices: [] };
        if (finalState.playerState.health <= 0) {
            finalState.story.push("شما مرده‌اید. داستان شما در اینجا به پایان می‌رسد.");
        }
        return finalState;
    }, []);
    
    const processPlayerAction = useCallback(async (playerAction: string, currentState: GameState) => {
        setIsLoading(true);
        onStateUpdate({...currentState, isLoading: true}, false);
        
        toast({
            variant: "destructive",
            title: "ویژگی غیرفعال شد",
            description: "تمام قابلیت های هوش مصنوعی برای بازسازی حذف شده است.",
        });

        // Mock AI response for now
        setTimeout(() => {
            const newState = {
                ...currentState,
                story: [...currentState.story, `${PLAYER_ACTION_PREFIX}${playerAction}`, "هوش مصنوعی در حال حاضر غیرفعال است. لطفا بعدا دوباره امتحان کنید."],
                isLoading: false,
                choices: ["ادامه..."],
            }
            onStateUpdate(newState, true);
            setIsLoading(false);
        }, 1000);

    }, [setIsLoading, onStateUpdate, onImagePrompt, toast, handleGameOver]);

    return { processPlayerAction };
}
