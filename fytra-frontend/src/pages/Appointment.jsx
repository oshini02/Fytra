import React from "react";
import "../assets/styles/appointment.css";
import { useNavigate } from "react-router-dom";
import ChatBot from '../components/Chatbot';

const AppointmentPage = () => {
  const navigate = useNavigate();
   const handleRequest = () => {
        
          navigate("/user-appointments"); 
        };
  return (
    <div className="appointment-container">
      <div className="appointment-content">
        <div className="text-section">
          <h1>
            Feeling <span className="highlight-stress">Stressed?</span> We’re
            Here to <span className="highlight-help">Help</span>
          </h1>
          <p className="sub-text">
            Identify your stress type and get matched with the right expert.
          </p>

          <button className="chat-btn" onClick={() => navigate("/stress")}>Chat with Bot</button>

          <div className="stress-box">
            <h2>Your Stress Matters – Let’s Solve It Together</h2>
            <p>
              <span className="stress-type health">Health-Related Stress?</span>{" "}
              Get advice from a nutritionist
            </p>
            <p>
              <span className="stress-type physical">Physical Stress?</span> Get
              help from a personal trainer
            </p>
            <p>
              <span className="stress-type mental">Mental Stress?</span> Talk to
              a wellness expert
            </p>
            
             
            <button className="appointment-btn" onClick={handleRequest}>Make an Appointment</button>
          </div>
        </div>

        <div className="image-section"></div>
      </div>
    </div>
  );
};

export default AppointmentPage;



        