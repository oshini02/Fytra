import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import '../assets/styles/adminWorkout.css';

const AdminWorkout = () => {
  const [requests, setRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [formData, setFormData] = useState({ workoutPlan: '', status: '', adminNotes: '' });
  const [alertMessage, setAlertMessage] = useState('');
  const [alertType, setAlertType] = useState(''); // success or error
  const token = localStorage.getItem('token');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/workout-plan/all-requests', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setRequests(res.data.data.workoutPlans);
      } catch (err) {
        console.error('Failed to fetch requests:', err);
      }
    };
    fetchRequests();
  }, [token]);

  const showAlert = (message, type = 'success') => {
    setAlertMessage(message);
    setAlertType(type);
    setTimeout(() => setAlertMessage(''), 2000);
  };

  const handleInput = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSelectRequest = (request) => {
    setSelectedRequest(request);
    setFormData({ workoutPlan: request.workoutPlan || '', status: request.status || '', adminNotes: request.adminNotes || '' });
  };

  const handleCloseModal = () => {
    setSelectedRequest(null);
    setFormData({ workoutPlan: '', status: '', adminNotes: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRequest) return;
    try {
      await axios.put(
        `http://localhost:5000/api/workout-plan/admin-response/${selectedRequest.id}`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      showAlert('Workout plan updated successfully!', 'success');
      handleCloseModal();

      const res = await axios.get('http://localhost:5000/api/workout-plan/all-requests', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRequests(res.data.data.workoutPlans);
    } catch (err) {
      console.error('Failed to update:', err);
      showAlert('Failed to update workout plan', 'error');
    }
  };

  const handleDelete = async (requestId) => {
    if (!window.confirm('Are you sure you want to delete this workout plan request?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/workout-plan/${requestId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      showAlert('Workout plan deleted successfully!', 'success');
      setRequests(prev => prev.filter(req => req.id !== requestId));
      if (selectedRequest?.id === requestId) handleCloseModal();
    } catch (err) {
      console.error('Delete error:', err);
      showAlert('Failed to delete workout plan', 'error');
    }
  };

  return (
    <div className="admin-workout-container">
      <h2>Admin: Workout Plan Requests</h2>
      <button className="back-button" onClick={() => navigate('/admin-dashboard')}>← Back</button>

      {alertMessage && (
        <div className={`alert ${alertType}`}>
          {alertMessage}
        </div>
      )}

      <div className="request-list">
        {requests.map(req => (
          <div key={req.id} className="request-card" onClick={() => handleSelectRequest(req)}>
            <p><strong>User ID:</strong> {req.userId}</p>
            <p><strong>ID:</strong> {req.id}</p>
            <p><strong>BMI:</strong> {req.bmiId?.bmiValue}</p>
            <p><strong>Status:</strong> {req.status}</p>
            <button className="delete-btnwor" onClick={(e) => { e.stopPropagation(); handleDelete(req.id); }}>🗑️</button>
          </div>
        ))}
      </div>

      {selectedRequest && (
        <div className="modal-overlay">
          <div className="modal-content">
           
            <h3>Update Workout Plan - {selectedRequest.id}</h3>
            <form onSubmit={handleSubmit}>
              <label>Status:</label>
              <select name="status" value={formData.status} onChange={handleInput} required>
                <option value="">Select</option>
                <option value="APPROVED">APPROVED</option>
                <option value="REJECTED">REJECTED</option>
              </select>

              <label>Workout Plan:</label>
              <textarea
                name="workoutPlan"
                value={formData.workoutPlan}
                onChange={handleInput}
                rows="4"
                placeholder="Enter workout plan..."
                required
              ></textarea>

              <label>Admin Notes:</label>
              <textarea
                name="adminNotes"
                value={formData.adminNotes}
                onChange={handleInput}
                rows="3"
                placeholder="Optional notes..."
              ></textarea>
 
              <button type="submit" className="submit-btn">Update</button>
              <button className="close-btnw" onClick={handleCloseModal}>Close</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminWorkout;

