
"use client";

import { useCallback } from "react";
import type { GameState } from "@/lib/types";
import { useToast } from "./use-toast";

interface UseCraftingHandlerProps {
  gameState: GameState | null;
  setIsLoading: (loading: boolean) => void;
  onStateUpdate: (newState: GameState, isFinishedTurn: boolean) => void;
}

export function useCraftingHandler({ gameState, setIsLoading, onStateUpdate }: UseCraftingHandlerProps) {
  const { toast } = useToast();

  const handleCrafting = useCallback(async (ingredients: string[]) => {
    if (!gameState) return;
    
    setIsLoading(true);
    const formattedPlayerAction = `> ترکیب کردن: ${ingredients.join('، ')}`;
    onStateUpdate({ ...gameState, story: [...gameState.story, formattedPlayerAction], isLoading: true }, false);

    toast({
        variant: "destructive",
        title: "ویژگی غیرفعال شد",
        description: "تمام قابلیت های هوش مصنوعی برای بازسازی حذف شده است.",
    });

    setTimeout(() => {
        const updatedGameState: GameState = {
            ...gameState,
            story: [...gameState.story, formattedPlayerAction, `[ساخت و ساز]: قابلیت ساخت و ساز در حال حاضر غیرفعال است.`],
            isLoading: false,
        };
        onStateUpdate(updatedGameState, true);
        setIsLoading(false);
    }, 1000);

  }, [gameState, setIsLoading, onStateUpdate, toast]);

  return { handleCrafting };
}
