import { useEffect, useState, useContext } from 'react'
import axios from 'axios'
import { AuthContext } from '../context/AuthContext'

export default function AdminResults() {
  const { user } = useContext(AuthContext)
  const [attempts, setAttempts] = useState([])
  const [classes, setClasses] = useState([])
  const [selectedClass, setSelectedClass] = useState('')
  const [leaders, setLeaders] = useState([])
  const [classRatings, setClassRatings] = useState([])
  const [stats, setStats] = useState({ totalAnswers: 0, totalCorrect: 0, totalWrong: 0, difficulty: { easy: { total: 0, correct: 0 }, medium: { total: 0, correct: 0 }, hard: { total: 0, correct: 0 } } })

  const headers = { Authorization: `Bearer ${user.accessToken}` }

  const loadBase = async () => {
    const resA = await axios.get('http://localhost:5000/api/attempts/all', { headers })
    setAttempts(resA.data)
    const resC = await axios.get('http://localhost:5000/api/admin/classes', { headers })
    setClasses(resC.data)
    const resCR = await axios.get('http://localhost:5000/api/admin/class-ratings', { headers })
    setClassRatings(resCR.data)
    const resStats = await axios.get('http://localhost:5000/api/attempts/stats', { headers })
    setStats(resStats.data)
  }

  const loadLeaders = async () => {
    const res = await axios.get('http://localhost:5000/api/admin/leaderboard', {
      headers,
      params: selectedClass ? { className: selectedClass } : {}
    })
    setLeaders(res.data)
  }

  useEffect(() => { loadBase() }, [])
  useEffect(() => { loadLeaders() }, [selectedClass])

  return (
    <div className="container mx-auto p-6">
      <h2 className="text-2xl font-bold text-billi-primary mb-4">Natijalar</h2>

      <div className="bg-white rounded shadow p-4 mb-6">
        <h3 className="font-semibold mb-3">Sinf reytingi</h3>
        <div className="grid md:grid-cols-2 gap-2">
          {classRatings.map((c, i) => (
            <div key={c.className + i} className="bg-billi-sky p-3 rounded flex justify-between items-center">
              <div className="font-semibold">{c.className}</div>
              <div className="text-sm">O‘rtacha: <span className="font-bold">{c.averageScore}</span></div>
              <div className="text-sm">Jami: <span className="font-bold">{c.totalScore}</span></div>
              <div className="text-xs">Urinishlar: {c.attemptsCount}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded shadow p-4 mb-6">
        <div className="flex items-center gap-4">
          <label className="text-sm">Sinf:</label>
          <select className="border p-2 rounded" value={selectedClass} onChange={e => setSelectedClass(e.target.value)}>
            <option value="">Barchasi</option>
            {classes.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
          </select>
        </div>
        <div className="mt-4">
          <h3 className="font-semibold mb-2">Liderlar (umumiy ball bo‘yicha)</h3>
          <div className="grid gap-2">
            {leaders.map((l, i) => (
              <div key={l.studentId} className="bg-billi-sky p-3 rounded flex justify-between">
                <div>{i+1}. {l.firstName} {l.lastName} ({l.username})</div>
                <div className="flex gap-4">
                  <div className="font-bold">{l.totalScore} ball</div>
                  <div>O‘rtacha: {l.averageScore}</div>
                  <div>Urinishlar: {l.attemptsCount}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      

      <div className="bg-white rounded shadow p-4">
        <h3 className="font-semibold mb-3">Natijalar tarixi</h3>
        <div className="flex justify-end mb-3">
          <button
            onClick={() => {
              const header = ['Ism Familiya','Sinf','Fan','Nechta to‘g‘ri'];
              const rows = attempts.map(a => {
                const fullName = [a.User?.firstName, a.User?.lastName].filter(Boolean).join(' ') || (a.User?.username || '');
                return [
                  fullName,
                  a.User?.className || '',
                  a.Test?.subject || '',
                  a.score ?? 0
                ];
              });
              const csv = [header, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
              const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
              const url = URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = url;
              link.download = 'natijalar_ismlar_sinf_fan_togri.csv';
              link.click();
              URL.revokeObjectURL(url);
            }}
            className="bg-billi-accent text-billi-dark px-3 py-1 rounded"
          >
            Excel (CSV) yuklab olish
          </button>
        </div>
        <div className="grid gap-2">
          {attempts.map(a => (
            <div key={a.id} className="border rounded p-3 flex justify-between">
              <div>{a.User?.username} • {a.User?.className} • {a.Test?.subject}</div>
              <div>Ball: {a.score}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
