import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'sonner'
import App from './App'
import { AuthProvider } from './contexts/AuthContext'
import { CartProvider } from './contexts/CartContext'
import { SessionProvider } from './contexts/SessionContext'
import { ThemeProvider } from './contexts/ThemeContext'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <SessionProvider>
          <CartProvider>
            <BrowserRouter>
              <App />
            </BrowserRouter>
            <Toaster
              position="top-right"
              toastOptions={{
                style: {
                  border: '1px solid rgb(148 163 184 / 0.25)',
                },
              }}
            />
          </CartProvider>
        </SessionProvider>
      </AuthProvider>
    </ThemeProvider>
  </StrictMode>,
)
