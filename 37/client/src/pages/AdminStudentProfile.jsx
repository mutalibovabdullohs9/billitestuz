import { useEffect, useState, useContext } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { AuthContext } from '../context/AuthContext'

export default function AdminStudentProfile() {
  const { id } = useParams()
  const { user } = useContext(AuthContext)
  const navigate = useNavigate()
  const [student, setStudent] = useState(null)
  const [assignments, setAssignments] = useState([])
  const [tests, setTests] = useState([])
  const [selectedTestIds, setSelectedTestIds] = useState([])
  const headers = { Authorization: `Bearer ${user.accessToken}` }

  useEffect(() => {
    const load = async () => {
      const res = await axios.get(`http://localhost:5000/api/admin/students/${id}`, { headers })
      setStudent(res.data)
      const asg = await axios.get(`http://localhost:5000/api/admin/students/${id}/assignments`, { headers })
      setAssignments(asg.data)
      const tRes = await axios.get('http://localhost:5000/api/tests', { headers })
      setTests(tRes.data)
    }
    load()
  }, [id])

  if (!student) return <div className="container mx-auto p-6">Yuklanmoqda...</div>

  return (
    <div className="container mx-auto p-6">
      <h2 className="text-2xl font-bold text-billi-primary mb-4">O‘quvchi profili</h2>
      <div className="bg-white rounded shadow p-6 border-l-4 border-billi-accent">
        <div className="grid md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm">Ism</label>
            <input className="w-full border p-2 rounded" value={student.firstName || ''} onChange={e => setStudent({ ...student, firstName: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm">Familiya</label>
            <input className="w-full border p-2 rounded" value={student.lastName || ''} onChange={e => setStudent({ ...student, lastName: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm">Sinf</label>
            <input className="w-full border p-2 rounded" value={student.className || ''} onChange={e => setStudent({ ...student, className: e.target.value })} />
          </div>
        </div>
        <div className="mb-4">
          <button
            className="px-4 py-2 rounded bg-billi-primary text-white"
            onClick={async () => {
              const updated = await axios.put(`http://localhost:5000/api/admin/students/${student.id}`, {
                firstName: student.firstName,
                lastName: student.lastName,
                className: student.className
              }, { headers })
              setStudent(updated.data)
            }}
          >
            Saqlash
          </button>
        </div>
        <div className="mb-4 bg-billi-sky p-4 rounded">
          <div className="font-semibold mb-2">Login va Parol</div>
          <div className="text-sm mb-2">Login faqat admin uchun ko‘rinadi. Parolni ko‘rish uchun tugmani bosing.</div>
          <div className="flex items-center gap-4">
            <div>Login: {student.username}</div>
            <button
              className="px-3 py-1 rounded bg-billi-primary text-white"
              onClick={async () => {
                const res = await axios.post(`http://localhost:5000/api/admin/students/${student.id}/credentials`, {}, { headers })
                alert(`Login: ${res.data.username}\nParol: ${res.data.passwordPlain}`)
              }}
            >
              Login/parolni ko‘rsatish
            </button>
          </div>
        </div>
        <div className="mt-6">
          <h3 className="font-semibold mb-2">O‘quvchiga biriktirilgan testlar</h3>
          <div className="grid gap-2">
            {assignments.map(a => (
              <div key={a.id} className="border rounded p-3 flex justify-between items-center">
                <div>{a.Test?.subject} • Savollar: {a.Test?.totalQuestions} • Vaqt: {a.Test?.timeLimit} daq.</div>
                <button
                  className="px-3 py-1 rounded bg-red-600 text-white"
                  onClick={async () => {
                    if (!confirm('Ha, o‘chirishni tasdiqlayman.')) return
                    await axios.delete(`http://localhost:5000/api/admin/assignments/${a.id}`, { headers })
                    const asg = await axios.get(`http://localhost:5000/api/admin/students/${id}/assignments`, { headers })
                    setAssignments(asg.data)
                  }}
                >
                  O‘chirish
                </button>
              </div>
            ))}
          </div>
          <div className="mt-4 bg-billi-sky p-4 rounded">
            <label className="block text-sm font-semibold mb-2">Yangi test biriktirish</label>
            <select
              multiple
              className="w-full border p-2 rounded h-40"
              value={selectedTestIds}
              onChange={e => {
                const ids = Array.from(e.target.selectedOptions).map(o => Number(o.value))
                setSelectedTestIds(ids)
              }}
            >
              {tests.map(t => (
                <option key={t.id} value={t.id}>{t.subject} ({t.totalQuestions} savol)</option>
              ))}
            </select>
            <button
              className="mt-3 px-4 py-2 rounded bg-billi-primary text-white"
              onClick={async () => {
                for (const tid of selectedTestIds) {
                  await axios.post('http://localhost:5000/api/tests/assign', { testId: tid, userId: Number(id) }, { headers })
                }
                setSelectedTestIds([])
                const asg = await axios.get(`http://localhost:5000/api/admin/students/${id}/assignments`, { headers })
                setAssignments(asg.data)
              }}
            >
              Biriktirish
            </button>
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          <button
            className="px-3 py-2 rounded bg-red-600 text-white"
            onClick={async () => {
              if (!confirm('Ha, o‘chirishni tasdiqlayman.')) return
              await axios.delete(`http://localhost:5000/api/admin/students/${student.id}`, { headers })
              navigate('/admin/students')
            }}
          >
            O‘chirish
          </button>
          <button
            className="px-3 py-2 rounded bg-billi-primary text-white"
            onClick={() => navigate('/admin/students')}
          >
            Ortga
          </button>
        </div>
      </div>
    </div>
  )
}
