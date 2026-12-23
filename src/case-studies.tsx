import { createElement, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './case-studies.css'
import FossLensCaseStudy from './pages/FossLensCaseStudy'
import MaisonCaseStudy from './pages/MaisonCaseStudy'
import ToastcraftCaseStudy from './pages/ToastcraftCaseStudy'
import UnifiedDeskCaseStudy from './pages/UnifiedDeskCaseStudy'

// Each page in /case-studies names itself with data-page on #root.
const pages: Record<string, () => React.JSX.Element> = {
  maison: MaisonCaseStudy,
  toastcraft: ToastcraftCaseStudy,
  'unified-desk': UnifiedDeskCaseStudy,
  fosslens: FossLensCaseStudy,
}

const root = document.getElementById('root')!
createRoot(root).render(<StrictMode>{createElement(pages[root.dataset.page!])}</StrictMode>)
