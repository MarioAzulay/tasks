import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MantineProvider, createTheme } from '@mantine/core'
import '@mantine/core/styles.css'
import '@mantine/dates/styles.css'
import './index.css'
import './styles/theme.css'
import App from './App.tsx'
import { getCurrentTheme } from './lib/themes'

// Initialize theme on app start
const currentTheme = getCurrentTheme();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MantineProvider
      theme={createTheme({
        primaryColor: 'primary',
        colors: {
          primary: [
            currentTheme.colors.primaryLight,
            currentTheme.colors.primaryLight,
            currentTheme.colors.primaryLight,
            currentTheme.colors.primaryLight,
            currentTheme.colors.primaryHover,
            currentTheme.colors.primary,
            currentTheme.colors.primaryActive,
            currentTheme.colors.primaryActive,
            currentTheme.colors.primaryActive,
            currentTheme.colors.primaryActive,
          ],
        },
      })}
    >
      <App />
    </MantineProvider>
  </StrictMode>,
)