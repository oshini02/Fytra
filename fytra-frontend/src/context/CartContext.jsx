// src/context/CartContext.js
import React, { createContext, useContext, useEffect, useReducer } from 'react';
import axios from 'axios';

const CartContext = createContext();

const initialState = {
  items: [],
  loading: true,
};

const reducer = (state, action) => {
  switch (action.type) {
    case 'SET_CART':
      return { ...state, items: action.payload, loading: false };
    case 'CLEAR_CART':
      return { ...state, items: [], loading: false };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    default:
      return state;
  }
};

export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  // 🔑 Always get fresh token and check if it's valid
  const getAuthHeader = () => {
    const token = localStorage.getItem('token');
    if (!token) return null;
    
    try {
      // Basic JWT validation - check if token is not expired
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Date.now() / 1000;
      
      if (payload.exp && payload.exp < currentTime) {
        // Token expired, remove it
        localStorage.removeItem('token');
        return null;
      }
      
      return { Authorization: `Bearer ${token}` };
    } catch (error) {
      // Invalid token format, remove it
      localStorage.removeItem('token');
      return null;
    }
  };

  const fetchCart = async () => {
    const headers = getAuthHeader();
    if (!headers) {
      dispatch({ type: 'CLEAR_CART' });
      return;
    }

    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const res = await axios.get('http://localhost:5000/api/cart', { headers });
      
      // Validate response structure
      if (res.data && res.data.success && res.data.data && Array.isArray(res.data.data.items)) {
        dispatch({ type: 'SET_CART', payload: res.data.data.items });
      } else {
        console.error('Invalid cart response structure:', res.data);
        dispatch({ type: 'CLEAR_CART' });
      }
    } catch (err) {
      console.error('Failed to fetch cart:', err);
      if (err.response?.status === 401) {
        // Unauthorized - clear token and cart
        localStorage.removeItem('token');
        dispatch({ type: 'CLEAR_CART' });
      } else {
        dispatch({ type: 'CLEAR_CART' });
      }
    }
  };

  // Listen to token changes and clear cart when needed
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'token') {
        if (e.newValue) {
          // New token - fetch cart
          fetchCart();
        } else {
          // Token removed - clear cart
          dispatch({ type: 'CLEAR_CART' });
        }
      }
    };

    // Check initial token state
    const token = localStorage.getItem('token');
    if (token) {
      fetchCart();
    } else {
      dispatch({ type: 'CLEAR_CART' });
    }

    // Listen to storage changes (for logout/login)
    window.addEventListener('storage', handleStorageChange);
    
    // Also listen to custom events for same-tab logout
    const handleLogout = () => {
      dispatch({ type: 'CLEAR_CART' });
    };
    
    const handleLogin = () => {
      fetchCart();
    };
    
    window.addEventListener('userLogout', handleLogout);
    window.addEventListener('userLogin', handleLogin);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('userLogout', handleLogout);
      window.removeEventListener('userLogin', handleLogin);
    };
  }, []);

  const addToCart = async (productId, quantity = 1) => {
    const headers = getAuthHeader();
    if (!headers) {
      console.error('No valid token found');
      return;
    }

    try {
      await axios.post(
        'http://localhost:5000/api/cart/add',
        { productId, quantity },
        { headers }
      );
      fetchCart();
    } catch (err) {
      console.error('Failed to add to cart:', err);
      if (err.response?.status === 401) {
        localStorage.removeItem('token');
        dispatch({ type: 'CLEAR_CART' });
      }
    }
  };

  const removeFromCart = async (productId) => {
    const headers = getAuthHeader();
    if (!headers) {
      console.error('No valid token found');
      return;
    }

    try {
      await axios.delete(
        `http://localhost:5000/api/cart/remove/${productId}`,
        { headers }
      );
      fetchCart();
    } catch (err) {
      console.error('Failed to remove item:', err);
      if (err.response?.status === 401) {
        localStorage.removeItem('token');
        dispatch({ type: 'CLEAR_CART' });
      }
    }
  };

  const clearCart = async () => {
    const headers = getAuthHeader();
    if (!headers) {
      dispatch({ type: 'CLEAR_CART' });
      return;
    }

    try {
      await axios.delete(
        `http://localhost:5000/api/cart/clear`,
        { headers }
      );
      dispatch({ type: 'CLEAR_CART' });
    } catch (err) {
      console.error('Failed to clear cart:', err);
      if (err.response?.status === 401) {
        localStorage.removeItem('token');
        dispatch({ type: 'CLEAR_CART' });
      } else {
        // Even if API call fails, clear local state
        dispatch({ type: 'CLEAR_CART' });
      }
    }
  };

  // Manual cart clearing function for immediate state update
  const clearCartImmediately = () => {
    dispatch({ type: 'CLEAR_CART' });
  };

  const updateQuantity = async (productId, quantity) => {
    const headers = getAuthHeader();
    if (!headers) {
      console.error('No valid token found');
      return;
    }

    try {
      await axios.put(
        `http://localhost:5000/api/cart/update/${productId}`,
        { quantity },
        { headers }
      );
      fetchCart();
    } catch (err) {
      console.error('Failed to update quantity:', err);
      if (err.response?.status === 401) {
        localStorage.removeItem('token');
        dispatch({ type: 'CLEAR_CART' });
      }
    }
  };

  return (
    <CartContext.Provider value={{
      cartItems: state.items,
      loading: state.loading,
      addToCart,
      removeFromCart,
      clearCart,
      clearCartImmediately,
      updateQuantity,
      refreshCart: fetchCart
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
