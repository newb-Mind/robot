import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import './index.css'

import { store } from "./store";
import App from './App.jsx'
import { Provider } from "react-redux";
import { ToastProvider } from '@repo/components/toast/ToastProvider.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ToastProvider>
      <Provider store={store}>
        <App />
      </Provider>
    </ToastProvider>
  </StrictMode>,
)
