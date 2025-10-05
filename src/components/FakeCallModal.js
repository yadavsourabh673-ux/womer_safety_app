import React, { useState } from 'react';
import Modal from './Modal';

const FakeCallModal = ({ isOpen, onClose }) => {
  const [activeTime, setActiveTime] = useState(null);
  const [status, setStatus] = useState('');
  
  const startFakeCall = (seconds) => {
    setActiveTime(seconds);
    setStatus(`Fake call will ring in ${seconds} seconds...`);
    
    setTimeout(() => {
      // In a real app, this would trigger a more sophisticated fake call UI
      alert('INCOMING CALL: Mom');
      setStatus('');
      setActiveTime(null);
    }, seconds * 1000);
  };
  
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Fake Call">
      <p>Set a timer for a fake call to help you exit uncomfortable situations.</p>
      
      <div className="timer-selector">
        <button 
          className={`timer-btn ${activeTime === 10 ? 'active' : ''}`} 
          onClick={() => startFakeCall(10)}
        >
          10s
        </button>
        <button 
          className={`timer-btn ${activeTime === 30 ? 'active' : ''}`} 
          onClick={() => startFakeCall(30)}
        >
          30s
        </button>
        <button 
          className={`timer-btn ${activeTime === 60 ? 'active' : ''}`} 
          onClick={() => startFakeCall(60)}
        >
          1m
        </button>
      </div>
      
      <div className="call-status">{status}</div>
    </Modal>
  );
};

export default FakeCallModal;