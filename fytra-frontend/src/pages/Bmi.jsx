import React, { useEffect, useState } from 'react';
import axios from 'axios';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import '../assets/styles/bmi.css';

const Bmi = () => {
  const [formData, setFormData] = useState({
    age: '',
    gender: '',
    height: '',
    weight: '',
    healthConditions: ''
  });

  const [bmiResult, setBmiResult] = useState(null);
  const [bmiList, setBmiList] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const token = localStorage.getItem('token');

  // Fetch user's BMI records
  const fetchMyBmi = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/bmi/my-bmi', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBmiList(res.data.data.bmiRecords);
    } catch (err) {
      console.error('Fetch BMI error:', err);
    }
  };

  useEffect(() => {
    fetchMyBmi();
  }, []);

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.age || !formData.height || !formData.weight) {
      alert('Please fill all required fields');
      return;
    }

    try {
      const apiUrl = editingId
        ? `http://localhost:5000/api/bmi/update/${editingId}`
        : 'http://localhost:5000/api/bmi/calculate';

      const method = editingId ? 'put' : 'post';

      const res = await axios[method](apiUrl, {
        age: formData.age,
        gender: formData.gender,
        height: formData.height,
        weight: formData.weight,
        healthConditions: formData.healthConditions
      }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      alert(`BMI ${editingId ? 'updated' : 'calculated'} successfully`);
      setFormData({ age: '', gender: '' , height: '', weight: '', healthConditions: '' });
      setEditingId(null);
      fetchMyBmi();
      setBmiResult(res.data.data?.bmi?.bmiValue || null);
    } catch (err) {
      console.error('BMI error:', err);
      alert('Something went wrong');
    }
  };

  const handleEdit = (record) => {
    setEditingId(record.id);
    setFormData({
      age: record.age,
      gender: record.gender,
      height: record.height,
      weight: record.weight,
      healthConditions: record.healthConditions
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (bmiId) => {
    if (!window.confirm('Are you sure you want to delete this record?')) return;

    try {
      await axios.delete(`http://localhost:5000/api/bmi/${bmiId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchMyBmi();
    } catch (err) {
      console.error('Delete error:', err);
    }
  };


  const generatePDF = async () => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // --- Title ---
  doc.setFontSize(18);
  doc.text('BMI Report', pageWidth / 2, 15, { align: 'center' });

  doc.setFontSize(12);
  doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 25);

  let currentY = 35;

  // --- BMI Records Table ---
  if (bmiList.length > 0) {
    doc.autoTable({
      startY: currentY,
      head: [['#', 'Age', 'Height (cm)', 'Weight (kg)', 'BMI', 'Feedback']],
      body: bmiList.map((rec, i) => [
        i + 1,
        rec.age,
        rec.height,
        rec.weight,
        rec.bmiValue,
        rec.bmiFeedback,
      ]),
      theme: 'grid',
      headStyles: { fillColor: [90, 44, 44] },
    });
    currentY = doc.lastAutoTable.finalY + 10;
  } else {
    doc.text('No BMI records found.', 14, currentY);
    currentY += 10;
  }

  // --- Workout Plans Section ---
  try {
    const res = await axios.get('http://localhost:5000/api/workout-plan/my-requests', {
      headers: { Authorization: `Bearer ${token}` },
    });
    const workoutPlans = res.data.data?.workoutPlans || [];

    if (workoutPlans.length > 0) {
      doc.setFontSize(18);
      doc.text('Workout Plans', pageWidth / 2, currentY, { align: 'center' });
      currentY += 10;

      doc.setFontSize(12);
      workoutPlans.forEach((plan, index) => {
        if (currentY > 270) { // if near page bottom, add new page
          doc.addPage();
          currentY = 20;
        }

        doc.setFontSize(14);
        doc.text(`Plan ${index + 1}`, 14, currentY);
        currentY += 8;

        doc.setFontSize(11);
        doc.text(`Status: ${plan.status}`, 14, currentY);
        currentY += 6;
        doc.text(`BMI Value: ${plan.bmiId?.bmiValue || '-'}`, 14, currentY);
        currentY += 6;
        doc.text(`Feedback: ${plan.bmiId?.bmiFeedback || '-'}`, 14, currentY);
        currentY += 8;

        // --- Workout Exercises Table ---
        if (plan.workoutPlan) {
          const exercises = plan.workoutPlan
            .split(/[,.\n]+/)
            .filter((e) => e.trim());

          doc.autoTable({
            startY: currentY,
            head: [['#', 'Exercise']],
            body: exercises.map((ex, i) => [i + 1, ex.trim()]),
            theme: 'striped',
            headStyles: { fillColor: [200, 200, 200] },
            styles: { fontSize: 10 },
            margin: { left: 14 },
          });
          currentY = doc.lastAutoTable.finalY + 10;
        } else {
          doc.text('No workout plan found.', 14, currentY);
          currentY += 10;
        }
      });
    } else {
      doc.text('No workout plans found.', 14, currentY);
    }
  } catch (err) {
    console.error('Error fetching workout plans:', err);
  }

  // --- Save PDF ---
  doc.save('BMI_Report.pdf');
};



  return (
    <div className="bmi-container">
      <div className="bmi-form">
        <h2>{editingId ? 'Edit BMI Record' : 'Calculate Your BMI'}</h2>
        <form onSubmit={handleSubmit}>
         
           <label>Gender</label>
            <select
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              required
            >
            <option value="">Select gender</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            
          </select>

          <label>Age</label>
          <input type="number" name="age" value={formData.age} onChange={handleChange} required min="1" />
          <label>Height (cm)</label>
          <input type="number" name="height" value={formData.height} onChange={handleChange} required min="1" />

          <label>Weight (kg)</label>
          <input type="number" name="weight" value={formData.weight} onChange={handleChange} required min="1" />

          <label>Health Conditions</label>
          <input type="text" name="healthConditions" value={formData.healthConditions} onChange={handleChange} placeholder="Optional" />

          <button className='subb' type="submit">{editingId ? 'Update BMI' : 'Calculate BMI'}</button>
        </form>

        {bmiResult && (
          <div className="result">
            <h3>Your BMI: {bmiResult}</h3>
          </div>
        )}
      </div>

      <div className="bmi-history">
        <h3>My BMI Records</h3>
        {bmiList.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Age</th>
                <th>Height (cm)</th>
                <th>Weight (kg)</th>
                <th>BMI</th>
                <th>Feedback</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bmiList.map((record, index) => (
                <tr key={record._id}>
                  <td>{index + 1}</td>
                  <td>{record.age}</td>
                  <td>{record.height}</td>
                  <td>{record.weight}</td>
                  <td>{record.bmiValue}</td>
                  <td>{record.bmiFeedback}</td>
                  <td className="action-buttons">
                    <button className="edit-btn" onClick={() => handleEdit(record)}>✏️</button>
                    <button className="delete-btn" onClick={() => handleDelete(record.id)}>🗑️</button>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No BMI records found</p>
        )}
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
  <button className="pdf-btn" onClick={generatePDF}>
    📄 Generate PDF
  </button>
</div>

    </div>
  );
};

export default Bmi;



