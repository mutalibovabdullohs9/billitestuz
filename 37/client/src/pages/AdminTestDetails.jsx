import { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const AdminTestDetails = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const [test, setTest] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const [newQuestion, setNewQuestion] = useState({
    text: '',
    options: ['', '', '', ''],
    correctAnswer: '',
    difficulty: 'medium',
    points: 1
  });
  const headers = { Authorization: `Bearer ${user.accessToken}` };

  const fetchTest = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/tests/${id}`, {
        headers
      });
      setTest(res.data);
      setQuestions(res.data.Questions || []);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchStudents = async () => {
    const res = await axios.get('http://localhost:5000/api/admin/students', { headers });
    setStudents(res.data);
  };

  useEffect(() => {
    fetchTest();
    fetchStudents();
  }, [id]);

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    try {
      // Validate options
      const validOptions = newQuestion.options.filter(o => o.trim() !== '');
      if (validOptions.length < 2) return alert('Kamida 2 ta variant bo‘lishi kerak');
      if (!newQuestion.correctAnswer) return alert('To‘g‘ri javobni tanlang');

      await axios.post('http://localhost:5000/api/tests/question', {
        testId: id,
        ...newQuestion,
        options: validOptions
      }, {
        headers
      });
      
      setNewQuestion({
        text: '',
        options: ['', '', '', ''],
        correctAnswer: '',
        difficulty: 'medium'
      });
      fetchTest();
    } catch (error) {
        alert(error.response?.data?.message || 'Savol qo‘shishda xato');
    }
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...newQuestion.options];
    newOptions[index] = value;
    setNewQuestion({...newQuestion, options: newOptions});
  };

  const handleDeleteQuestion = async (qId) => {
      try {
          await axios.delete(`http://localhost:5000/api/tests/question/${qId}`, {
              headers
          });
          fetchTest();
      } catch (error) {
          console.error(error);
      }
  }

  const handleAssignToStudents = async () => {
    for (const uid of selectedUserIds) {
      await axios.post('http://localhost:5000/api/tests/assign', { testId: id, userId: uid }, { headers });
    }
    alert('Test o‘quvchilarga biriktirildi');
  };

  const handleSaveTest = async () => {
    try {
      await axios.put(`http://localhost:5000/api/tests/${id}`, {
        subject: test.subject,
        totalQuestions: test.totalQuestions,
        timeLimit: test.timeLimit,
        attemptLimit: test.attemptLimit
      }, { headers });
      alert('Test saqlandi');
      fetchTest();
    } catch (e) {
      alert('Saqlashda xato');
    }
  };

  if (!test) return <div className="container mx-auto p-4">Yuklanmoqda...</div>;

  return (
    <div className="container mx-auto p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-billi-primary">Testni tahrirlash: {test.subject}</h2>
        <button onClick={handleSaveTest} className="bg-billi-primary text-white px-4 py-2 rounded hover:brightness-110">Testni saqlash</button>
      </div>
      
      <div className="bg-white p-4 rounded shadow mb-6 grid md:grid-cols-4 gap-4">
        <div>
          <label className="block text-sm font-semibold">Fan</label>
          <input className="w-full border p-2 rounded" value={test.subject} onChange={e => setTest({ ...test, subject: e.target.value })} />
        </div>
        <div>
          <label className="block text-sm font-semibold">Savollar soni</label>
          <input type="number" className="w-full border p-2 rounded" value={test.totalQuestions} onChange={e => setTest({ ...test, totalQuestions: Number(e.target.value) })} />
        </div>
        <div>
          <label className="block text-sm font-semibold">Vaqt (daq.)</label>
          <input type="number" className="w-full border p-2 rounded" value={test.timeLimit} onChange={e => setTest({ ...test, timeLimit: Number(e.target.value) })} />
        </div>
        <div>
          <label className="block text-sm font-semibold">Urinishlar limiti</label>
          <input type="number" className="w-full border p-2 rounded" value={test.attemptLimit} onChange={e => setTest({ ...test, attemptLimit: Number(e.target.value) })} />
        </div>
      </div>
      
      {/* Add Question Form */}
      <div className="bg-white p-6 rounded shadow mb-6 border-l-4 border-blue-500">
        <h3 className="font-bold mb-4">Yangi savol qo‘shish</h3>
        <form onSubmit={handleAddQuestion}>
          <div className="mb-4">
            <label className="block text-sm font-semibold">Savol matni</label>
            <textarea 
              className="w-full border p-2 rounded" 
              value={newQuestion.text}
              onChange={e => setNewQuestion({...newQuestion, text: e.target.value})}
              required
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4 mb-4">
             {newQuestion.options.map((opt, idx) => (
                 <div key={idx}>
                     <label className="block text-xs">Variant {idx + 1}</label>
                     <input 
                       type="text"
                       className="w-full border p-2 rounded"
                       value={opt}
                       onChange={e => handleOptionChange(idx, e.target.value)}
                       placeholder={`Variant ${idx + 1}`}
                     />
                 </div>
             ))}
          </div>

          <div className="flex gap-4 mb-4">
             <div className="flex-1">
                 <label className="block text-sm font-semibold">To‘g‘ri javob</label>
                 <select 
                   className="w-full border p-2 rounded"
                   value={newQuestion.correctAnswer}
                   onChange={e => setNewQuestion({...newQuestion, correctAnswer: e.target.value})}
                   required
                 >
                     <option value="">To‘g‘ri javobni tanlang</option>
                     {newQuestion.options.map((opt, idx) => (
                         opt && <option key={idx} value={opt}>{opt}</option>
                     ))}
                 </select>
             </div>
             <div className="w-1/3">
                 <label className="block text-sm font-semibold">Qiyinlik</label>
                 <select 
                   className="w-full border p-2 rounded"
                   value={newQuestion.difficulty}
                   onChange={e => setNewQuestion({...newQuestion, difficulty: e.target.value})}
                 >
                     <option value="easy">Oson</option>
                     <option value="medium">O‘rta</option>
                     <option value="hard">Qiyin</option>
                 </select>
             </div>
             <div className="w-1/3">
                 <label className="block text-sm font-semibold">Ball</label>
                 <input 
                   type="number"
                   className="w-full border p-2 rounded"
                   value={newQuestion.points}
                   onChange={e => setNewQuestion({...newQuestion, points: Number(e.target.value)})}
                   min="1"
                 />
             </div>
          </div>

          <button className="bg-billi-primary text-white px-4 py-2 rounded hover:brightness-110">Savol qo‘shish</button>
        </form>
      </div>

      {/* Assign to students */}
      <div className="bg-white p-6 rounded shadow mb-6 border-l-4 border-billi-accent">
        <h3 className="font-bold mb-4">Testni o‘quvchilarga biriktirish</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-2">O‘quvchilar</label>
            <select multiple className="w-full border p-2 rounded h-40"
              value={selectedUserIds}
              onChange={e => {
                const opts = Array.from(e.target.selectedOptions).map(o => Number(o.value))
                setSelectedUserIds(opts)
              }}
            >
              {students.map(s => (
                <option key={s.id} value={s.id}>{s.firstName} {s.lastName} ({s.username}) • {s.className || s.Class?.name || '-'}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button onClick={handleAssignToStudents} className="bg-billi-primary text-white px-4 py-2 rounded">Biriktirish</button>
          </div>
        </div>
      </div>

      {/* Questions List */}
      <div className="space-y-4">
          <h3 className="font-bold text-xl">Savollar ({questions.length} ta)</h3>
          {questions.map((q, idx) => (
              <div key={q.id} className="bg-white p-4 rounded shadow border border-gray-200">
                  <div className="flex justify-between">
                      <h4 className="font-semibold text-lg">Q{idx+1}: {q.text}</h4>
                      <span className={`text-xs px-2 py-1 rounded ${
                          q.difficulty === 'hard' ? 'bg-red-100 text-red-800' : 
                          q.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' : 
                          'bg-green-100 text-green-800'
                      }`}>
                          {q.difficulty}
                      </span>
                  </div>
                  <ul className="ml-4 mt-2 list-disc text-gray-700">
                      {q.options.map((opt, i) => (
                          <li key={i} className={opt === q.correctAnswer ? 'text-green-600 font-bold' : ''}>
                              {opt} {opt === q.correctAnswer && '(To‘g‘ri)'}
                          </li>
                      ))}
                  </ul>
                  <button 
                    onClick={() => handleDeleteQuestion(q.id)}
                    className="mt-2 text-red-500 hover:text-red-700 text-sm"
                  >
                    Savolni o‘chirish
                  </button>
              </div>
          ))}
      </div>
    </div>
  );
};

export default AdminTestDetails;
