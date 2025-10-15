import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import '../assets/styles/adminDashboard.css'; // Separate stylesheet
import { AuthContext } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { setUser } = useContext(AuthContext);
  const { clearCartImmediately } = useCart();

  const handleLogout = () => {
    // Clear cart immediately before logout
    clearCartImmediately();
    
    localStorage.removeItem('token');
    setUser(null);
    
    // Dispatch custom event to notify CartContext to clear cart
    window.dispatchEvent(new CustomEvent('userLogout'));
    
    navigate('/');
  };

  return (
    <div className="admin-dashboard">
      <div className="admin-logout">
        <button onClick={handleLogout} title="Logout">
          <img src="/images/logout.svg" alt="Logout" />
        </button>
      </div>

      <div className="admin-content">
        <h1>Admin Dashboard</h1>
        <p>Welcome Admin! You can manage users here.</p>
      </div>
      <div>
        <button className="admin-button" onClick={() => navigate('/admin-workout')}>
          Add WorkoutPlans
        </button>
      </div>

      <div>
        <button className="admin-button" onClick={() => navigate('/admin-appointments')}>
          Appoinment List
        </button>
      </div>

      <div>
        <button className="admin-button" onClick={() => navigate('/add-product')}>
          Add Product
        </button>
      </div>
    </div>
  );
};

export default AdminDashboard;
