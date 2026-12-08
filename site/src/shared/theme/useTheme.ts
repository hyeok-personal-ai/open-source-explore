import { useEffect, useState } from 'react';

type Theme = 'light' | 'dark';
const key = 'open-source-explore-theme';

function initialTheme(): Theme {
  try {
    const stored = window.localStorage.getItem(key);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // Use the device setting when browser storage is unavailable.
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(initialTheme);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem(key, theme);
    } catch {
      // The selected theme still applies to this visit.
    }
  }, [theme]);

  return {
    theme,
    toggleTheme: () => setTheme((previous) => (previous === 'dark' ? 'light' : 'dark')),
  };
}
