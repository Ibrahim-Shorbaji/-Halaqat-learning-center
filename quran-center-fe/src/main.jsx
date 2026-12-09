import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './store/authStore.jsx'
import { ToastProvider } from './store/toastStore.jsx'
// AntD's reset stays until the last legacy page is converted — it must load
// before our tokens so the design system wins on anything they both touch.
import 'antd/dist/reset.css'
import './styles/tokens.css'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <App />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
)
