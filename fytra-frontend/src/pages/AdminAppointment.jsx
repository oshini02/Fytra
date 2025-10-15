import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import '../assets/styles/adminAppointment.css';

const AdminAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [selected, setSelected] = useState(null);
  const [updateData, setUpdateData] = useState({ dateTime: '', queueNumber: '', status: 'pending' });
  const token = localStorage.getItem('token');
   const navigate = useNavigate();

  const fetchAppointments = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/appointments/admin/all', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAppointments(res.data.data.appointments);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleSelect = (app) => {
    setSelected(app);
    setUpdateData({
      dateTime: new Date(app.dateTime).toISOString().slice(0, 10),
      queueNumber: app.queueNumber || 1,
      status: app.status
    });
  };

  const handleChange = (e) => {
    setUpdateData({ ...updateData, [e.target.name]: e.target.value });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`http://localhost:5000/api/appointments/admin/${selected._id}`, updateData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSelected(null);
      fetchAppointments();
      alert('Appointment updated successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to update appointment');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this appointment?')) return;

    try {
      await axios.delete(`http://localhost:5000/api/appointments/admin/${selected._id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSelected(null);
      fetchAppointments();
      alert('Appointment deleted successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to delete appointment');
    }
  };

  const closeModal = () => {
    setSelected(null);
  };

  return (
    <div className="admin-appointments">
      <h2>Admin: Manage Appointments</h2>
<button className="back-button" onClick={() => navigate('/admin-dashboard')}>← Back</button>
      <div className="appointment-list">
        {appointments.map((a) => (
          <div key={a._id} className="appointment-card" onClick={() => handleSelect(a)}>
            <div className="card-header">
              <span className={`status-badge status-${a.status}`}>{a.status}</span>
            </div>
            <div className="card-content">
              <p><strong>Patient:</strong> {a.name}</p>
              <p><strong>Doctor:</strong> {a.doctorName}</p>
              <p><strong>Date:</strong> {new Date(a.dateTime).toLocaleDateString()}</p>
              <p><strong>Time:</strong> {new Date(a.dateTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
              {a.queueNumber && <p><strong>Queue:</strong> #{a.queueNumber}</p>}
            </div>
            <div className="card-footer">
              <span className="click-hint">Click to edit</span>
            </div>
          </div>
        ))}
      </div>

      {selected && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="update-form" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Update Appointment</h3>
              
            </div>
            
            <div className="selected-appointment-info">
              <p><strong>Patient:</strong> {selected.name}</p>
              <p><strong>Doctor:</strong> {selected.doctorName}</p>
            </div>

            <form onSubmit={handleUpdate}>
              <div className="form-group">
                <label>Date:</label>
                <input
                  type="date"
                  name="dateTime"
                  value={updateData.dateTime}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Queue Number:</label>
                <input
                  type="number"
                  name="queueNumber"
                  value={updateData.queueNumber}
                  onChange={handleChange}
                  min="1"
                  required
                />
              </div>

              <div className="form-group">
                <label>Status:</label>
                <select name="status" value={updateData.status} onChange={handleChange}>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div className="form-buttons">
                <button type="submit" className="save-btn">Save Changes</button>
                <button type="button" className="delete-btn" onClick={handleDelete}>
                  Delete Appointment
                </button>
                <button className="close-btn" onClick={closeModal}>&times;</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAppointments;
