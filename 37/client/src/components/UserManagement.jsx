import { useState, useEffect, useContext } from 'react'
import axios from 'axios'
import { AuthContext } from '../context/AuthContext'

export default function UserManagement({ role, title }) {
  const { user } = useContext(AuthContext)
  const [users, setUsers] = useState([])
  const [form, setForm] = useState({ firstName: '', lastName: '', username: '', password: '', className: '' })
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(false)
  
  // For assigning tests
  const [tests, setTests] = useState([])
  const [assignModal, setAssignModal] = useState(null) // userId to assign to
  const [selectedTestId, setSelectedTestId] = useState('')

  const headers = { Authorization: `Bearer ${user.accessToken}` }

  const fetchUsers = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/admin/users/${role}`, { headers })
      setUsers(res.data)
    } catch (error) {
      console.error(error)
    }
  }

  const fetchClasses = async () => {
    if (role !== 'student') return
    try {
      const res = await axios.get('http://localhost:5000/api/admin/classes', { headers })
      setClasses(res.data)
    } catch (error) {
      console.error(error)
    }
  }

  const fetchTests = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/tests', { headers })
      setTests(res.data)
    } catch (error) {
      console.error(error)
    }
  }

  useEffect(() => {
    fetchUsers()
    fetchClasses()
    fetchTests()
  }, [role])

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await axios.post('http://localhost:5000/api/admin/users', { ...form, role }, { headers })
      setForm({ firstName: '', lastName: '', username: '', password: '', className: '' })
      fetchUsers()
      alert('Foydalanuvchi muvaffaqiyatli yaratildi')
    } catch (error) {
      alert(error.response?.data?.message || 'Xatolik yuz berdi')
    } finally {
      setLoading(false)
    }
  }

  const deleteUser = async (id) => {
    if (!confirm('Haqiqatan ham o‘chirmoqchimisiz?')) return
    try {
      await axios.delete(`http://localhost:5000/api/admin/users/${id}`, { headers })
      fetchUsers()
    } catch (error) {
      alert('O‘chirishda xatolik')
    }
  }

  const promoteToAdmin = async (id) => {
    if (!confirm('Bu o‘qituvchini Admin qilmoqchimisiz?')) return
    try {
      await axios.put(`http://localhost:5000/api/admin/users/${id}/role`, { role: 'admin' }, { headers })
      fetchUsers()
      alert('Muvaffaqiyatli o‘zgartirildi')
    } catch (error) {
      alert('Xatolik yuz berdi')
    }
  }

  const assignTest = async () => {
    if (!selectedTestId) return alert('Testni tanlang')
    try {
      await axios.post('http://localhost:5000/api/tests/assign', {
        testId: selectedTestId,
        userId: assignModal
      }, { headers })
      alert('Test muvaffaqiyatli biriktirildi')
      setAssignModal(null)
      setSelectedTestId('')
    } catch (error) {
      alert(error.response?.data?.message || 'Biriktirishda xatolik')
    }
  }

  return (
    <div className="container mx-auto p-6">
      <h2 className="text-2xl font-bold text-billi-primary mb-6">{title}</h2>

      {/* Creation Form */}
      <div className="bg-white rounded shadow p-6 border-l-4 border-billi-accent mb-8">
        <h3 className="text-lg font-semibold mb-4">Yangi {title.toLowerCase()} qo‘shish</h3>
        <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <input
            className="border p-2 rounded"
            placeholder="Ism"
            value={form.firstName}
            onChange={e => setForm({ ...form, firstName: e.target.value })}
            required
          />
          <input
            className="border p-2 rounded"
            placeholder="Familiya"
            value={form.lastName}
            onChange={e => setForm({ ...form, lastName: e.target.value })}
            required
          />
          <input
            className="border p-2 rounded"
            placeholder="Login"
            value={form.username}
            onChange={e => setForm({ ...form, username: e.target.value })}
            required
          />
          <input
            className="border p-2 rounded"
            type="password"
            placeholder="Parol"
            value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })}
            required
          />
          {role === 'student' && (
            <select
              className="border p-2 rounded"
              value={form.className}
              onChange={e => setForm({ ...form, className: e.target.value })}
            >
              <option value="">Sinf (ixtiyoriy)</option>
              {classes.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select>
          )}
          <button
            disabled={loading}
            className="bg-billi-accent text-billi-dark font-bold rounded px-4 py-2 hover:brightness-95 transition md:col-span-5 lg:col-span-1"
          >
            {loading ? 'Saqlanmoqda...' : 'Saqlash'}
          </button>
        </form>
      </div>

      {/* User List */}
      <div className="bg-white rounded shadow overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-100 border-b">
            <tr>
              <th className="p-4">F.I.O</th>
              <th className="p-4">Login</th>
              {role === 'student' && <th className="p-4">Sinf</th>}
              <th className="p-4 text-right">Amallar</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan="4" className="p-4 text-center text-gray-500">Ma'lumot yo‘q</td>
              </tr>
            ) : (
              users.map(u => (
                <tr key={u.id} className="border-b hover:bg-gray-50">
                  <td className="p-4 font-medium">{u.firstName} {u.lastName}</td>
                  <td className="p-4 text-gray-600">{u.username}</td>
                  {role === 'student' && <td className="p-4">{u.className || '-'}</td>}
                  <td className="p-4 text-right flex justify-end gap-2">
                    <button
                      onClick={() => setAssignModal(u.id)}
                      className="text-sm bg-blue-100 text-blue-700 px-3 py-1 rounded hover:bg-blue-200"
                    >
                      Test biriktirish
                    </button>
                    {role === 'teacher' && (
                      <button
                        onClick={() => promoteToAdmin(u.id)}
                        className="text-sm bg-yellow-100 text-yellow-700 px-3 py-1 rounded hover:bg-yellow-200"
                      >
                        Admin qilish
                      </button>
                    )}
                    <button
                      onClick={() => deleteUser(u.id)}
                      className="text-sm bg-red-100 text-red-700 px-3 py-1 rounded hover:bg-red-200"
                    >
                      O‘chirish
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Assign Test Modal */}
      {assignModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded shadow-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-bold mb-4">Test biriktirish</h3>
            <select
              className="w-full border p-2 rounded mb-4"
              value={selectedTestId}
              onChange={e => setSelectedTestId(e.target.value)}
            >
              <option value="">Testni tanlang</option>
              {tests.map(t => (
                <option key={t.id} value={t.id}>{t.subject} ({t.totalQuestions} savol)</option>
              ))}
            </select>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setAssignModal(null)}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded"
              >
                Bekor qilish
              </button>
              <button
                onClick={assignTest}
                className="px-4 py-2 bg-billi-primary text-white rounded hover:bg-blue-700"
              >
                Biriktirish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
