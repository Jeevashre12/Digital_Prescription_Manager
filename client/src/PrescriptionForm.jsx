import { useEffect, useState } from 'react'

export default function PrescriptionForm() {
  const [medicines, setMedicines] = useState([])
  const [selected, setSelected] = useState([])
  const [patientId, setPatientId] = useState('')
  const [doctorId, setDoctorId] = useState('doctor-1')
  const [notes, setNotes] = useState('')
  const [prescriptionId, setPrescriptionId] = useState(null)
  const [retrievedPrescription, setRetrievedPrescription] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  useEffect(() => {
    fetch('http://localhost:4000/medicines')
      .then(r => r.json())
      .then(setMedicines)
      .catch(e => setError('Could not load medicines'))
  }, [])

  function addMedicine(medId) {
    if (!medId) return
    const med = medicines.find(m => (m._id || m.id) === medId)
    if (!med) return
    const exists = selected.find(p => (p.id === med._id || p.id === med.id))
    if (exists) return
    setSelected(prev => [...prev, { id: med._id || med.id, name: med.name, dosage: '', duration: '' }])
  }

  function updateSelected(id, field, value) {
    setSelected(prev => prev.map(s => s.id === id ? { ...s, [field]: value } : s))
  }

  function removeMedicine(id) {
    setSelected(prev => prev.filter(s => s.id !== id))
  }

  async function submit(e) {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    if (!patientId) return setError('Please enter patient ID')
    if (selected.length === 0) return setError('Select at least one medicine')

    const prescription = { medicines: selected, notes }
    setLoading(true)
    try {
      const resp = await fetch('http://localhost:4000/prescriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ doctor_id: doctorId, patient_id: patientId, prescription })
      })
      const data = await resp.json()
      if (!resp.ok) throw new Error(data.error || 'Server error')

      setPrescriptionId(data.id)
      setSuccess('Prescription created successfully!')
      // Clear form
      setSelected([])
      setNotes('')
      setPatientId('')
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  async function retrievePrescription() {
    if (!prescriptionId) return
    setError(null)
    setLoading(true)
    try {
      const resp = await fetch(`http://localhost:4000/prescriptions/${prescriptionId}`)
      const data = await resp.json()
      if (!resp.ok) throw new Error(data.error || 'Failed to retrieve prescription')
      setRetrievedPrescription(data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h2 style={{ marginBottom: 24, color: 'var(--accent)' }}>Create Prescription</h2>
      
      <form onSubmit={submit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
          <div>
            <label>Doctor ID</label>
            <input type="text" value={doctorId} onChange={e => setDoctorId(e.target.value)} required />
          </div>
          <div>
            <label>Patient ID</label>
            <input type="text" value={patientId} onChange={e => setPatientId(e.target.value)} required />
          </div>
        </div>

        <section style={{ marginBottom: 24 }}>
          <h3 style={{ marginBottom: 12, color: 'var(--text)' }}>Add Medicines</h3>
          {error && <div className="auth-error">{error}</div>}
          <div>
            <label>Select Medicine to Add</label>
            <select 
              onChange={(e) => { addMedicine(e.target.value); e.target.value = ''; }}
              value=""
              style={{ 
                width: '100%', 
                padding: '12px 14px', 
                borderRadius: '10px', 
                border: '1px solid var(--input-border)', 
                background: 'var(--input-bg)', 
                color: 'var(--text)',
                fontSize: '1rem',
                cursor: 'pointer'
              }}
            >
              <option value="">-- Select a medicine to add --</option>
              {medicines.map(m => (
                <option key={m._id || m.id} value={m._id || m.id}>
                  {m.name} {m.usage ? `(${m.usage})` : ''}
                </option>
              ))}
            </select>
            {medicines.length === 0 && (
              <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginTop: 8 }}>
                ⚠️ No medicines available. Go to "Manage" tab to add medicines first.
              </p>
            )}
          </div>
        </section>

        {selected.length > 0 && (
          <section style={{ marginBottom: 24, padding: 16, background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 12 }}>
            <h3 style={{ marginBottom: 16, color: 'var(--accent)' }}>Selected Medicines ({selected.length})</h3>
            <div style={{ display: 'grid', gap: 12 }}>
              {selected.map(s => (
                <div key={s.id} style={{ 
                  display: 'grid', 
                  gridTemplateColumns: '200px 1fr 1fr auto', 
                  gap: 12, 
                  alignItems: 'center',
                  padding: 12,
                  background: 'var(--input-bg)',
                  borderRadius: 8,
                  border: '1px solid var(--input-border)'
                }}>
                  <div style={{ fontWeight: 600, color: 'var(--text)' }}>{s.name}</div>
                  <input 
                    type="text"
                    placeholder="Dosage (e.g. 500mg)" 
                    value={s.dosage} 
                    onChange={e => updateSelected(s.id, 'dosage', e.target.value)}
                    style={{ padding: '8px 12px' }}
                  />
                  <input 
                    type="text"
                    placeholder="Duration (e.g. 5 days)" 
                    value={s.duration} 
                    onChange={e => updateSelected(s.id, 'duration', e.target.value)}
                    style={{ padding: '8px 12px' }}
                  />
                  <button 
                    type="button"
                    onClick={() => removeMedicine(s.id)}
                    style={{ 
                      background: '#ef4444', 
                      color: 'white', 
                      border: 'none',
                      padding: '8px 12px', 
                      borderRadius: 6,
                      cursor: 'pointer',
                      fontSize: '0.9rem'
                    }}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        <div style={{ marginBottom: 24 }}>
          <label>Additional Notes</label>
          <textarea 
            value={notes} 
            onChange={e => setNotes(e.target.value)} 
            rows={4} 
            placeholder="Add any special instructions or notes..."
            style={{ width: '100%', marginTop: 8 }}
          />
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <button type="submit" className="primary" disabled={loading} style={{ flex: 1 }}>
            {loading ? '⏳ Creating...' : '✓ Create Prescription'}
          </button>
        </div>
      </form>

      {success && <div className="auth-success" style={{ marginTop: 16 }}>{success}</div>}

      {prescriptionId && (
        <div style={{ marginTop: 16, padding: 16, background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 10 }}>
          <h3>Prescription Created</h3>
          <p><strong>Prescription ID:</strong> {prescriptionId}</p>
          <button 
            onClick={retrievePrescription} 
            disabled={loading}
            className="primary"
            style={{ marginTop: 8 }}
          >
            {loading ? 'Retrieving...' : 'Retrieve Prescription'}
          </button>
        </div>
      )}

      {retrievedPrescription && (
        <div style={{ marginTop: 16, padding: 16, background: 'var(--card)', border: '2px solid var(--accent)', borderRadius: 10 }}>
          <h3>Retrieved Prescription</h3>
          <p><strong>Doctor ID:</strong> {retrievedPrescription.doctor_id}</p>
          <p><strong>Patient ID:</strong> {retrievedPrescription.patient_id}</p>
          <p><strong>Created:</strong> {new Date(retrievedPrescription.createdAt).toLocaleString()}</p>
          
          <h4 style={{ marginTop: 16 }}>Medicines:</h4>
          <ul>
            {retrievedPrescription.prescription.medicines.map((med, idx) => (
              <li key={idx}>
                <strong>{med.name}</strong> - {med.dosage} for {med.duration}
              </li>
            ))}
          </ul>
          
          {retrievedPrescription.prescription.notes && (
            <>
              <h4>Notes:</h4>
              <p>{retrievedPrescription.prescription.notes}</p>
            </>
          )}
        </div>
      )}
    </div>
  )
}
