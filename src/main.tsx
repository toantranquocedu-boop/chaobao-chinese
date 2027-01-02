import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { tryOnceAutoReload } from './components/ChunkErrorBoundary.tsx'

// Auto-recover cleanly if a stale tab tries to load a deleted JS chunk after a new deploy
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault()
  tryOnceAutoReload()
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
