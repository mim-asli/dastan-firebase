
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
    endpoint: 'https://api.deepseek.com'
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
        const mergedSettings = {
            ...defaultSettings,
            ...parsed,
            localLlm: {...defaultSettings.localLlm, ...parsed.localLlm},
            deepseek: {...defaultSettings.deepseek, ...parsed.deepseek},
            geminiApiKeys: (parsed.geminiApiKeys || []).map((k: ApiKey) => ({...k, status: k.status === 'valid' ? 'unchecked' : k.status}))
        };
        // This is a migration step to remove old settings.
        delete (mergedSettings as any).huggingFace;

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
    let nextKey: ApiKey | undefined;

    setSettings(currentSettings => {
        const newSettings = produce(currentSettings, draft => {
            if (keyToDisableId) {
                const keyToUpdate = draft.geminiApiKeys.find(k => k.id === keyToDisableId);
                if (keyToUpdate) {
                    keyToUpdate.status = 'quota_exceeded';
                }
            }
        });
        
        const availableKeys = newSettings.geminiApiKeys.filter(
            k => k.enabled && k.status !== 'invalid' && k.status !== 'quota_exceeded'
        );
        nextKey = availableKeys[0];
        
        return newSettings;
    });

    if (nextKey) {
        const originalNextKey = settings.geminiApiKeys.find(k => k.id === nextKey!.id);
        return originalNextKey?.value;
    }
    return undefined;
  }, [settings]);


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
