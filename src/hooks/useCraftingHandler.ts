
"use client";

import { useCallback } from "react";
import type { GameState, CraftItemInput, CraftItemOutput } from "@/lib/types";
import { useToast } from "./use-toast";
import { runFlow } from "@/lib/ai-actions";
import { useModelSelector } from "./use-model-selector";

interface UseCraftingHandlerProps {
  gameState: GameState | null;
  setIsLoading: (loading: boolean) => void;
  onStateUpdate: (newState: GameState, isFinishedTurn: boolean) => void;
}

export function useCraftingHandler({ gameState, setIsLoading, onStateUpdate }: UseCraftingHandlerProps) {
  const { toast } = useToast();
  const modelConfig = useModelSelector();

  const handleCrafting = useCallback(async (ingredients: string[]) => {
    if (!gameState) return;
    
    if (!modelConfig) {
        toast({
            variant: "destructive",
            title: "پیکربندی هوش مصنوعی یافت نشد",
            description: "لطفاً یک کلید API برای Gemini اضافه کنید یا مدل محلی را در تنظیمات فعال کنید.",
        });
        return;
    }

    setIsLoading(true);
    const formattedPlayerAction = `> ترکیب کردن: ${ingredients.join('، ')}`;
    onStateUpdate({ ...gameState, story: [...gameState.story, formattedPlayerAction], isLoading: true }, false);

    try {
        const input: CraftItemInput = {
            ingredients,
            playerSkills: gameState.skills,
        };
        // NOTE: The 'craftItemFlow' is not defined in the provided code.
        // This will likely cause an error until it's created. For now, we mock a response.
        // const result = await runFlow<CraftItemInput, CraftItemOutput>('craftItemFlow', input, modelConfig);
        
        // MOCK RESPONSE
        const result: CraftItemOutput = {
            success: false,
            consumedItems: [],
            message: "قابلیت ساخت و ساز هنوز پیاده‌سازی نشده است."
        };
        // END MOCK

        let newInventory = [...gameState.inventory];
        if (result.success) {
            result.consumedItems.forEach(consumed => {
                const index = newInventory.findIndex(i => i.startsWith(consumed));
                if (index > -1) newInventory.splice(index, 1);
            });
            if (result.createdItem) {
                newInventory.push(result.createdItem);
            }
        }
        
        const updatedGameState: GameState = {
            ...gameState,
            story: [...gameState.story, formattedPlayerAction, `[ساخت و ساز]: ${result.message}`],
            inventory: newInventory,
            isLoading: false,
        };

        toast({
            title: result.success ? "ساخت موفق" : "ساخت ناموفق",
            description: result.message,
            variant: result.success ? "default" : "destructive",
        });

        onStateUpdate(updatedGameState, true);

    } catch (error: any) {
        console.error("Crafting failed:", error);
        toast({
            title: "خطا در ساخت آیتم",
            description: error.message || "یک خطای ناشناخته رخ داد.",
            variant: "destructive",
        });
        onStateUpdate({ ...gameState, isLoading: false }, false);
    } finally {
        setIsLoading(false);
    }

  }, [gameState, setIsLoading, onStateUpdate, toast, modelConfig]);

  return { handleCrafting };
}
