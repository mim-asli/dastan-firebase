
"use client";

import { useSettingsContext } from "@/context/settings-context";
import { useToast } from "./use-toast";
import { ai } from "@/ai/genkit";
import { GenkitError, type GenkitErrorCode } from "genkit";
import { useCallback } from "react";
import type { Model } from "genkit/model";

/**
 * Custom hook to select and manage AI models based on user settings.
 * This hook centralizes the logic for choosing between Gemini, Deepseek, or a local LLM,
 * handling API key cycling, and providing a unified execution function.
 */
export function useModelSelector() {
    const { settings, setAndCycleApiKey, setApiKeyStatus } = useSettingsContext();
    const { toast } = useToast();

    // Selects the appropriate model based on settings and prioritization.
    const selectModel = useCallback((): Model<any> | null => {
        const { localLlm, deepseek, geminiApiKeys } = settings;

        const isLocalPrioritized = localLlm.enabled && localLlm.prioritize;
        const isDeepseekPrioritized = deepseek.enabled && deepseek.prioritize;

        const useLocal = localLlm.enabled && (isLocalPrioritized || (!isDeepseekPrioritized && !geminiApiKeys.some(k => k.enabled)));
        const useDeepseek = deepseek.enabled && (isDeepseekPrioritized || (!isLocalPrioritized && !geminiApiKeys.some(k => k.enabled)));

        if (useLocal) {
            // Placeholder for a potential future OpenAIApi plugin configuration
            return ai.model("openai/gpt-4", {
                 client: {
                    apiKey: "local-model",
                    baseURL: localLlm.endpoint,
                }
            });
        }

        if (useDeepseek && deepseek.apiKey) {
             return ai.model("openai/deepseek-chat", {
                 client: {
                    apiKey: deepseek.apiKey,
                    baseURL: deepseek.endpoint,
                }
            });
        }
        
        const geminiKey = setAndCycleApiKey();
        if (geminiKey) {
            return ai.model('googleai/gemini-pro', { requestMiddleware: (req, next) => {
                if (!req.headers) req.headers = new Headers();
                req.headers.set('x-goog-api-key', geminiKey);
                return next(req);
            }});
        }
        
        return null; // No model available
    }, [settings, setAndCycleApiKey]);

    /**
     * Executes a given AI flow with a selected model, handling retries and errors.
     * @param flow The Genkit flow function to execute.
     * @param input The input for the flow.
     * @returns The output of the flow.
     */
    const execute = useCallback(async <T, U>(
        flow: (input: T) => Promise<U>,
        input: T
    ): Promise<U> => {
        
        const maxRetries = settings.geminiApiKeys.length + 1;
        let attempts = 0;
        let lastError: any = new Error("Failed to execute AI flow after all retries.");

        while (attempts < maxRetries) {
            const model = selectModel();
            
            if (!model) {
                 toast({
                    variant: "destructive",
                    title: "هیچ مدل هوش مصنوعی در دسترس نیست",
                    description: "لطفاً تنظیمات مدل خود را (Gemini، Deepseek یا محلی) بررسی کنید.",
                });
                throw new Error("No model available.");
            }
            
            attempts++;
            
            try {
                // The model is implicitly used by the flow via the centralized `ai` instance
                const result = await flow(input);
                
                // If successful with a Gemini key, mark it as valid
                const keyInfo = settings.geminiApiKeys.find(k => model.name.includes(k.value));
                if (keyInfo) {
                    setApiKeyStatus(keyInfo.id, 'valid');
                }
                return result;

            } catch (e) {
                const err = e as GenkitError;
                const cause = err.cause as any;
                lastError = err;

                const isQuotaError = (
                    err.code === ('unavailable' as GenkitErrorCode) ||
                    err.code === ('resourceExhausted' as GenkitErrorCode) ||
                    (cause?.status === 429)
                );
                
                // Only retry for Gemini quota errors
                if (model.name.includes("gemini") && isQuotaError && attempts < maxRetries) {
                    // The setAndCycleApiKey in selectModel has already prepared the next key
                    continue; 
                } else {
                    // For other errors or models, or if retries are exhausted, throw
                    throw err;
                }
            }
        }

        throw lastError;

    }, [selectModel, toast, settings.geminiApiKeys, setApiKeyStatus]);

    return { execute };
}
