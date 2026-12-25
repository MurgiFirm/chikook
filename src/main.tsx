import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/anek-bangla'
import './styles/site.scss'
import './styles/main.scss'
import { resumeCooking } from './resume.ts'
import App from './App.tsx'
import { keepCopiesInStep } from './store/sync.ts'
import ErrorScreen from './components/ErrorScreen.tsx'

keepCopiesInStep()
resumeCooking()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorScreen>
      <App />
    </ErrorScreen>
  </StrictMode>,
)
