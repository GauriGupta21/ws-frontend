// ThemeContext.jsx
import React, { createContext, useState, useMemo, useEffect } from 'react';

export const ThemeContext = createContext({
  mode: 'light',
  toggleMode: () => {},
});

export const ThemeProviderCustom = ({ children }) => {
  const [mode, setMode] = useState('light');

  // On mount, check localStorage for saved mode
  useEffect(() => {
    const savedMode = localStorage.getItem('themeMode');
    if (savedMode === 'light' || savedMode === 'dark') {
      setMode(savedMode);
    }
  }, []);

  const toggleMode = () => {
    setMode((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      localStorage.setItem('themeMode', next);
      return next;
    });
  };

  const value = useMemo(() => ({ mode, toggleMode }), [mode]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};
