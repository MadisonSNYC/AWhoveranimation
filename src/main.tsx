import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './App.css'
import './styles/ch-grid.css'
import './styles/compat.css'
import './styles/contact.css'
import App from './App.tsx'
import { TransitionProvider } from './transition/TransitionProvider'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <TransitionProvider>
      <App />
    </TransitionProvider>
  </StrictMode>,
)