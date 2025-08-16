import { useEffect } from 'react';
import { useMantineColorScheme } from '@mantine/core';
import { getCurrentTheme, applyTheme } from '../lib/themes';

export function useTheme() {
  const { colorScheme, toggleColorScheme } = useMantineColorScheme();

  // Initialize theme on mount
  useEffect(() => {
    const currentTheme = getCurrentTheme();
    applyTheme(currentTheme);
    
    // Force a re-render to ensure theme is applied
    document.body.style.setProperty('--theme-initialized', 'true');
  }, []);

  return { 
    colorScheme,
    toggleColorScheme
  };
}