import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Bmi from './pages/Bmi';
import Product from './pages/Products';
import Appointment from './pages/Appointment';
import Header from './components/Header';
import ProtectedRoute from './components/ProtectedRoute';
import AdminDashboard from './pages/AdminDashboard';
import Dashboard from './pages/Dashboard';
import UserWorkout from './pages/UserWorkout';
import { AuthProvider } from './context/AuthContext';
import UserProfile from './pages/UserProfile';
import Workout from './pages/Workout';
import AdminWorkout from './pages/AdminWorkout';
import AdminAppointments from './pages/AdminAppointment';
import UserAppointments from './pages/UserAppointment';
import AddProduct from './pages/AddProduct';
import ProductList from './pages/ProductList';
import { CartProvider } from './context/CartContext';
import { useCart } from './context/CartContext';
import Cart from './pages/Cart';
import PaymentDashboard from './pages/PaymentDashboard';
import PayOptions from './pages/PayOptions';
import ChatBot from './components/Chatbot';
import PersonalizedPlan from './pages/pages/PersonalizedPlan';
import PlansDatabase from './pages/pages/PlansDatabase';

import { AppProvider } from "./context/AppContext";
import ProfileGoals from './pages/pages/PlansDatabase';

function AppWrapper() {
  return (
    
    <AuthProvider>
      <AppProvider>
      <Router>
        <CartProvider>
        <App />
        </CartProvider>
      </Router>
      </AppProvider>
    </AuthProvider>
    
  );
}

function App() {
  const location = useLocation();
  const hideHeaderPaths = ['/', '/register', '/admin-dashboard', '/admin-workout', '/admin-appointments', '/add-product'];
  const shouldHideHeader = hideHeaderPaths.includes(location.pathname);
  const { cartItems } = useCart();

  return (
    <>
      {!shouldHideHeader && <Header cartCount={cartItems.length} />}
      
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/bmi" element={<Bmi />} />
          <Route path="/workout" element={<Workout />} />
          <Route path="/userworkout" element={<UserWorkout />} />
          <Route path="/product" element={<Product />} />
          <Route path="/appointment" element={<Appointment />} />
          <Route path="/user-profile" element={<UserProfile />} /> 
          <Route path="/admin-workout" element={<AdminWorkout />} />
          <Route path="/admin-appointments" element={<AdminAppointments />} />
          <Route path="/user-appointments" element={<UserAppointments />} />
          <Route path='/add-product' element={<AddProduct />} />
          <Route path="/product-list" element={<ProductList />} />
          <Route path="/cart" element={<Cart />} />
          <Route path='/payment-dashboard' element={<PaymentDashboard />} />
          <Route path="/stress" element={<ChatBot />} />
           <Route path="/checkout" element={<PayOptions />} />
           <Route path="/app/personalized-plan" element={<PersonalizedPlan />} />
           <Route path="/app/plans" element={<PlansDatabase />} />
           <Route path="/app/profile-goals" element={<ProfileGoals />} />
        </Route>
      </Routes>
    </>
  );
}

export default AppWrapper;
