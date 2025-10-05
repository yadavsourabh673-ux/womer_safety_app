import React, { useState, useEffect } from 'react';
import Modal from './Modal';

const LocationModal = ({ isOpen, onClose, contacts, onSendMessage }) => {
  const [location, setLocation] = useState(null);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    if (isOpen) {
      getCurrentLocation();
    }
  }, [isOpen]);
  
  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
          setError(null);
        },
        (error) => {
          setError(`Error getting location: ${error.message}`);
          setLocation(null);
        }
      );
    } else {
      setError('Geolocation is not supported by this browser.');
    }
  };
  
  // Function to open WhatsApp with a message
  const openWhatsApp = (phoneNumber, message) => {
    // Format phone number for WhatsApp (remove any non-digit characters)
    const formattedPhone = phoneNumber.replace(/\D/g, '');
    
    // Create WhatsApp URL with phone and encoded message
    const whatsappUrl = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`;
    
    // Open WhatsApp in a new window
    window.open(whatsappUrl, '_blank');
  };

  const shareLocation = () => {
    if (contacts.length === 0) {
      alert('Please add emergency contacts first.');
      return;
    }
    
    if (location) {
      // Create Google Maps link with coordinates
      const mapsUrl = `https://www.google.com/maps?q=${location.latitude},${location.longitude}`;
      
      // In a real app, this would send SMS with location link
      // For demo purposes, we'll show what would be sent
      const message = `EMERGENCY: I need help! My current location: ${mapsUrl}`;
      
      // Display the contacts that would receive the message
      let contactsList = '';
      contacts.forEach(contact => {
        contactsList += `- ${contact.name}: ${contact.phone}\n`;
      });
      
      // Record message in history if onSendMessage is provided
      if (onSendMessage) {
        // Generate a unique ID for this message
        const messageId = Date.now().toString();
        
        // Create a pending message object
        const pendingMessage = {
          id: messageId,
          type: 'location',
          content: message,
          timestamp: new Date().toISOString(),
          recipients: contacts,
          delivered: false,
          whatsappSent: false
        };
        
        // Add the pending message to history
        onSendMessage(pendingMessage);
        
        // Ask if user wants to send via WhatsApp
        if (window.confirm(`Share location with your emergency contacts:\n\n${contactsList}\n\nMessage: "${message}"\n\nClick OK to open WhatsApp for each contact, or Cancel to just simulate sending.`)) {
          // Open WhatsApp for each contact
          contacts.forEach(contact => {
            openWhatsApp(contact.phone, message);
          });
          
          // Update message to show WhatsApp was used
          setTimeout(() => {
            onSendMessage({
              ...pendingMessage,
              delivered: true,
              whatsappSent: true
            }, true); // true flag indicates this is an update
          }, 1000);
        } else {
          alert(`Simulating location sharing with your emergency contacts:\n\n${contactsList}\n\nMessage: "${message}"\n\nNOTE: This is a simulation. In a real app, this would send actual SMS messages.`);
          
          // Simulate message delivery after a delay
          setTimeout(() => {
            onSendMessage({
              ...pendingMessage,
              delivered: true
            }, true); // true flag indicates this is an update
          }, 3000); // 3 second delay to simulate message delivery
        }
      }
    } else {
      alert('Unable to share location. Please try again.');
    }
  };
  
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Share Your Location">
      <div className="map-container">
        <div className="map">
          {location ? (
            <div className="map-placeholder">
              <p>Map showing your location at:</p>
              <p>{location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}</p>
            </div>
          ) : (
            <p>Map will be displayed here</p>
          )}
        </div>
      </div>
      
      <p className="location-status">
        {error ? error : location ? 
          `Your current location: ${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}` : 
          'Fetching your location...'}
      </p>
      
      <button 
        className="action-btn" 
        onClick={shareLocation}
        disabled={!location || contacts.length === 0}
      >
        Share Location with Contacts
      </button>
    </Modal>
  );
};

export default LocationModal;