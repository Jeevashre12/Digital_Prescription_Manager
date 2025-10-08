import { useState } from 'react'
import PrescriptionForm from './PrescriptionForm'
import './App.css'
import Navbar from './components/Navbar'
import About from './components/About'
import Contact from './components/Contact'
import Manage from './components/Manage'
import Home from './components/Home'
import Login from './components/Login'
import Signup from './components/Signup'

console.log('App.jsx loaded')

function App() {
  const [route, setRoute] = useState('manage')
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem('token')
    return token ? { token } : null
  })

  function handleAuth(info) {
    // info: { token, id, name }
    setUser({ token: info.token, id: info.id, name: info.name })
    setRoute('manage')
  }

  function handleLogout() {
    localStorage.removeItem('token')
    setUser(null)
  }

  return (
    <div className="app-wrapper">
      <Navbar route={route} setRoute={setRoute} user={user} onLogout={handleLogout} />

      <header className="hero">
        <div className="hero-inner">
          <h1>Digital Prescription Creation</h1>
          <p className="subtitle">Create clean, legible prescriptions — select medicines, dosage and duration digitally.</p>
        </div>
      </header>

      <main className="main-content">
        <div className="card">
          {route === 'home' && <Home setRoute={setRoute} />}
          {route === 'create' && <PrescriptionForm />}
          {route === 'login' && <Login onAuth={handleAuth} />}
          {route === 'signup' && <Signup onAuth={handleAuth} />}
          {route === 'about' && <About />}
          {route === 'contact' && <Contact />}
          {route === 'manage' && <Manage />}
        </div>
      </main>
    </div>
  )
}

export default App
