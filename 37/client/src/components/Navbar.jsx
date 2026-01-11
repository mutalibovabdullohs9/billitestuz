import { useContext, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  

  useEffect(() => {}, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="bg-billi-primary text-white p-4 shadow-md">
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/" className="flex items-center gap-3">
          <span className="text-white text-2xl md:text-3xl font-extrabold uppercase">
            BILLI SCHOOL
          </span>
        </Link>
        <div className="flex items-center gap-4">
          <span>Xush kelibsiz, {user.username} ({user.role})</span>
          {user.role === 'admin' && (
            <>
              <Link to="/admin/tests" className="hover:text-blue-200">Testlar</Link>
              <Link to="/admin/students" className="hover:text-blue-200">O‘quvchilar</Link>
              <Link to="/admin/teachers" className="hover:text-blue-200">O‘qituvchilar</Link>
              <Link to="/admin/classes" className="hover:text-blue-200">Sinflar</Link>
              <Link to="/admin/parents" className="hover:text-blue-200">Ota-onalar</Link>
              <Link to="/admin/results" className="hover:text-blue-200">Natijalar</Link>
              <Link to="/admin/settings" className="hover:text-blue-200">Sozlamalar</Link>
            </>
          )}
          {user.role === 'student' && (
             <>
               <Link to="/student/dashboard" className="hover:text-blue-200">Testlar</Link>
               <Link to="/student/history" className="hover:text-blue-200">Tarix</Link>
               <Link to="/student/profile" className="hover:text-blue-200">Profil</Link>
             </>
          )}
          <button 
            onClick={handleLogout}
            className="bg-white text-billi-primary px-3 py-1 rounded hover:bg-billi-sky"
          >
            Chiqish
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
