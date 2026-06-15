import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Home } from '@/pages/Home'
import { ModulePage } from '@/pages/ModulePage'
import { Playground } from '@/pages/Playground'
import { Wizard } from '@/pages/Wizard'

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/modul/:moduleId" element={<ModulePage />} />
        <Route path="/playground" element={<Playground />} />
        <Route path="/wizard" element={<Wizard />} />
      </Routes>
    </BrowserRouter>
  )
}
