import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import SortingPage from './pages/SortingPage'
import MazePage from './pages/MazePage'
import TreasurePage from './pages/TreasurePage'
import './App.css'

function App() {
  return (
    <Router>
      <div className="app">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/sorting" element={<SortingPage />} />
            <Route path="/maze" element={<MazePage />} />
            <Route path="/treasure" element={<TreasurePage />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App