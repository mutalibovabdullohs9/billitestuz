import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const StudentDashboard = () => {
  const [tests, setTests] = useState([]);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTests = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/tests/student/available', {
          headers: { Authorization: `Bearer ${user.accessToken}` }
        });
        setTests(res.data);
      } catch (error) {
        console.error(error);
      }
    };
    fetchTests();
  }, [user.accessToken]);

  const handleStartTest = (testId) => {
    navigate(`/student/test/${testId}`);
  };

  return (
    <div className="container mx-auto p-4">
      <h2 className="text-2xl font-bold mb-6 text-billi-primary">Mavjud testlar</h2>
      
      {tests.length === 0 ? (
        <p>No tests available for you at the moment.</p>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tests.map(test => (
            <div key={test.id} className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition">
              <h3 className="text-xl font-bold mb-2">{test.subject}</h3>
              <div className="text-gray-600 space-y-1 mb-4">
                <p>Questions: {test.totalQuestions}</p>
                <p>Time Limit: {test.timeLimit} mins</p>
                
              </div>
              
              {test.isAvailable ? (
                <button 
                  onClick={() => handleStartTest(test.id)}
                  className="w-full bg-billi-primary text-white py-2 rounded hover:brightness-110 font-semibold"
                >
                  Testni boshlash
                </button>
              ) : (
                <button 
                  disabled
                  className="w-full bg-gray-300 text-gray-500 py-2 rounded cursor-not-allowed"
                >
                  Mavjud emas
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
