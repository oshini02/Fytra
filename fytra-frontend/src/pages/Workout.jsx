import React from 'react';
import '../assets/styles/workout.css';
import { useNavigate } from "react-router-dom";

const WorkoutPlan = () => {

  const navigate = useNavigate();

  const handleRequest = () => {
    // alert("Workout plan request submitted!");
    navigate("/userworkout"); //navigates to another page
  };

  return (
    <div className="workout-container">
      <div className="overlay">
        <h1>“Welcome to Your Fitness Journey”</h1>
        <p>
          Your fitness journey starts here. Based on your health data and goals, we’ve
          designed a workout plan tailored just for you. Explore your daily and weekly schedules,
          follow step-by-step exercise guides, and track your progress as you grow stronger each day.
          Whether you’re aiming to build muscle, lose weight, or simply stay active, this is your
          personal space to stay on track, stay motivated, and make every workout count.
        </p>
        <button onClick={handleRequest}>Request workout plan</button>
      </div>
    </div>
  );
};

export default WorkoutPlan;
