
"use client";

import { useMemo } from 'react';
import { useSettingsContext } from '@/context/settings-context';
import type { ModelConfig } from '@/lib/types';

/**
 * This hook selects the appropriate AI model configuration based on user settings.
 * It prioritizes the local LLM if it's enabled and set as priority.
 * Otherwise, it falls back to the first enabled Gemini API key.
 * 
 * @returns {ModelConfig} The selected model configuration or null if none are available.
 */
export function useModelSelector(): ModelConfig {
    const { settings } = useSettingsContext();

    const modelConfig = useMemo((): ModelConfig => {
        // Prioritize local LLM if enabled and set to prioritize
        if (settings.localLlm.enabled && settings.localLlm.prioritize) {
            return {
                provider: 'local',
                endpoint: settings.localLlm.endpoint,
            };
        }

        // Find the first enabled and valid Gemini API key
        const enabledGeminiKey = settings.geminiApiKeys.find(key => key.enabled && key.status === 'valid');
        if (enabledGeminiKey) {
            return {
                provider: 'gemini',
                apiKey: enabledGeminiKey.value,
            };
        }
        
        // Fallback to local LLM if it's enabled but not prioritized
        if (settings.localLlm.enabled) {
             return {
                provider: 'local',
                endpoint: settings.localLlm.endpoint,
            };
        }

        // If no prioritized local LLM and no valid Gemini key, try any enabled gemini key
        const anyEnabledKey = settings.geminiApiKeys.find(key => key.enabled);
        if (anyEnabledKey) {
            return {
                provider: 'gemini',
                apiKey: anyEnabledKey.value
            }
        }


        // No valid configuration found
        return null;
        
    }, [settings.localLlm, settings.geminiApiKeys]);

    return modelConfig;
}
