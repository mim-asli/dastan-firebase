
"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { AppSettings } from '@/lib/types';
import { produce } from 'immer';

const SETTINGS_KEY = 'dastan-settings';

export const defaultSettings: AppSettings = {
  theme: 'dark',
  font: 'font-vazir',
  generateImages: false,
  showWelcomeGuide: true,
  geminiApiKeys: [],
  localLlm: {
    enabled: false,
    endpoint: 'http://localhost:11434',
    prioritize: false,
  },
};

interface SettingsContextType {
    settings: AppSettings;
    isLoaded: boolean;
    updateSettings: (updater: (draft: AppSettings) => void) => void;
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
            localLlm: { ...defaultSettings.localLlm, ...(parsed.localLlm || {}) },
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
  
  const value = {
      settings,
      isLoaded,
      updateSettings,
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
