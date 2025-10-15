import React, { createContext, useState, useEffect } from 'react';
import axios from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  // Load current user if token exists
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axios.get('/auth/me');
        setUser(res.data.data.user);
        
        // Dispatch event to notify CartContext that user is authenticated
        window.dispatchEvent(new CustomEvent('userLogin', { detail: { user: res.data.data.user } }));
      } catch (err) {
        console.error('User fetch failed:', err);
        setUser(null);
        
        // Dispatch event to notify CartContext that user is not authenticated
        window.dispatchEvent(new CustomEvent('userLogout'));
      }
    };

    const token = localStorage.getItem('token');
    if (token) {
      fetchUser();
    } else {
      setUser(null);
      // Dispatch event to notify CartContext that user is not authenticated
      window.dispatchEvent(new CustomEvent('userLogout'));
    }
  }, []);

  // Custom setUser function that also handles cart clearing
  const updateUser = (newUser) => {
    if (newUser === null && user !== null) {
      // User is logging out - dispatch logout event
      window.dispatchEvent(new CustomEvent('userLogout'));
    } else if (newUser !== null && user === null) {
      // User is logging in - dispatch login event
      window.dispatchEvent(new CustomEvent('userLogin', { detail: { user: newUser } }));
    }
    setUser(newUser);
  };

  return (
    <AuthContext.Provider value={{ user, setUser: updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};
