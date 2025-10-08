import { useEffect, useState } from 'react'

export default function Manage() {
  const [medicines, setMedicines] = useState([])
  const [name, setName] = useState('')
  const [usage, setUsage] = useState('')
  const [sideEffects, setSideEffects] = useState('')
  const [dosageRec, setDosageRec] = useState('')
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadMedicines()
  }, [])

  async function loadMedicines() {
    try {
      const r = await fetch('http://localhost:4000/medicines')
      const data = await r.json()
      setMedicines(data)
    } catch (e) {
      setError('Failed to load medicines')
    }
  }

  async function addMedicine(e) {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    if (!name) return setError('Medicine name is required')

    setLoading(true)
    try {
      const r = await fetch('http://localhost:4000/medicines', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, usage, side_effects: sideEffects, dosage_recommendation: dosageRec })
      })
      const data = await r.json()
      if (!r.ok) throw new Error(data.error || 'Failed to add medicine')
      
      setSuccess('Medicine added successfully!')
      setName('')
      setUsage('')
      setSideEffects('')
      setDosageRec('')
      loadMedicines()
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  async function deleteMedicine(id) {
    if (!confirm('Delete this medicine?')) return
    
    try {
      const r = await fetch(`http://localhost:4000/medicines/${id}`, { method: 'DELETE' })
      if (!r.ok) throw new Error('Failed to delete')
      setSuccess('Medicine deleted')
      loadMedicines()
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <div>
      <h2>Manage Medicines</h2>
      
      <div style={{ marginBottom: 24 }}>
        <h3>Add New Medicine</h3>
        {error && <div className="auth-error">{error}</div>}
        {success && <div className="auth-success">{success}</div>}
        
        <form onSubmit={addMedicine} style={{ display: 'grid', gap: 12, maxWidth: 600 }}>
          <div>
            <label>Medicine Name *</label>
            <input 
              type="text" 
              placeholder="e.g., Paracetamol" 
              value={name} 
              onChange={e => setName(e.target.value)} 
              required 
            />
          </div>
          <div>
            <label>Usage</label>
            <input 
              type="text" 
              placeholder="e.g., Pain/Fever relief" 
              value={usage} 
              onChange={e => setUsage(e.target.value)} 
            />
          </div>
          <div>
            <label>Side Effects</label>
            <input 
              type="text" 
              placeholder="e.g., Nausea, drowsiness" 
              value={sideEffects} 
              onChange={e => setSideEffects(e.target.value)} 
            />
          </div>
          <div>
            <label>Dosage Recommendation</label>
            <input 
              type="text" 
              placeholder="e.g., 500mg every 4-6 hours" 
              value={dosageRec} 
              onChange={e => setDosageRec(e.target.value)} 
            />
          </div>
          <button type="submit" className="primary" disabled={loading}>
            {loading ? 'Adding...' : 'Add Medicine'}
          </button>
        </form>
      </div>

    </div>
  )
}
