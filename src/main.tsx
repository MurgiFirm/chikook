import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/anek-bangla'
import './styles/main.scss'
import App from './App.tsx'
import { keepCopiesInStep } from './store/sync.ts'
import ErrorScreen from './components/ErrorScreen.tsx'

keepCopiesInStep()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorScreen>
      <App />
    </ErrorScreen>
  </StrictMode>,
)
