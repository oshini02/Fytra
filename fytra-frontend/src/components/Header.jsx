import React, { useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import '../assets/styles/header.css';
import { useCart } from '../context/CartContext';
import { Badge } from 'antd';
import { ShoppingCartOutlined, UserOutlined, LogoutOutlined } from '@ant-design/icons';

const Header = () => {
  const { user, setUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation(); // <- Get current route
  const { cartItems, clearCartImmediately } = useCart();

  const handleLogout = () => {
    // Clear cart immediately before logout
    clearCartImmediately();
    
    localStorage.removeItem('token');
    setUser(null);
    
    // Dispatch custom event to notify CartContext to clear cart
    window.dispatchEvent(new CustomEvent('userLogout'));
    
    navigate('/');
  };

  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <header className="header">
      <h2>FYTRA</h2>
      {user && (
        <nav>
          <Link to="/dashboard" className={isActive('/dashboard')}>Dashboard</Link>
          <Link to="/bmi" className={isActive('/bmi')}>BMI</Link>
          <Link to="/workout" className={isActive('/workout')}>Workout</Link>
          <Link to="/appointment" className={isActive('/appointment')}>Appointments</Link>
          <Link to="/product" className={isActive('/product')}>Products</Link>
          <Link to="/app/personalized-plan">Meal Planning</Link>
          <Link to="/user-profile" title='Profile'>
          
            <UserOutlined style={{ fontSize: '24px', margin: '0 10px', cursor: 'pointer' }} />
          </Link>

          <Link to="/cart">
            <Badge count={cartItems.length} offset={[0, 0]}>
              <ShoppingCartOutlined style={{ fontSize: '24px' }} />
            </Badge>
          </Link>
          <button onClick={handleLogout} className="logout-btn" title="Logout">
            <LogoutOutlined style={{ fontSize: '24px', margin: '0 10px', cursor: 'pointer' }} />
          </button>
        </nav>
      )}
    </header>
  );
};

export default Header;
