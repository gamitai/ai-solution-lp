import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import V2 from './v2'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <V2 />
  </StrictMode>
)

// The built page is pre-rendered (for SEO/GEO crawlers), so hydrate when content exists.
if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)
