import React from 'react'
import { createRoot } from 'react-dom/client'
import RouteNavigator from '../GalsenMaps.jsx'
import './index.css'

const root = createRoot(document.getElementById('root'))
root.render(
  <React.StrictMode>
    <RouteNavigator />
  </React.StrictMode>
)
