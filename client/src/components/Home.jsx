export default function Home({ setRoute }) {
  return (
    <div style={{ textAlign: 'center', padding: '32px 12px' }}>
      <h2 style={{ fontSize: '2rem', marginBottom: 8 }}>Welcome to PrescriptionApp</h2>
      <p style={{ color: 'var(--muted)', maxWidth: 720, margin: '0 auto' }}>
        Fast, secure digital prescriptions. Create prescriptions, manage them, and share easily.
      </p>
      <div className="home-cta" style={{ marginTop: 20 }}>
        <button className="btn-create btn-lg" onClick={() => setRoute('create')}>
          ✚ Create a Prescription
        </button>
      </div>
    </div>
  )
}
