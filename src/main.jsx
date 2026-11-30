import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { applyPreferences, readPreferences } from './services/accessibilityPreferences'
import './styles/global.css'
import './styles/app.css'

applyPreferences(readPreferences())

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
