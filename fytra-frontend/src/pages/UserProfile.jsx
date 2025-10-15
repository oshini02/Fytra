import React, { useEffect, useState } from 'react';
import axios from 'axios';
import '../assets/styles/userProfile.css';

const UserProfile = () => {
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    postalCode: ''
  });
  const [showModal, setShowModal] = useState(false);

  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/auth/me', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const userData = res.data.data.user;
        setUser(userData);
        setFormData({
          name: userData.name || '',
          address: userData.address || '',
          postalCode: userData.postalCode || ''
        });
      } catch (err) {
        console.error('Error fetching user:', err);
      }
    };

    fetchUser();
  }, [token]);

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put('http://localhost:5000/api/auth/profile', formData, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      alert('Profile updated successfully!');
      setShowModal(false); // Close modal after update
      setUser(prev => ({
        ...prev,
        ...formData
      }));
    } catch (err) {
      console.error('Update error:', err);
      alert('Failed to update profile');
    }
  };

  return (
    <div className="user-profile">
      <h2>My Profile</h2>

      {user && (
        <div className="user-info">
          <h3>Current Information:</h3>
          <p><strong>Name:</strong> {user.name}</p>
          <p><strong>Address:</strong> {user.address}</p>
          <p><strong>Postal Code:</strong> {user.postalCode}</p>
          <button className="edit-btn" onClick={() => setShowModal(true)}>Edit</button>
        </div>
      )}

      {/* Popup Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <span className="close-btn" onClick={() => setShowModal(false)}>&times;</span>
            <h3>Update Info:</h3>
            <form onSubmit={handleSubmit}>
              <label>Name</label>
              <input name="name" value={formData.name} onChange={handleChange} />

              <label>Address</label>
              <input name="address" value={formData.address} onChange={handleChange} />

              <label>Postal Code</label>
              <input name="postalCode" value={formData.postalCode} onChange={handleChange} />

              <button type="submit">Update</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserProfile;
