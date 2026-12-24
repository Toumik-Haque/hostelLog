import { createRoot } from 'react-dom/client'
import 'bootstrap/dist/css/bootstrap.min.css'
import './index.css'
import App from './App.jsx'

// After a new deploy, a page opened earlier may ask for files that are gone. Reload once to get the new ones.
window.addEventListener('vite:preloadError', (event) => {
  const last = Number(sessionStorage.getItem('reloadedAt'))
  if (Date.now() - last < 60000) return
  event.preventDefault()
  sessionStorage.setItem('reloadedAt', Date.now())
  window.location.reload()
})

createRoot(document.getElementById('root')).render(<App />)
