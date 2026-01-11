import { useEffect, useState, useContext } from 'react'
import { AuthContext } from '../context/AuthContext'

export default function StudentProfile() {
  const { user } = useContext(AuthContext)
  const [avatarUrl, setAvatarUrl] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/profile/avatar', {
          headers: { Authorization: `Bearer ${user.accessToken}` }
        })
        const data = await res.json()
        setAvatarUrl(data.url ? `http://localhost:5000${data.url}` : null)
      } catch {}
    }
    load()
  }, [user.accessToken])

  const upload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const form = new FormData()
    form.append('avatar', file)
    try {
      const res = await fetch('http://localhost:5000/api/profile/avatar', {
        method: 'POST',
        headers: { Authorization: `Bearer ${user.accessToken}` },
        body: form
      })
      const data = await res.json()
      if (data.url) setAvatarUrl(`http://localhost:5000${data.url}`)
      else setError('Yuklashda xato')
    } catch {
      setError('Yuklashda xato')
    }
  }

  return (
    <div className="container mx-auto p-6">
      <h2 className="text-2xl font-bold text-billi-primary mb-4">Profil</h2>
      <div className="bg-white rounded shadow p-6 flex items-center gap-6">
        <div className="w-32 h-32 rounded-full overflow-hidden bg-billi-sky">
          {avatarUrl ? <img src={avatarUrl} alt="avatar" className="w-full h-full object-cover" /> : null}
        </div>
        <div>
          <div className="text-gray-700 mb-2">{user.username}</div>
          <input type="file" accept="image/png,image/jpeg" onChange={upload} className="border p-2 rounded" />
          {error && <div className="text-red-600 text-sm mt-2">{error}</div>}
        </div>
      </div>
    </div>
  )
}

