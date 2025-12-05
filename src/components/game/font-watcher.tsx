
'use client';

import { useEffect } from 'react';
import { useSettingsContext } from '@/context/settings-context';

/**
 * This component watches for font setting changes and applies
 * the corresponding class to the body element.
 */
export function FontWatcher() {
  const { settings } = useSettingsContext();

  useEffect(() => {
    // Clear any existing font classes
    document.body.classList.remove('font-vazir', 'font-lalezar', 'font-estedad');
    
    // Add the selected font class
    if (settings.font) {
      document.body.classList.add(settings.font);
    } else {
      // Fallback to default if no font is set
      document.body.classList.add('font-vazir');
    }
  }, [settings.font]);

  return null; // This component does not render anything
}
