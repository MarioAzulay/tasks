export interface ThemeColors {
  // Primary colors
  primary: string;
  primaryHover: string;
  primaryActive: string;
  primaryLight: string;
  
  // Background colors
  background: string;
  surface: string;
  surfaceHover: string;
  surfaceActive: string;
  
  // Text colors
  text: string;
  textSecondary: string;
  textMuted: string;
  
  // Border colors
  border: string;
  borderLight: string;
  
  // Status colors
  success: string;
  warning: string;
  error: string;
  info: string;
  
  // Task status colors
  todo: string;
  inProgress: string;
  onHold: string;
  done: string;
  
  // Priority colors
  high: string;
  medium: string;
  low: string;
  
  // Special colors
  accent: string;
  accentHover: string;
  highlight: string;
  shadow: string;
}

export interface Theme {
  id: string;
  name: string;
  description: string;
  category: 'light' | 'dark' | 'mixed';
  colors: ThemeColors;
  preview: {
    primary: string;
    secondary: string;
    accent: string;
  };
}

// Nord Theme (Popular dark theme)
export const nordTheme: Theme = {
  id: 'nord',
  name: 'Nord',
  description: 'Arctic-inspired color palette with cool blues and grays',
  category: 'dark',
  colors: {
    primary: '#5E81AC',
    primaryHover: '#81A1C1',
    primaryActive: '#4C566A',
    primaryLight: '#88C0D0',
    
    background: '#2E3440',
    surface: '#3B4252',
    surfaceHover: '#434C5E',
    surfaceActive: '#4C566A',
    
    text: '#ECEFF4',
    textSecondary: '#D8DEE9',
    textMuted: '#9CA3AF',
    
    border: '#4C566A',
    borderLight: '#5E81AC',
    
    success: '#A3BE8C',
    warning: '#EBCB8B',
    error: '#BF616A',
    info: '#88C0D0',
    
    todo: '#5E81AC',
    inProgress: '#EBCB8B',
    onHold: '#D08770',
    done: '#A3BE8C',
    
    high: '#BF616A',
    medium: '#EBCB8B',
    low: '#A3BE8C',
    
    accent: '#88C0D0',
    accentHover: '#8FBCBB',
    highlight: '#434C5E',
    shadow: 'rgba(0, 0, 0, 0.3)',
  },
  preview: {
    primary: '#5E81AC',
    secondary: '#3B4252',
    accent: '#88C0D0',
  },
};

// Pastel Theme (Soft, light colors)
export const pastelTheme: Theme = {
  id: 'pastel',
  name: 'Pastel',
  description: 'Soft, gentle colors with a warm and friendly feel',
  category: 'light',
  colors: {
    primary: '#A8D5BA',
    primaryHover: '#95C4A7',
    primaryActive: '#7FB3A3',
    primaryLight: '#C8E6C9',
    
    background: '#FEFEFE',
    surface: '#F8F9FA',
    surfaceHover: '#F1F3F4',
    surfaceActive: '#E8EAED',
    
    text: '#2C3E50',
    textSecondary: '#5A6C7D',
    textMuted: '#95A5A6',
    
    border: '#E8EAED',
    borderLight: '#A8D5BA',
    
    success: '#A8D5BA',
    warning: '#F7DC6F',
    error: '#F1948A',
    info: '#85C1E9',
    
    todo: '#85C1E9',
    inProgress: '#F7DC6F',
    onHold: '#F8C471',
    done: '#A8D5BA',
    
    high: '#F1948A',
    medium: '#F7DC6F',
    low: '#A8D5BA',
    
    accent: '#D7BDE2',
    accentHover: '#C39BD3',
    highlight: '#F1F3F4',
    shadow: 'rgba(0, 0, 0, 0.1)',
  },
  preview: {
    primary: '#A8D5BA',
    secondary: '#F8F9FA',
    accent: '#D7BDE2',
  },
};

// Dracula Theme (Popular dark theme)
export const draculaTheme: Theme = {
  id: 'dracula',
  name: 'Dracula',
  description: 'Dark theme with vibrant purples and pinks',
  category: 'dark',
  colors: {
    primary: '#BD93F9',
    primaryHover: '#C4A3F7',
    primaryActive: '#A679D9',
    primaryLight: '#D6BCFB',
    
    background: '#282A36',
    surface: '#44475A',
    surfaceHover: '#4A4D5C',
    surfaceActive: '#5A5D6C',
    
    text: '#F8F8F2',
    textSecondary: '#E8E8E2',
    textMuted: '#A8A8A2',
    
    border: '#6272A4',
    borderLight: '#BD93F9',
    
    success: '#50FA7B',
    warning: '#FFB86C',
    error: '#FF5555',
    info: '#8BE9FD',
    
    todo: '#8BE9FD',
    inProgress: '#FFB86C',
    onHold: '#FF79C6',
    done: '#50FA7B',
    
    high: '#FF5555',
    medium: '#FFB86C',
    low: '#50FA7B',
    
    accent: '#FF79C6',
    accentHover: '#FF92DF',
    highlight: '#44475A',
    shadow: 'rgba(0, 0, 0, 0.4)',
  },
  preview: {
    primary: '#BD93F9',
    secondary: '#44475A',
    accent: '#FF79C6',
  },
};

// Solarized Light Theme
export const solarizedLightTheme: Theme = {
  id: 'solarized-light',
  name: 'Solarized Light',
  description: 'Carefully designed color palette for reduced eye strain',
  category: 'light',
  colors: {
    primary: '#268BD2',
    primaryHover: '#1A7BB8',
    primaryActive: '#0F6BA3',
    primaryLight: '#6BC3E7',
    
    background: '#FDF6E3',
    surface: '#EEE8D5',
    surfaceHover: '#E6DFC7',
    surfaceActive: '#DDD6BF',
    
    text: '#586E75',
    textSecondary: '#657B83',
    textMuted: '#839496',
    
    border: '#93A1A1',
    borderLight: '#268BD2',
    
    success: '#859900',
    warning: '#B58900',
    error: '#DC322F',
    info: '#268BD2',
    
    todo: '#268BD2',
    inProgress: '#B58900',
    onHold: '#CB4B16',
    done: '#859900',
    
    high: '#DC322F',
    medium: '#B58900',
    low: '#859900',
    
    accent: '#6C71C4',
    accentHover: '#5A5FB8',
    highlight: '#EEE8D5',
    shadow: 'rgba(0, 0, 0, 0.15)',
  },
  preview: {
    primary: '#268BD2',
    secondary: '#EEE8D5',
    accent: '#6C71C4',
  },
};

// Material Dark Theme
export const materialDarkTheme: Theme = {
  id: 'material-dark',
  name: 'Material Dark',
  description: 'Google Material Design dark theme with depth',
  category: 'dark',
  colors: {
    primary: '#BB86FC',
    primaryHover: '#C397FC',
    primaryActive: '#A66FFC',
    primaryLight: '#D4A4FC',
    
    background: '#121212',
    surface: '#1E1E1E',
    surfaceHover: '#2D2D2D',
    surfaceActive: '#3D3D3D',
    
    text: '#FFFFFF',
    textSecondary: '#E1E1E1',
    textMuted: '#A0A0A0',
    
    border: '#2D2D2D',
    borderLight: '#BB86FC',
    
    success: '#03DAC6',
    warning: '#FFB74D',
    error: '#CF6679',
    info: '#03DAC6',
    
    todo: '#03DAC6',
    inProgress: '#FFB74D',
    onHold: '#FF8A65',
    done: '#4CAF50',
    
    high: '#CF6679',
    medium: '#FFB74D',
    low: '#4CAF50',
    
    accent: '#FF7597',
    accentHover: '#FF8AA8',
    highlight: '#2D2D2D',
    shadow: 'rgba(0, 0, 0, 0.5)',
  },
  preview: {
    primary: '#BB86FC',
    secondary: '#1E1E1E',
    accent: '#FF7597',
  },
};

// Monokai Theme
export const monokaiTheme: Theme = {
  id: 'monokai',
  name: 'Monokai',
  description: 'High contrast theme with vibrant colors',
  category: 'dark',
  colors: {
    primary: '#F92672',
    primaryHover: '#FF4081',
    primaryActive: '#E91E63',
    primaryLight: '#FF80AB',
    
    background: '#272822',
    surface: '#3E3D32',
    surfaceHover: '#4A4A3F',
    surfaceActive: '#5A5A4F',
    
    text: '#F8F8F2',
    textSecondary: '#E8E8E2',
    textMuted: '#A8A8A2',
    
    border: '#75715E',
    borderLight: '#F92672',
    
    success: '#A6E22E',
    warning: '#E6DB74',
    error: '#F92672',
    info: '#66D9EF',
    
    todo: '#66D9EF',
    inProgress: '#E6DB74',
    onHold: '#FD971F',
    done: '#A6E22E',
    
    high: '#F92672',
    medium: '#E6DB74',
    low: '#A6E22E',
    
    accent: '#AE81FF',
    accentHover: '#C397FC',
    highlight: '#3E3D32',
    shadow: 'rgba(0, 0, 0, 0.4)',
  },
  preview: {
    primary: '#F92672',
    secondary: '#3E3D32',
    accent: '#AE81FF',
  },
};

// GitHub Light Theme
export const githubLightTheme: Theme = {
  id: 'github-light',
  name: 'GitHub Light',
  description: 'Clean and minimal theme inspired by GitHub',
  category: 'light',
  colors: {
    primary: '#0969DA',
    primaryHover: '#1A7F37',
    primaryActive: '#0A3069',
    primaryLight: '#DDF4D8',
    
    background: '#FFFFFF',
    surface: '#F6F8FA',
    surfaceHover: '#F3F4F6',
    surfaceActive: '#EAECEF',
    
    text: '#24292F',
    textSecondary: '#656D76',
    textMuted: '#8C959F',
    
    border: '#D0D7DE',
    borderLight: '#0969DA',
    
    success: '#1A7F37',
    warning: '#9A6700',
    error: '#CF222E',
    info: '#0969DA',
    
    todo: '#0969DA',
    inProgress: '#9A6700',
    onHold: '#953800',
    done: '#1A7F37',
    
    high: '#CF222E',
    medium: '#9A6700',
    low: '#1A7F37',
    
    accent: '#8250DF',
    accentHover: '#6F42C1',
    highlight: '#F6F8FA',
    shadow: 'rgba(0, 0, 0, 0.08)',
  },
  preview: {
    primary: '#0969DA',
    secondary: '#F6F8FA',
    accent: '#8250DF',
  },
};

// All available themes
export const themes: Theme[] = [
  nordTheme,
  pastelTheme,
  draculaTheme,
  solarizedLightTheme,
  materialDarkTheme,
  monokaiTheme,
  githubLightTheme,
];

// Theme categories
export const themeCategories = {
  light: themes.filter(theme => theme.category === 'light'),
  dark: themes.filter(theme => theme.category === 'dark'),
  mixed: themes.filter(theme => theme.category === 'mixed'),
};

// Get theme by ID
export function getTheme(themeId: string): Theme | undefined {
  return themes.find(theme => theme.id === themeId);
}

// Get default theme
export function getDefaultTheme(): Theme {
  return nordTheme;
}

// Apply theme to CSS variables
export function applyTheme(theme: Theme): void {
  // Force a small delay to ensure DOM is ready
  setTimeout(() => {
    const root = document.documentElement;
    
    // Apply all color variables
    Object.entries(theme.colors).forEach(([key, value]) => {
      root.style.setProperty(`--theme-${key}`, value);
    });
    
    // Apply theme to Mantine CSS variables
    root.style.setProperty('--mantine-color-primary-6', theme.colors.primary);
    root.style.setProperty('--mantine-color-primary-5', theme.colors.primaryHover);
    root.style.setProperty('--mantine-color-primary-7', theme.colors.primaryActive);
    root.style.setProperty('--mantine-color-primary-0', theme.colors.primaryLight);
    
    // Background colors
    root.style.setProperty('--mantine-color-body', theme.colors.background);
    root.style.setProperty('--mantine-color-default', theme.colors.surface);
    root.style.setProperty('--mantine-color-default-hover', theme.colors.surfaceHover);
    root.style.setProperty('--mantine-color-default-active', theme.colors.surfaceActive);
    
    // Text colors
    root.style.setProperty('--mantine-color-text', theme.colors.text);
    root.style.setProperty('--mantine-color-dimmed', theme.colors.textSecondary);
    root.style.setProperty('--mantine-color-placeholder', theme.colors.textMuted);
    
    // Border colors
    root.style.setProperty('--mantine-color-default-border', theme.colors.border);
    root.style.setProperty('--mantine-color-primary-border', theme.colors.borderLight);
    
    // Status colors
    root.style.setProperty('--mantine-color-green-6', theme.colors.success);
    root.style.setProperty('--mantine-color-yellow-6', theme.colors.warning);
    root.style.setProperty('--mantine-color-red-6', theme.colors.error);
    root.style.setProperty('--mantine-color-blue-6', theme.colors.info);
    
    // Task status colors
    root.style.setProperty('--mantine-color-blue-6', theme.colors.todo);
    root.style.setProperty('--mantine-color-orange-6', theme.colors.inProgress);
    root.style.setProperty('--mantine-color-yellow-6', theme.colors.onHold);
    root.style.setProperty('--mantine-color-green-6', theme.colors.done);
    
    // Priority colors
    root.style.setProperty('--mantine-color-red-6', theme.colors.high);
    root.style.setProperty('--mantine-color-orange-6', theme.colors.medium);
    root.style.setProperty('--mantine-color-blue-6', theme.colors.low);
    
    // Special colors
    root.style.setProperty('--mantine-color-cyan-6', theme.colors.accent);
    root.style.setProperty('--mantine-color-cyan-5', theme.colors.accentHover);
    root.style.setProperty('--mantine-color-gray-6', theme.colors.highlight);
    
    // Store theme preference
    localStorage.setItem('planner-theme', theme.id);
    
    // Force a re-render by triggering a custom event
    window.dispatchEvent(new CustomEvent('themeChanged', { detail: theme }));
  }, 10);
}

// Get current theme from localStorage
export function getCurrentTheme(): Theme {
  const themeId = localStorage.getItem('planner-theme');
  return themeId ? getTheme(themeId) || getDefaultTheme() : getDefaultTheme();
}
