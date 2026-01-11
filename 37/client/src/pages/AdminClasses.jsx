import { useState, useEffect, useContext } from 'react'
import axios from 'axios'
import { AuthContext } from '../context/AuthContext'

export default function AdminClasses() {
  const { user } = useContext(AuthContext)
  const [classes, setClasses] = useState([])
  const [name, setName] = useState('')

  const fetchClasses = async () => {
    const res = await axios.get('http://localhost:5000/api/admin/classes', {
      headers: { Authorization: `Bearer ${user.accessToken}` }
    })
    setClasses(res.data)
  }

  useEffect(() => { fetchClasses() }, [])

  const submit = async (e) => {
    e.preventDefault()
    await axios.post('http://localhost:5000/api/admin/classes', { name }, {
      headers: { Authorization: `Bearer ${user.accessToken}` }
    })
    setName('')
    fetchClasses()
  }

  return (
    <div className="container mx-auto p-6">
      <h2 className="text-2xl font-bold text-billi-primary mb-4">Sinflar</h2>
      <div className="bg-white rounded shadow p-4 border-l-4 border-billi-accent mb-6">
        <form onSubmit={submit} className="flex gap-4">
          <input className="border p-2 rounded" placeholder="Sinf nomi (masalan, 1-A)" value={name} onChange={e => setName(e.target.value)} />
          <button className="bg-billi-accent text-billi-dark rounded px-4 py-2">Yaratish</button>
        </form>
      </div>
      <div className="grid gap-3">
        {classes.map(c => (
          <div key={c.id} className="bg-white rounded shadow p-4 flex justify-between items-center">
            <div>{c.name}</div>
            <button
              className="px-3 py-1 rounded bg-red-600 text-white"
              onClick={async () => {
                if (!confirm('Ha, o‘chirishni tasdiqlayman.')) return
                await axios.delete(`http://localhost:5000/api/admin/classes/${c.id}`, {
                  headers: { Authorization: `Bearer ${user.accessToken}` }
                })
                fetchClasses()
              }}
            >
              O‘chirish
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
