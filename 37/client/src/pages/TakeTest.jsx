import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const TakeTest = () => {
  const { testId } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [attemptId, setAttemptId] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [answers, setAnswers] = useState({}); // { questionId: selectedOption }
  const [timeLeft, setTimeLeft] = useState(0); // in seconds
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const startTest = async () => {
      try {
        const res = await axios.post('http://localhost:5000/api/attempts/start', { testId }, {
          headers: { Authorization: `Bearer ${user.accessToken}` }
        });
        
        setAttemptId(res.data.attemptId);
        setQuestions(res.data.questions);
        setTimeLeft(res.data.timeLimit * 60);
        setLoading(false);
      } catch (error) {
        alert(error.response?.data?.message || 'Failed to start test');
        navigate('/student/dashboard');
      }
    };
    startTest();
  }, [testId, user.accessToken, navigate]);

  // Timer
  useEffect(() => {
    if (loading || isSubmitted || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [loading, isSubmitted, timeLeft]);

  const handleAnswerSelect = (option) => {
    const currentQ = questions[currentQIndex];
    setAnswers({
      ...answers,
      [currentQ.id]: option
    });
  };

  const handleSubmit = async () => {
    if (isSubmitted) return;
    setIsSubmitted(true);

    // Prepare answers array
    const answersArray = Object.keys(answers).map(qId => ({
      questionId: parseInt(qId),
      selectedAnswer: answers[qId]
    }));

    try {
      const res = await axios.post('http://localhost:5000/api/attempts/submit', {
        attemptId,
        answers: answersArray
      }, {
        headers: { Authorization: `Bearer ${user.accessToken}` }
      });
      setResult(res.data);
    } catch (error) {
      console.error(error);
      alert('Error submitting test');
    }
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  if (loading) return <div className="p-8 text-center">Loading Test...</div>;

  if (questions.length === 0) {
    return (
      <div className="container mx-auto p-4 text-center">
        <h2 className="text-2xl font-bold text-red-600 mb-4">Xatolik</h2>
        <p className="mb-4">Ushbu testda savollar mavjud emas.</p>
        <button 
          onClick={() => navigate('/student/dashboard')}
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
        >
          Ortga qaytish
        </button>
      </div>
    );
  }

  if (result) {
    return (
      <div className="container mx-auto p-4 max-w-2xl">
        <div className="bg-white p-8 rounded shadow text-center">
          <h2 className="text-3xl font-bold text-blue-600 mb-4">Test Completed</h2>
          <div className="text-xl mb-6">
            <p>Ball: <span className="font-bold">{result.score}</span> / {result.totalQuestions}</p>
            <p>To‘g‘ri javoblar: {result.correctCount}</p>
            <p>Xato javoblar: {result.wrongCount}</p>
          </div>
          <button 
            onClick={() => navigate('/student/dashboard')}
            className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const currentQ = questions[currentQIndex];

  return (
    <div className="container mx-auto p-4 max-w-4xl">
      <div className="flex justify-between items-center mb-6 bg-white p-4 rounded shadow">
        <h2 className="text-xl font-bold">Question {currentQIndex + 1} / {questions.length}</h2>
        <div className={`text-xl font-mono font-bold ${timeLeft < 60 ? 'text-red-600' : 'text-blue-600'}`}>
          Time Left: {formatTime(timeLeft)}
        </div>
      </div>

      <div className="bg-white p-8 rounded shadow mb-6">
        <p className="text-lg mb-6">{currentQ.text}</p>
        
        <div className="space-y-3">
          {currentQ.options.map((option, idx) => (
            <label 
              key={idx} 
              className={`block p-4 border rounded cursor-pointer transition ${
                answers[currentQ.id] === option 
                  ? 'bg-blue-100 border-blue-500' 
                  : 'hover:bg-gray-50 border-gray-200'
              }`}
            >
              <input 
                type="radio" 
                name={`q-${currentQ.id}`} 
                value={option}
                checked={answers[currentQ.id] === option}
                onChange={() => handleAnswerSelect(option)}
                className="mr-3"
              />
              {option}
            </label>
          ))}
        </div>
      </div>

      <div className="flex justify-between">
        <button 
          onClick={() => setCurrentQIndex(prev => Math.max(0, prev - 1))}
          disabled={currentQIndex === 0}
          className="bg-gray-500 text-white px-6 py-2 rounded hover:bg-gray-600 disabled:opacity-50"
        >
          Previous
        </button>

        {currentQIndex < questions.length - 1 ? (
          <button 
            onClick={() => setCurrentQIndex(prev => Math.min(questions.length - 1, prev + 1))}
            className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
          >
            Next
          </button>
        ) : (
          <button 
            onClick={() => { if(confirm('Submit Test?')) handleSubmit() }}
            className="bg-green-600 text-white px-8 py-2 rounded hover:bg-green-700 font-bold"
          >
            Submit Test
          </button>
        )}
      </div>
    </div>
  );
};

export default TakeTest;
