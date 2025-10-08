import React from 'react'

import ThemeToggle from './ThemeToggle'

export default function Navbar({ route, setRoute, user, onLogout }) {
  return (
    <nav className="navbar">
      <div className="nav-inner">
        <div className="brand" onClick={() => setRoute('home')}>PrescriptionApp</div>
        <div className="nav-links">
          <button className={route === 'home' ? 'active' : ''} onClick={() => setRoute('home')}>Home</button>
          <button className={route === 'about' ? 'active' : ''} onClick={() => setRoute('about')}>About</button>
          <button className={route === 'contact' ? 'active' : ''} onClick={() => setRoute('contact')}>Contact</button>
          <button className={route === 'manage' ? 'active' : ''} onClick={() => setRoute('manage')}>Manage</button>
          <button 
            className={route === 'create' ? 'active btn-create' : 'btn-create'} 
            onClick={() => setRoute('create')}
          >
            ✚ Create Prescription
          </button>
        </div>
        <div className="nav-actions">
          <ThemeToggle />
          {user ? (
            <>
              <span className="user-greeting">Hi, {user.name || user.id}</span>
              <button className="btn-logout" onClick={onLogout}>Logout</button>
            </>
          ) : (
            <>
              <button className="btn-login" onClick={() => setRoute('login')}>Login</button>
              <button className="btn-signup" onClick={() => setRoute('signup')}>Sign up</button>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
