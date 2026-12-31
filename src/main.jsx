import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/figtree';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import { ProductsProvider } from './context/ProductsContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { VoiceProvider } from './context/VoiceContext.jsx';
import './styles/base.css';
import './styles/layout.css';
import './styles/products.css';
import './styles/forms.css';
import './styles/voice.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* Apply URL changes at once, so filter checkboxes never lag behind a tap. */}
    <HashRouter useTransitions={false}>
      <ToastProvider>
        <AuthProvider>
          <ProductsProvider>
            <CartProvider>
              <VoiceProvider>
                <App />
              </VoiceProvider>
            </CartProvider>
          </ProductsProvider>
        </AuthProvider>
      </ToastProvider>
    </HashRouter>
  </StrictMode>,
);
