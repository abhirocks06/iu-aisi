import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Events from './pages/Events'
import Research from './pages/Research'
import Resources from './pages/Resources'
import Team from './pages/Team'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="events" element={<Events />} />
        <Route path="research" element={<Research />} />
        <Route path="resources" element={<Resources />} />
        <Route path="team" element={<Team />} />
      </Route>
    </Routes>
  )
}
