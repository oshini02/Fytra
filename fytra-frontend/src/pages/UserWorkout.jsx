// // src/pages/UserWorkout.jsx
// import React, { useEffect, useState } from 'react';
// import axios from 'axios';
// import '../assets/styles/userWorkout.css';

// const UserWorkout = () => {
//   const [bmiRecords, setBmiRecords] = useState([]);
//   const [selectedBmiId, setSelectedBmiId] = useState('');
//   const [workoutPlans, setWorkoutPlans] = useState([]);

//   const token = localStorage.getItem('token');

//   useEffect(() => {
//     fetchUserBMI();
//     fetchUserWorkoutPlans();
//   }, []);

//   const fetchUserBMI = async () => {
//     try {
//       const res = await axios.get('http://localhost:5000/api/bmi/my-bmi', {
//         headers: { Authorization: `Bearer ${token}` }
//       });
//       setBmiRecords(res.data.data.bmiRecords);
//     } catch (error) {
//       console.error('BMI fetch error:', error);
//     }
//   };

//   const fetchUserWorkoutPlans = async () => {
//     try {
//       const res = await axios.get('http://localhost:5000/api/workout-plan/my-requests', {
//         headers: { Authorization: `Bearer ${token}` }
//       });
//       setWorkoutPlans(res.data.data.workoutPlans);
//     } catch (error) {
//       console.error('Workout fetch error:', error);
//     }
//   };

//   const handleRequest = async () => {
//     if (!selectedBmiId) {
//       alert('Please select a BMI ID to request a workout plan.');
//       return;
//     }

//     try {
//       await axios.post(
//         'http://localhost:5000/api/workout-plan/request',
//         { bmiId: selectedBmiId },
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       alert('Workout plan request submitted!');
//       fetchUserWorkoutPlans(); // refresh list
//     } catch (error) {
//       console.error('Workout request error:', error);
//       alert('Failed to request workout plan');
//     }
//   };


//   return (
//     <div className="workout-container">
//       <div className="overlay1">
//         <h1 className='h1request'>Request Your Workout Plan</h1>

//         <select
//           value={selectedBmiId}
//           onChange={(e) => setSelectedBmiId(e.target.value)}
//         >
//           <option value="">-- Select BMI ID --</option>
//           {bmiRecords.map(bmi => (
//             <option key={bmi.id} value={bmi.id}>
//               {bmi.id} (BMI: {bmi.bmiValue})
//             </option>
//           ))}
//         </select>

//         <button className='btnreqw' onClick={handleRequest}>Request workout plan</button>

//         <h2 className='h2request'>Your Workout Requests</h2>
//         <table>
//           <thead>
//             <tr>
//               {/* <th>Request ID</th> */}
//               {/* <th>BMI ID</th> */}
//               <th>BMI Value</th>
//               <th>Feedback</th>
//               <th>Status</th>
//               <th>workoutPlan</th>
//             </tr>
//           </thead>
//           <tbody>
//             {workoutPlans.map(plan => (
//               <tr key={plan.id}>
//                 {/* <td>{plan.id}</td> */}
//                 {/* <td>{plan.bmiId?.id}</td> */}
//                 <td>{plan.bmiId?.bmiValue}</td>
//                 <td>{plan.bmiId?.bmiFeedback}</td>
//                 <td>{plan.status}</td>
//                 {/* <td className='workout-plan'>{plan.workoutPlan || '-'}</td> */}
//                 <td className='workout-plan'>
//   {plan.workoutPlan
//     ? (
//         <ul>
//           {plan.workoutPlan.split(/[,.\n]+/).map((exercise, idx) => (
//             exercise.trim() && <li key={idx}>{exercise.trim()}</li>
//           ))}
//         </ul>
//       )
//     : '-'}
// </td>

                
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );
// };

// export default UserWorkout;


import React, { useEffect, useState } from 'react';
import axios from 'axios';
import '../assets/styles/userWorkout.css';

const UserWorkout = () => {
  const [bmiRecords, setBmiRecords] = useState([]);
  const [selectedBmiId, setSelectedBmiId] = useState('');
  const [workoutPlans, setWorkoutPlans] = useState([]);
  const [searchTerm, setSearchTerm] = useState(''); // new state for search

  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchUserBMI();
    fetchUserWorkoutPlans();
  }, []);

  const fetchUserBMI = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/bmi/my-bmi', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBmiRecords(res.data.data.bmiRecords);
    } catch (error) {
      console.error('BMI fetch error:', error);
    }
  };

  const fetchUserWorkoutPlans = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/workout-plan/my-requests', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setWorkoutPlans(res.data.data.workoutPlans);
    } catch (error) {
      console.error('Workout fetch error:', error);
    }
  };

  const handleRequest = async () => {
    if (!selectedBmiId) {
      alert('Please select a BMI ID to request a workout plan.');
      return;
    }

    try {
      await axios.post(
        'http://localhost:5000/api/workout-plan/request',
        { bmiId: selectedBmiId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Workout plan request submitted!');
      fetchUserWorkoutPlans();
    } catch (error) {
      console.error('Workout request error:', error);
      alert('Failed to request workout plan');
    }
  };

  // Filter workout plans by feedback
  const filteredPlans = workoutPlans.filter(plan =>
    plan.bmiId?.bmiFeedback?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="workout-container">
      <div className="overlay1">
        <h1 className="h1request">Request Your Workout Plan</h1>

        <select
          value={selectedBmiId}
          onChange={(e) => setSelectedBmiId(e.target.value)}
        >
          <option value="">-- Select BMI ID --</option>
          {bmiRecords.map((bmi) => (
            <option key={bmi.id} value={bmi.id}>
              {bmi.id} (BMI: {bmi.bmiValue})
            </option>
          ))}
        </select>

        <button className="btnreqw" onClick={handleRequest}>
          Request workout plan
        </button>

        <h2 className="h2request">Your Workout Requests</h2>

        {/* Search bar */}
        <input
          type="text"
          placeholder="Search by feedback (e.g., Normal, Obese)"
          className="search-bar"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <table>
          <thead>
            <tr>
              <th>BMI Value</th>
              <th>Feedback</th>
              <th>Status</th>
              <th>Workout Plan</th>
            </tr>
          </thead>
          <tbody>
            {filteredPlans.length > 0 ? (
              filteredPlans.map((plan) => (
                <tr key={plan.id}>
                  <td>{plan.bmiId?.bmiValue}</td>
                  <td>{plan.bmiId?.bmiFeedback}</td>
                  <td>{plan.status}</td>
                  <td className="workout-plan">
                    {plan.workoutPlan ? (
                      <ul>
                        {plan.workoutPlan
                          .split(/[,.\n]+/)
                          .map(
                            (exercise, idx) =>
                              exercise.trim() && (
                                <li key={idx}>{exercise.trim()}</li>
                              )
                          )}
                      </ul>
                    ) : (
                      '-'
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4">No matching results</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserWorkout;
