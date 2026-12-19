import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './utils/webAppInstall'
import { installApiBase } from './utils/apiBase'
import App from './App.jsx'

installApiBase()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
