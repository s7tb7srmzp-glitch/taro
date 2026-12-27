import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { UpdateNotice } from './components/UpdateNotice.tsx'

const StoryTest = lazy(() => import('./dev/StoryTest.tsx').then((m) => ({ default: m.StoryTest })))
const LoveTest = lazy(() => import('./dev/LoveTest.tsx').then((m) => ({ default: m.LoveTest })))
const test = new URLSearchParams(location.search).get('test')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {test === 'stories' || test === 'love' ? <Suspense>{test === 'love' ? <LoveTest /> : <StoryTest />}</Suspense> : <App />}
    <UpdateNotice />
  </StrictMode>,
)
