import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/fonts.scss'
import './styles/site.scss'
import './styles/cook.scss'
import './styles/panels.scss'
import { listenForInstall } from './install.ts'
import { resumeCooking } from './resume.ts'
import App from './App.tsx'
import { keepCopiesInStep } from './store/sync.ts'
import ErrorScreen from './components/ErrorScreen.tsx'

keepCopiesInStep()
listenForInstall()
resumeCooking()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorScreen>
      <App />
    </ErrorScreen>
  </StrictMode>,
)
