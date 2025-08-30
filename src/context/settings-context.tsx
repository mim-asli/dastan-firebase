
"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { AppSettings, ApiKey } from '@/lib/types';
import { produce } from 'immer';

const SETTINGS_KEY = 'dastan-settings';

export const defaultSettings: AppSettings = {
  theme: 'dark',
  generateImages: false,
  geminiApiKeys: [],
  localLlm: {
    enabled: false,
    endpoint: 'http://127.0.0.1:11434',
    prioritize: false,
  },
  deepseek: {
    enabled: false,
    apiKey: '',
    modelId: 'deepseek-chat',
    prioritize: false,
    endpoint: 'https://api.deepseek.com/v1/chat/completions'
  }
};

interface SettingsContextType {
    settings: AppSettings;
    isLoaded: boolean;
    updateSettings: (updater: (draft: AppSettings) => void) => void;
    setApiKeyStatus: (id: string, status: ApiKey['status']) => void;
    setAndCycleApiKey: (keyToDisableId?: string) => string | undefined;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const storedSettings = localStorage.getItem(SETTINGS_KEY);
      if (storedSettings) {
        const parsed = JSON.parse(storedSettings);
        // Deep merge to prevent new default fields from being overwritten by old stored settings
        const mergedSettings = {
            ...defaultSettings,
            ...parsed,
            localLlm: {...defaultSettings.localLlm, ...parsed.localLlm},
            deepseek: {...defaultSettings.deepseek, ...parsed.deepseek},
            // Reset status on load to re-validate if needed
            geminiApiKeys: (parsed.geminiApiKeys || []).map((k: ApiKey) => ({...k, status: k.status === 'valid' ? 'unchecked' : k.status}))
        };
        setSettings(mergedSettings);
      } else {
        setSettings(defaultSettings);
      }
    } catch (error) {
      console.error("Failed to load settings from localStorage:", error);
      setSettings(defaultSettings);
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
      } catch (error) {
        console.error("Failed to save settings to localStorage:", error);
      }
    }
  }, [settings, isLoaded]);

  const updateSettings = useCallback((updater: (draft: AppSettings) => void) => {
    setSettings(produce(updater));
  }, []);

  const setApiKeyStatus = useCallback((id: string, status: ApiKey['status']) => {
    updateSettings(draft => {
        const key = draft.geminiApiKeys.find(k => k.id === id);
        if (key) {
            key.status = status;
        }
    });
  }, [updateSettings]);
  
  const setAndCycleApiKey = useCallback((keyToDisableId?: string): string | undefined => {
    let nextKeyToReturn: string | undefined;

    // This function needs to both update state and find the next key.
    // It's tricky because state updates are async. We'll find the next key based on
    // what the state *will be*.
    setSettings(currentSettings => {
        let keyToDisable: ApiKey | undefined;
        if (keyToDisableId) {
           keyToDisable = currentSettings.geminiApiKeys.find(k => k.id === keyToDisableId);
        }

        // Find the next available key based on the current state, but considering the key to disable.
        const availableKeys = currentSettings.geminiApiKeys.filter(
            k => k.enabled && k.status !== 'invalid' && k.status !== 'quota_exceeded' && k.id !== keyToDisableId
        );
        nextKeyToReturn = availableKeys[0]?.value;
        
        // Now, produce the new state.
        return produce(currentSettings, draft => {
            if (keyToDisableId) {
                const keyToUpdate = draft.geminiApiKeys.find(k => k.id === keyToDisableId);
                if (keyToUpdate) {
                    keyToUpdate.status = 'quota_exceeded';
                }
            }
        });
    });

    return nextKeyToReturn;
  }, []);


  const value = {
      settings,
      isLoaded,
      updateSettings,
      setApiKeyStatus,
      setAndCycleApiKey,
  }

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};

export const useSettingsContext = (): SettingsContextType => {
    const context = useContext(SettingsContext);
    if(context === undefined) {
        throw new Error('useSettingsContext must be used within a SettingsProvider');
    }
    return context;
}
