import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'

// This line is the most important one!
// It tells Vite to load and "inject" your CSS.
import './index.css' 

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)