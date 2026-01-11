import { useState, useContext, useEffect } from 'react'
import { AuthContext } from '../context/AuthContext'

export default function AdminSettings() {
  const { user } = useContext(AuthContext)
  const [logoUrl, setLogoUrl] = useState(null)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    const load = async () => {
      const res = await fetch('http://localhost:5000/api/admin/logo')
      const data = await res.json()
      setLogoUrl(data.url ? `http://localhost:5000${data.url}` : null)
    }
    load()
  }, [])

  const upload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const form = new FormData()
    form.append('logo', file)
    try {
      const res = await fetch('http://localhost:5000/api/admin/logo', {
        method: 'POST',
        headers: { Authorization: `Bearer ${user.accessToken}` },
        body: form
      })
      const data = await res.json()
      if (data.url) {
        setLogoUrl(`http://localhost:5000${data.url}`)
        setMsg('Logo yuklandi')
      } else setMsg('Yuklashda xato')
    } catch {
      setMsg('Yuklashda xato')
    }
  }

  return (
    <div className="container mx-auto p-6">
      <h2 className="text-2xl font-bold text-billi-primary mb-4">Sozlamalar</h2>
      <div className="bg-white rounded shadow p-6 flex items-center gap-6">
        <div className="h-16">
          {logoUrl ? <img src={logoUrl} alt="logo" className="h-16 w-auto" /> : null}
        </div>
        <div>
          <input type="file" accept="image/png" onChange={upload} className="border p-2 rounded" />
          {msg && <div className="text-sm mt-2">{msg}</div>}
        </div>
      </div>
    </div>
  )
}

