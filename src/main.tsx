import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
/* Шрифти лежать у самому проєкті (Fontsource), без Google Fonts: так обіцяє Privacy Policy.
   Лише ті накреслення, що використовує сайт */
import '@fontsource/cormorant-garamond/300.css'
import '@fontsource/cormorant-garamond/400.css'
import '@fontsource/cormorant-garamond/500.css'
import '@fontsource/cormorant-garamond/400-italic.css'
import '@fontsource/jost/300.css'
import '@fontsource/jost/400.css'
import '@fontsource/jost/500.css'
import '@fontsource/jost/600.css'
import '@fontsource/great-vibes/400.css'
import '@fontsource/pinyon-script/400.css'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
