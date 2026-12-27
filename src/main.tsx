import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { UpdateNotice } from './components/UpdateNotice.tsx'

const StoryTest = lazy(() => import('./dev/StoryTest.tsx').then((m) => ({ default: m.StoryTest })))
const testing = new URLSearchParams(location.search).get('test') === 'stories'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {testing ? <Suspense><StoryTest /></Suspense> : <App />}
    <UpdateNotice />
  </StrictMode>,
)
