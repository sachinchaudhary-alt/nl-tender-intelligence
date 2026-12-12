// Load fonts and styles, then mount the React app.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-500.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource/inter/latin-700.css'
import './index.css'
import App from './App.tsx'
// Keep page styles ahead of themes even when JavaScript loads on demand.
import './styles/pages/review-evaluation.css'
import './styles/pages/evaluation/index.css'
import './styles/pages/evaluation/decision-editor.css'
import './styles/pages/evaluation/bidder-review.css'
import './styles/pages/tenders/live-tenders.css'
import './styles/pages/tenders/tender-cards.css'
import './styles/components/ask-ai.css'
import './styles/components/tile-comparison.css'
import './styles/pages/tenders/workspace.css'
import './styles/pages/source-preview.css'
import './styles/themes/classic/index.css'
import './styles/themes/pastel/index.css'
import './styles/layout/scrolling.css'
import './styles/layout/density/index.css'
import './styles/pages/drafting/layout.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
