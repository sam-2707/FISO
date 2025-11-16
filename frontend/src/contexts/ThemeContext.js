import React, { createContext, useContext, useState, useEffect } from 'react';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';

const ThemeContext = createContext();

export const useThemeMode = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useThemeMode must be used within a ThemeContextProvider');
  }
  return context;
};

const createCustomTheme = (mode) => {
  const isDark = mode === 'dark';
  
  return createTheme({
    palette: {
      mode,
      primary: {
        main: isDark ? '#ffffff' : '#000000',
        light: isDark ? '#f5f5f5' : '#333333',
        dark: isDark ? '#cccccc' : '#000000',
        contrastText: isDark ? '#000000' : '#ffffff',
      },
      secondary: {
        main: isDark ? '#e0e0e0' : '#666666',
        light: isDark ? '#f0f0f0' : '#888888',
        dark: isDark ? '#bdbdbd' : '#444444',
        contrastText: isDark ? '#000000' : '#ffffff',
      },
      success: {
        main: isDark ? '#ffffff' : '#000000',
        light: isDark ? '#f5f5f5' : '#333333',
        dark: isDark ? '#cccccc' : '#000000',
      },
      warning: {
        main: isDark ? '#e0e0e0' : '#666666',
        light: isDark ? '#f0f0f0' : '#888888',
        dark: isDark ? '#bdbdbd' : '#444444',
      },
      error: {
        main: isDark ? '#ffffff' : '#000000',
        light: isDark ? '#f5f5f5' : '#333333',
        dark: isDark ? '#cccccc' : '#000000',
      },
      info: {
        main: isDark ? '#e0e0e0' : '#666666',
        light: isDark ? '#f0f0f0' : '#888888',
        dark: isDark ? '#bdbdbd' : '#444444',
      },
      background: {
        default: isDark ? '#000000' : '#ffffff',
        paper: isDark ? '#1a1a1a' : '#f8f8f8',
      },
      text: {
        primary: isDark ? '#ffffff' : '#000000',
        secondary: isDark ? '#cccccc' : '#666666',
      },
      divider: isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)',
    },
    typography: {
      fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
      h1: {
        fontWeight: 700,
        fontSize: '2.5rem',
        lineHeight: 1.2,
      },
      h2: {
        fontWeight: 700,
        fontSize: '2rem',
        lineHeight: 1.3,
      },
      h3: {
        fontWeight: 600,
        fontSize: '1.75rem',
        lineHeight: 1.3,
      },
      h4: {
        fontWeight: 600,
        fontSize: '1.5rem',
        lineHeight: 1.4,
      },
      h5: {
        fontWeight: 600,
        fontSize: '1.25rem',
        lineHeight: 1.4,
      },
      h6: {
        fontWeight: 600,
        fontSize: '1.125rem',
        lineHeight: 1.4,
      },
      body1: {
        fontSize: '1rem',
        lineHeight: 1.6,
      },
      body2: {
        fontSize: '0.875rem',
        lineHeight: 1.6,
      },
      button: {
        fontWeight: 600,
        textTransform: 'none',
      },
    },
    shape: {
      borderRadius: 12,
    },
    components: {
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 16,
            boxShadow: isDark 
              ? '0 4px 20px rgba(0, 0, 0, 0.3)'
              : '0 4px 20px rgba(0, 0, 0, 0.1)',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            padding: '8px 24px',
            boxShadow: 'none',
            '&:hover': {
              boxShadow: isDark 
                ? '0 4px 12px rgba(100, 181, 246, 0.3)'
                : '0 4px 12px rgba(25, 118, 210, 0.2)',
            },
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            fontWeight: 500,
          },
        },
      },
      MuiTabs: {
        styleOverrides: {
          root: {
            '& .MuiTabs-indicator': {
              height: 3,
              borderRadius: '3px 3px 0 0',
            },
          },
        },
      },
      MuiLinearProgress: {
        styleOverrides: {
          root: {
            borderRadius: 4,
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
          },
        },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: {
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.9)' : 'rgba(0, 0, 0, 0.8)',
            color: isDark ? '#000' : '#fff',
            backdropFilter: 'blur(10px)',
            borderRadius: 8,
          },
        },
      },
    },
  });
};

export function ThemeContextProvider({ children }) {
  const [mode, setMode] = useState(() => {
    // Check localStorage for saved theme preference
    const savedMode = localStorage.getItem('fiso-theme-mode');
    if (savedMode) {
      return savedMode;
    }
    // Check system preference
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  const theme = createCustomTheme(mode);

  const toggleMode = () => {
    const newMode = mode === 'light' ? 'dark' : 'light';
    setMode(newMode);
    localStorage.setItem('fiso-theme-mode', newMode);
  };

  const value = {
    mode,
    toggleMode,
    theme,
  };

  // Listen for system theme changes
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e) => {
      // Only auto-switch if no manual preference is stored
      if (!localStorage.getItem('fiso-theme-mode')) {
        setMode(e.matches ? 'dark' : 'light');
      }
    };

    mediaQuery.addListener(handleChange);
    return () => mediaQuery.removeListener(handleChange);
  }, []);

  return (
    <ThemeContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeContext.Provider>
  );
}
