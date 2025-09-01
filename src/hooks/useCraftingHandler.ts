
"use client";

import { useCallback } from "react";
import { craftItem } from "@/ai/flows/craft-item-flow";
import type { GameState, CraftItemOutput, CraftItemInput } from "@/lib/types";
import { useToast } from "./use-toast";
import { useModelSelector } from "./use-model-selector";

interface UseCraftingHandlerProps {
  gameState: GameState | null;
  setIsLoading: (loading: boolean) => void;
  onStateUpdate: (newState: GameState, isFinishedTurn: boolean) => void;
}

export function useCraftingHandler({ gameState, setIsLoading, onStateUpdate }: UseCraftingHandlerProps) {
  const { toast } = useToast();
  const { execute } = useModelSelector();

  const handleCrafting = useCallback(async (ingredients: string[]) => {
    if (!gameState) return;
    
    setIsLoading(true);
    const formattedPlayerAction = `> ترکیب کردن: ${ingredients.join('، ')}`;
    onStateUpdate({ ...gameState, story: [...gameState.story, formattedPlayerAction], isLoading: true }, false);

    try {
        const craftInput: CraftItemInput = {
            ingredients,
            playerSkills: gameState.skills,
        };

        const result = await execute<CraftItemInput, CraftItemOutput>(craftItem, craftInput);

        let newInventory = [...gameState.inventory];
        
        result.consumedItems.forEach(consumed => {
            const index = newInventory.findIndex(item => item === consumed);
            if (index > -1) {
                newInventory.splice(index, 1);
            }
        });
        
        if (result.success && result.createdItem) {
            newInventory.push(result.createdItem);
        }
        
        const updatedGameState: GameState = {
            ...gameState,
            inventory: newInventory,
            story: [...gameState.story, formattedPlayerAction, `[ساخت و ساز]: ${result.message}`],
            isLoading: false,
        };

        onStateUpdate(updatedGameState, true);

        toast({
            title: result.success ? "ساخت و ساز موفق" : "ساخت و ساز ناموفق",
            description: result.message,
            variant: result.success ? "default" : "destructive",
        });

    } catch (error) {
        console.error("Crafting error:", error);
        toast({
            variant: "destructive",
            title: "خطای ساخت و ساز",
            description: "یک خطای پیش‌بینی نشده در سیستم ساخت و ساز رخ داد.",
        });
        // Revert to previous state on error
        onStateUpdate({ ...gameState, isLoading: false }, false);
    } finally {
        setIsLoading(false);
    }
  }, [gameState, setIsLoading, onStateUpdate, toast, execute]);

  return { handleCrafting };
}
