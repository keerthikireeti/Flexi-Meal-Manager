import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Utensils, LogOut, User } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="container nav-container">
        <Link to="/" className="logo">
          <Utensils size={28} />
          <span>FlexiMeal</span>
        </Link>
        <div className="nav-links">
          {user ? (
            <>
              <div className="flex items-center gap-2 text-gray">
                <User size={18} />
                <span>Hi, {user.name}</span>
              </div>
              <button onClick={handleLogout} className="btn btn-outline">
                <LogOut size={18} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">Login</Link>
              <Link to="/register" className="btn btn-primary">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
