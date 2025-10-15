// src/pages/UserAppointments.jsx
import React, { useEffect, useState } from 'react';
import axios from 'axios';

import '../assets/styles/userAppointment.css';

const UserAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [form, setForm] = useState({ name: '', age: '', problem: '', doctorName: '' });
  const token = localStorage.getItem('token');

  const fetchAppointments = async () => {
    const res = await axios.get('http://localhost:5000/api/appointments/my-appointments', {
      headers: { Authorization: `Bearer ${token}` }
    });
    setAppointments(res.data.data.appointments);
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleInput = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    await axios.post('http://localhost:5000/api/appointments', form, {
      headers: { Authorization: `Bearer ${token}` }
    });
    fetchAppointments();
    setForm({ name: '', age: '', problem: '', doctorName: '' });
  };

  const deleteAppointment = async (id) => {
    await axios.delete(`http://localhost:5000/api/appointments/my-appointments/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    fetchAppointments();
  };

  return (
    <div className="user-appointments">
      <h2>Book Appointment</h2>
     
      <form onSubmit={handleSubmit}>
        <input name="name" placeholder="Full Name" value={form.name} onChange={handleInput} required />
        <input name="age" type="number" placeholder="Age" value={form.age} onChange={handleInput} required min="1" />
         <label>Doctor</label>
            <select
              name="doctorName"
              value={form.doctorName}
              onChange={handleInput}
              required
            >
            <option value="">Select doctor</option>
            <option value="Dr. Sanath Perera">Dr. Sanath Perera</option>
            <option value="Dr. Rohan Darmadhasa">Dr. Rohan Darmadhasa</option>
            <option value="Dr. Kasuntha Perera">Dr. Kasuntha Perera</option>
            
          </select>

           <label>Select Issue</label>
            <select
              name="issue"
              value={form.issue}
              onChange={handleInput}
              required
            >
            <option value="">Select Issue</option>
            <option value="Poor Diet">Poor Diet</option>
            <option value="Fitness Issue">Fitness Issue</option>
            <option value="Low Energy">Low Energy</option>
            
          </select>


        {/* <input name="doctorName" placeholder="Doctor's Name" value={form.doctorName} onChange={handleInput} required /> */}
        <textarea name="problem" placeholder="Problem Description" value={form.problem} onChange={handleInput} required></textarea>
        <button type="submit">Submit</button>
      </form>

      <h3>My Appointments</h3>
      <div className="appointment-list">
        {appointments.map((a) => (
          <div key={a._id} className="appointment-card">
            <p><strong>Name:</strong> {a.name}</p>
            <p><strong>Doctor:</strong> {a.doctorName}</p>
            <p><strong>Status:</strong> {a.status}</p>
            {a.dateTime && <p><strong>Date:</strong> {new Date(a.dateTime).toLocaleDateString()}</p>}
            {a.queueNumber && <p><strong>Queue No:</strong> {a.queueNumber}</p>}
            {a.status === 'pending' && <button onClick={() => deleteAppointment(a._id)}>Delete</button>}
          </div>
        ))}
      </div>
    </div>
  );
};

export default UserAppointments;
