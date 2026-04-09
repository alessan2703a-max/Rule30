export const theme = {
  colors: {
    bg: '#0B1020',
    card: '#121A33',
    text: '#E9EEFF',
    mutedText: '#AAB3D6',
    primary: '#6C7BFF',
    danger: '#FF4D6D',
    border: 'rgba(255,255,255,0.12)',
  },
  spacing: {
    xs: 6,
    sm: 10,
    md: 14,
    lg: 18,
    xl: 24,
  },
  radius: {
    sm: 10,
    md: 14,
    lg: 18,
  },
  typography: {
    h1: 28,
    h2: 20,
    body: 16,
    small: 13,
  },
} as const;

export type Theme = typeof theme;
