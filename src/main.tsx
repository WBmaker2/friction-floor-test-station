import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './styles/friction-floor-test-station.css'
import './styles/friction-floor-direction.css'
import './styles/friction-floor-ui.css'
import './styles/friction-floor-missions.css'
import './styles/friction-floor-observation.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
