import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const AdminTests = () => {
  const [tests, setTests] = useState([]);
  const { user } = useContext(AuthContext);
  const [newTest, setNewTest] = useState({ subject: '', totalQuestions: 10, timeLimit: 30, attemptLimit: 1 });

  const fetchTests = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/tests', {
        headers: { Authorization: `Bearer ${user.accessToken}` }
      });
      setTests(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchTests();
  }, []);

  const handleCreateTest = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/tests', newTest, {
        headers: { Authorization: `Bearer ${user.accessToken}` }
      });
      setNewTest({ subject: '', totalQuestions: 10, timeLimit: 30, attemptLimit: 1 });
      fetchTests();
    } catch (error) {
      alert(error.response?.data?.message || 'Error creating test');
    }
  };

  const handleDelete = async (id) => {
      if(!confirm('Ha, o‘chirishni tasdiqlayman.')) return;
      try {
          await axios.delete(`http://localhost:5000/api/tests/${id}`, {
            headers: { Authorization: `Bearer ${user.accessToken}` }
          });
          fetchTests();
      } catch (error) {
          alert(error.response?.data?.message || 'Testni o‘chirishda xato');
      }
  }

  return (
    <div className="container mx-auto p-4">
      <h2 className="text-2xl font-bold mb-4 text-billi-primary">Testlar boshqaruvi</h2>
      
      <div className="bg-white p-4 rounded shadow mb-6">
        <h3 className="font-bold mb-2">Yangi test yaratish</h3>
        <form onSubmit={handleCreateTest} className="flex gap-4 items-end flex-wrap">
          <div>
            <label className="block text-sm">Fan</label>
            <input 
              type="text" 
              className="border p-2 rounded" 
              value={newTest.subject} 
              onChange={e => setNewTest({...newTest, subject: e.target.value})} 
              required
            />
          </div>
          <div>
            <label className="block text-sm">Savollar soni</label>
            <input 
              type="number" 
              className="border p-2 rounded w-24" 
              value={newTest.totalQuestions} 
              onChange={e => setNewTest({...newTest, totalQuestions: parseInt(e.target.value)})} 
            />
          </div>
          <div>
            <label className="block text-sm">Vaqt (daq.)</label>
            <input 
              type="number" 
              className="border p-2 rounded w-24" 
              value={newTest.timeLimit} 
              onChange={e => setNewTest({...newTest, timeLimit: parseInt(e.target.value)})} 
            />
          </div>
          <div>
            <label className="block text-sm">Urinishlar</label>
            <input 
              type="number" 
              className="border p-2 rounded w-24" 
              value={newTest.attemptLimit} 
              onChange={e => setNewTest({...newTest, attemptLimit: parseInt(e.target.value)})} 
            />
          </div>
          <button className="bg-billi-accent text-billi-dark p-2 rounded hover:brightness-95">Yaratish</button>
        </form>
      </div>

      <div className="grid gap-4">
        {tests.map(test => (
          <div key={test.id} className="bg-white p-4 rounded shadow flex justify-between items-center">
            <div>
              <h4 className="font-bold text-lg">{test.subject}</h4>
              <p className="text-sm text-gray-600">
                Savollar: {test.totalQuestions} | Vaqt: {test.timeLimit} daq. | Urinishlar: {test.attemptLimit}
              </p>
            </div>
            <div className="flex gap-2">
               <Link 
                 to={`/admin/test/${test.id}`}
                 className="bg-billi-primary text-white px-3 py-1 rounded hover:brightness-110"
               >
                 Savollarni boshqarish
               </Link>
               <button 
                 onClick={() => handleDelete(test.id)}
                 className="bg-red-600 text-white px-3 py-1 rounded hover:brightness-110"
               >
                 O‘chirish
               </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}; 

export default AdminTests;
