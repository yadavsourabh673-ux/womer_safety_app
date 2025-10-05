import React, { useState, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

const SOSButton = ({ onSOS }) => {
  const [isPressed, setIsPressed] = useState(false);
  const timerRef = useRef(null);
  
  const handleMouseDown = () => {
    setIsPressed(true);
    timerRef.current = setTimeout(() => {
      onSOS();
      setIsPressed(false);
    }, 3000); // 3 seconds hold
  };
  
  const handleRelease = () => {
    clearTimeout(timerRef.current);
    setIsPressed(false);
  };
  
  return (
    <section className="sos-section">
      <button 
        className={`sos-button ${isPressed ? 'pressed' : ''}`}
        onMouseDown={handleMouseDown}
        onMouseUp={handleRelease}
        onMouseLeave={handleRelease}
        onTouchStart={handleMouseDown}
        onTouchEnd={handleRelease}
      >
        <FontAwesomeIcon icon="exclamation-triangle" />
        SOS EMERGENCY
      </button>
      <p className="sos-info">Press and hold for 3 seconds to send alert to your emergency contacts</p>
    </section>
  );
};

export default SOSButton;