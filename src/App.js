import React, { useState, useEffect } from 'react';
import { Routes, Route, useParams } from 'react-router-dom';
import { library } from '@fortawesome/fontawesome-svg-core';
import { 
  faShieldAlt, 
  faExclamationTriangle, 
  faAddressBook, 
  faMapMarkerAlt, 
  faPhone, 
  faLightbulb, 
  faTimes, 
  faTrash,
  faComment,
  faUser,
  faEnvelope,
  faLock,
  faDroplet,
  faUserPlus,
  faArrowRight
} from '@fortawesome/free-solid-svg-icons';
import './App.css';

// Components
import Header from './components/Header';
import SOSButton from './components/SOSButton';
import FeatureCard from './components/FeatureCard';
import ContactsModal from './components/ContactsModal';
import LocationModal from './components/LocationModal';
import FakeCallModal from './components/FakeCallModal';
import SafetyTipsModal from './components/SafetyTipsModal';
import RegisterPage from './components/RegisterPage';
import LoginPage from './components/LoginPage';
import VoiceCommandButton from './components/VoiceCommandButton';
import VoiceRecorder from './components/VoiceRecorder';
import VideoRecorder from './components/VideoRecorder';
import LiveLocationShare from './components/LiveLocationShare';
import LiveLocationTracker from './components/LiveLocationTracker';

// Add FontAwesome icons to library
library.add(
  faShieldAlt,
  faExclamationTriangle,
  faAddressBook,
  faMapMarkerAlt,
  faPhone,
  faLightbulb,
  faTimes,
  faTrash,
  faComment,
  faUser,
  faEnvelope,
  faLock,
  faDroplet,
  faUserPlus,
  faArrowRight,
  faVideo
);

// Wrapper component for LiveLocationTracker to extract sessionId from URL
function TrackerPage() {
  const { sessionId } = useParams();
  return <LiveLocationTracker sessionId={sessionId} />;
}

function App() {
  // State for authentication
  const [isRegistered, setIsRegistered] = useState(false);
  const [userData, setUserData] = useState(null);
  const [isGuest, setIsGuest] = useState(false);
  const [showLogin, setShowLogin] = useState(true); // true = login, false = register
  
  // State for modals
  const [contactsModalOpen, setContactsModalOpen] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [fakeCallModalOpen, setFakeCallModalOpen] = useState(false);
  const [safetyTipsModalOpen, setSafetyTipsModalOpen] = useState(false);
  const [liveLocationModalOpen, setLiveLocationModalOpen] = useState(false);
  
  // State for emergency contacts and message history
  const [emergencyContacts, setEmergencyContacts] = useState([]);
  const [messageHistory, setMessageHistory] = useState([]);
  
  // Check if user is already registered
  useEffect(() => {
    const savedUserData = localStorage.getItem('userData');
    if (savedUserData) {
      setUserData(JSON.parse(savedUserData));
      setIsRegistered(true);
    }
  }, []);
  
  // Load contacts and message history from localStorage on component mount
  useEffect(() => {
    const savedContacts = localStorage.getItem('emergencyContacts');
    if (savedContacts) {
      setEmergencyContacts(JSON.parse(savedContacts));
    }
    
    const savedMessages = localStorage.getItem('messageHistory');
    if (savedMessages) {
      setMessageHistory(JSON.parse(savedMessages));
    }
  }, []);
  
  // Save contacts to localStorage when they change
  useEffect(() => {
    localStorage.setItem('emergencyContacts', JSON.stringify(emergencyContacts));
  }, [emergencyContacts]);
  
  // Save message history to localStorage when it changes
  useEffect(() => {
    localStorage.setItem('messageHistory', JSON.stringify(messageHistory));
  }, [messageHistory]);
  
  // Registration handlers
  const handleRegister = (data) => {
    setUserData(data);
    setIsRegistered(true);
    
    // If user provided emergency contacts during registration, add them
    const contacts = [];
    if (data.emergencyContact1) {
      contacts.push({
        name: 'Emergency Contact 1',
        phone: data.emergencyContact1
      });
    }
    if (data.emergencyContact2) {
      contacts.push({
        name: 'Emergency Contact 2',
        phone: data.emergencyContact2
      });
    }
    if (contacts.length > 0) {
      setEmergencyContacts(contacts);
      localStorage.setItem('emergencyContacts', JSON.stringify(contacts));
    }
  };

  const handleSkipRegistration = () => {
    setIsGuest(true);
    setIsRegistered(true);
  };

  // Login handler
  const handleLogin = (userData) => {
    setUserData(userData);
    setIsRegistered(true);
    setIsGuest(false);
  };

  // Switch between login and register
  const handleSwitchToLogin = () => {
    setShowLogin(true);
  };

  const handleSwitchToRegister = () => {
    setShowLogin(false);
  };

  // Logout handler
  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout? This will clear all your data including emergency contacts.')) {
      // Clear all data from localStorage
      localStorage.removeItem('userData');
      localStorage.removeItem('emergencyContacts');
      localStorage.removeItem('messageHistory');
      
      // Reset all state
      setUserData(null);
      setIsRegistered(false);
      setIsGuest(false);
      setShowLogin(true); // Show login page after logout
      setEmergencyContacts([]);
      setMessageHistory([]);
      
      // Close all modals
      setContactsModalOpen(false);
      setLocationModalOpen(false);
      setFakeCallModalOpen(false);
      setSafetyTipsModalOpen(false);
      setLiveLocationModalOpen(false);
    }
  };
  
  // Feature card click handlers
  const handleContactsClick = () => setContactsModalOpen(true);
  const handleLocationClick = () => setLocationModalOpen(true);
  const handleFakeCallClick = () => setFakeCallModalOpen(true);
  const handleSafetyTipsClick = () => setSafetyTipsModalOpen(true);
  const handleLiveLocationClick = () => setLiveLocationModalOpen(true);
  
  // Add contact handler with duplicate check
  const addContact = (newContact) => {
    // Check if phone number already exists
    const isDuplicate = emergencyContacts.some(
      contact => contact.phone === newContact.phone
    );
    
    if (isDuplicate) {
      alert(`Contact with phone number ${newContact.phone} already exists!`);
      return false;
    }
    
    const updatedContacts = [...emergencyContacts, newContact];
    setEmergencyContacts(updatedContacts);
    
    // Confirm storage
    try {
      localStorage.setItem('emergencyContacts', JSON.stringify(updatedContacts));
      alert(`Contact ${newContact.name} saved successfully!`);
      return true;
    } catch (error) {
      alert(`Error saving contact: ${error.message}`);
      return false;
    }
  };
  
  // Delete contact handler with confirmation
  const deleteContact = (index) => {
    const contactToDelete = emergencyContacts[index];
    if (window.confirm(`Are you sure you want to delete ${contactToDelete.name}?`)) {
      const updatedContacts = [...emergencyContacts];
      updatedContacts.splice(index, 1);
      setEmergencyContacts(updatedContacts);
      
      // Confirm deletion
      try {
        localStorage.setItem('emergencyContacts', JSON.stringify(updatedContacts));
        alert(`Contact deleted successfully!`);
      } catch (error) {
        alert(`Error deleting contact: ${error.message}`);
      }
    }
  };
  
  // Function to add a message to history
  const addMessageToHistory = (message, isUpdate = false) => {
    if (isUpdate) {
      // Update an existing message (for delivery status updates)
      setMessageHistory(prev => 
        prev.map(msg => 
          msg.id === message.id ? message : msg
        )
      );
    } else {
      // Add a new message
      setMessageHistory(prev => [message, ...prev]);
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
  
  // Function to send SMS
  const sendSMS = (phoneNumber, message) => {
    // Format phone number (remove any non-digit characters)
    const formattedPhone = phoneNumber.replace(/\D/g, '');
    
    // In a real app, this would use an SMS API like Twilio, Nexmo, etc.
    // For demo purposes, we'll use the SMS URI scheme which works on mobile devices
    const smsUrl = `sms:${formattedPhone}?body=${encodeURIComponent(message)}`;
    
    // Open SMS app with pre-filled message
    window.open(smsUrl, '_blank');
    
    return true; // Return success for demo purposes
  };

  // SOS alert handler
  const handleSOS = (videoBlob) => {
    if (emergencyContacts.length === 0) {
      alert('Please add emergency contacts first.');
      return;
    }
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const latitude = position.coords.latitude;
          const longitude = position.coords.longitude;
          
          // Create Google Maps link with coordinates
          const mapsUrl = `https://www.google.com/maps?q=${latitude},${longitude}`;
          
          // In a real app, this would send SMS with location link
          // For demo purposes, we'll show what would be sent
          const message = `SOS EMERGENCY: I need immediate help! My current location: ${mapsUrl}${videoBlob ? ' (Video evidence attached)' : ''}`;
          
          // Create a list of contacts who would receive the message
          let contactsList = '';
          emergencyContacts.forEach(contact => {
            contactsList += `- ${contact.name}: ${contact.phone}\n`;
          });
          
          // Add to message history with pending status
          const messageId = Date.now().toString();
          const pendingMessage = {
            id: messageId,
            type: 'sos',
            content: message,
            timestamp: new Date().toISOString(),
            recipients: emergencyContacts,
            delivered: false,
            whatsappSent: false,
            smsSent: false
          };
          
          setMessageHistory(prev => [pendingMessage, ...prev]);
          
          // Ask user to choose message method
          const choice = prompt(`Send SOS ALERT to your emergency contacts:\n\n${contactsList}\n\nMessage: "${message}"\n\nChoose sending method:\n1. SMS\n2. WhatsApp\n3. Both\n4. Cancel (Simulate only)\n\nEnter 1, 2, 3, or 4:`);
          
          switch(choice) {
            case "1": // SMS only
              // Send SMS to each contact
              emergencyContacts.forEach(contact => {
                sendSMS(contact.phone, message);
              });
              
              // Update message to show SMS was used
              setTimeout(() => {
                setMessageHistory(prev => 
                  prev.map(msg => 
                    msg.id === messageId 
                      ? {...msg, delivered: true, smsSent: true} 
                      : msg
                  )
                );
              }, 1000);
              break;
              
            case "2": // WhatsApp only
              // Open WhatsApp for each contact
              emergencyContacts.forEach(contact => {
                openWhatsApp(contact.phone, message);
              });
              
              // Update message to show WhatsApp was used
              setTimeout(() => {
                setMessageHistory(prev => 
                  prev.map(msg => 
                    msg.id === messageId 
                      ? {...msg, delivered: true, whatsappSent: true} 
                      : msg
                  )
                );
              }, 1000);
              break;
              
            case "3": // Both SMS and WhatsApp
              // Send both SMS and WhatsApp to each contact
              emergencyContacts.forEach(contact => {
                sendSMS(contact.phone, message);
                openWhatsApp(contact.phone, message);
              });
              
              // Update message to show both were used
              setTimeout(() => {
                setMessageHistory(prev => 
                  prev.map(msg => 
                    msg.id === messageId 
                      ? {...msg, delivered: true, whatsappSent: true, smsSent: true} 
                      : msg
                  )
                );
              }, 1000);
              break;
              
            default: // Cancel or invalid input - simulate only
              alert(`Sending SOS ALERT to your emergency contacts:\n\n${contactsList}\n\nMessage: "${message}"\n\nNOTE: This is a simulation. In a real app, this would send actual messages.`);
              
              // Simulate message delivery after a delay
              setTimeout(() => {
                setMessageHistory(prev => 
                  prev.map(msg => 
                    msg.id === messageId 
                      ? {...msg, delivered: true} 
                      : msg
                  )
                );
              }, 3000); // 3 second delay to simulate message delivery
          }
        },
        (error) => {
          const message = `SOS EMERGENCY: I need immediate help! (Location unavailable)`;
          
          // Create a list of contacts who would receive the message
          let contactsList = '';
          emergencyContacts.forEach(contact => {
            contactsList += `- ${contact.name}: ${contact.phone}\n`;
          });
          
          // Add to message history with pending status
          const messageId = Date.now().toString();
          const pendingMessage = {
            id: messageId,
            type: 'sos',
            content: message,
            timestamp: new Date().toISOString(),
            recipients: emergencyContacts,
            delivered: false,
            whatsappSent: false,
            smsSent: false
          };
          
          setMessageHistory(prev => [pendingMessage, ...prev]);
          
          // Ask user to choose message method
          const choice = prompt(`Send SOS ALERT to your emergency contacts:\n\n${contactsList}\n\nMessage: "${message}"\n\nChoose sending method:\n1. SMS\n2. WhatsApp\n3. Both\n4. Cancel (Simulate only)\n\nEnter 1, 2, 3, or 4:`);
          
          switch(choice) {
            case "1": // SMS only
              // Send SMS to each contact
              emergencyContacts.forEach(contact => {
                sendSMS(contact.phone, message);
              });
              
              // Update message to show SMS was used
              setTimeout(() => {
                setMessageHistory(prev => 
                  prev.map(msg => 
                    msg.id === messageId 
                      ? {...msg, delivered: true, smsSent: true} 
                      : msg
                  )
                );
              }, 1000);
              break;
              
            case "2": // WhatsApp only
              // Open WhatsApp for each contact
              emergencyContacts.forEach(contact => {
                openWhatsApp(contact.phone, message);
              });
              
              // Update message to show WhatsApp was used
              setTimeout(() => {
                setMessageHistory(prev => 
                  prev.map(msg => 
                    msg.id === messageId 
                      ? {...msg, delivered: true, whatsappSent: true} 
                      : msg
                  )
                );
              }, 1000);
              break;
              
            case "3": // Both SMS and WhatsApp
              // Send both SMS and WhatsApp to each contact
              emergencyContacts.forEach(contact => {
                sendSMS(contact.phone, message);
                openWhatsApp(contact.phone, message);
              });
              
              // Update message to show both were used
              setTimeout(() => {
                setMessageHistory(prev => 
                  prev.map(msg => 
                    msg.id === messageId 
                      ? {...msg, delivered: true, whatsappSent: true, smsSent: true} 
                      : msg
                  )
                );
              }, 1000);
              break;
              
            default: // Cancel or invalid input - simulate only
              alert(`Sending SOS ALERT to your emergency contacts:\n\n${contactsList}\n\nMessage: "${message}"\n\nNOTE: This is a simulation. In a real app, this would send actual messages.`);
              
              // Simulate message delivery after a delay
              setTimeout(() => {
                setMessageHistory(prev => 
                  prev.map(msg => 
                    msg.id === messageId 
                      ? {...msg, delivered: true} 
                      : msg
                  )
                );
              }, 3000); // 3 second delay to simulate message delivery
          }
          
          alert(`Error getting location: ${error.message}. SOS alert sent without location.`);
        }
      );
    } else {
      const message = `SOS EMERGENCY: I need immediate help! (Location unavailable)`;
      
      // Create a list of contacts who would receive the message
      let contactsList = '';
      emergencyContacts.forEach(contact => {
        contactsList += `- ${contact.name}: ${contact.phone}\n`;
      });
      
      // Add to message history with pending status
      const messageId = Date.now().toString();
      const pendingMessage = {
        id: messageId,
        type: 'sos',
        content: message,
        timestamp: new Date().toISOString(),
        recipients: emergencyContacts,
        delivered: false,
        whatsappSent: false
      };
      
      setMessageHistory(prev => [pendingMessage, ...prev]);
      
      // Ask if user wants to send via WhatsApp
      if (window.confirm(`Send SOS ALERT to your emergency contacts:\n\n${contactsList}\n\nMessage: "${message}"\n\nClick OK to open WhatsApp for each contact, or Cancel to just simulate sending.`)) {
        // Open WhatsApp for each contact
        emergencyContacts.forEach(contact => {
          openWhatsApp(contact.phone, message);
        });
        
        // Update message to show WhatsApp was used
        setTimeout(() => {
          setMessageHistory(prev => 
            prev.map(msg => 
              msg.id === messageId 
                ? {...msg, delivered: true, whatsappSent: true} 
                : msg
            )
          );
        }, 1000);
      } else {
        alert(`Sending SOS ALERT to your emergency contacts:\n\n${contactsList}\n\nMessage: "${message}"\n\nNOTE: This is a simulation. In a real app, this would send actual SMS messages.`);
        
        // Simulate message delivery after a delay
        setTimeout(() => {
          setMessageHistory(prev => 
            prev.map(msg => 
              msg.id === messageId 
                ? {...msg, delivered: true} 
                : msg
            )
          );
        }, 3000); // 3 second delay to simulate message delivery
      }
    }
  };
  
  // Show login or registration page if not registered
  if (!isRegistered) {
    if (showLogin) {
      return <LoginPage onLogin={handleLogin} onSwitchToRegister={handleSwitchToRegister} />;
    } else {
      return <RegisterPage onRegister={handleRegister} onSkip={handleSkipRegistration} onSwitchToLogin={handleSwitchToLogin} />;
    }
  }
  
  return (
    <Routes>
      {/* Tracking page route - accessible without authentication */}
      <Route path="/track/:sessionId" element={<TrackerPage />} />
      
      {/* Main app route */}
      <Route path="/*" element={
        <div className="app-container">
          <div className="main-content">
            <Header userName={userData?.name} isGuest={isGuest} onLogout={handleLogout} />
        
        <main>
          <SOSButton onSOS={handleSOS} />

          <VideoRecorder />

          <section className="features-section">
            <FeatureCard 
              icon="address-book" 
              title="Emergency Contacts" 
              description="Add and manage trusted contacts" 
              onClick={handleContactsClick} 
            />
            <FeatureCard 
              icon="map-marker-alt" 
              title="Share Location" 
              description="Share your real-time location" 
              onClick={handleLocationClick} 
            />
            <FeatureCard 
              icon="map-marker-alt" 
              title="Live Location Tracking" 
              description="Share live location with auto-updates" 
              onClick={handleLiveLocationClick} 
            />
            <FeatureCard 
              icon="phone" 
              title="Fake Call" 
              description="Receive a fake call to escape situations" 
              onClick={handleFakeCallClick} 
            />
            <FeatureCard 
              icon="lightbulb" 
              title="Safety Tips" 
              description="Learn essential safety practices" 
              onClick={handleSafetyTipsClick} 
            />
          </section>
          
          {/* Emergency Helpline Numbers */}
          <section className="helpline-section">
            <h3 className="helpline-title">Emergency Helpline Numbers</h3>
            <div className="helpline-grid">
              <div className="helpline-card">
                <div className="helpline-icon">🚨</div>
                <h4>Police Emergency</h4>
                <a href="tel:100" className="helpline-number">100</a>
                <p className="helpline-desc">24/7 Police Emergency</p>
              </div>
              
              <div className="helpline-card">
                <div className="helpline-icon">👮‍♀️</div>
                <h4>Women Helpline</h4>
                <a href="tel:1091" className="helpline-number">1091</a>
                <p className="helpline-desc">Women in Distress</p>
              </div>
              
              <div className="helpline-card">
                <div className="helpline-icon">🆘</div>
                <h4>National Emergency</h4>
                <a href="tel:112" className="helpline-number">112</a>
                <p className="helpline-desc">Single Emergency Number</p>
              </div>
              
              <div className="helpline-card">
                <div className="helpline-icon">💜</div>
                <h4>Domestic Violence</h4>
                <a href="tel:181" className="helpline-number">181</a>
                <p className="helpline-desc">Women's Helpline (24x7)</p>
              </div>
            </div>
          </section>
        </main>
        
        <footer>
          <p>&copy; 2023 SafeHer - Women Safety App</p>
        </footer>
      </div>
      
      {/* Modals */}
      <ContactsModal 
        isOpen={contactsModalOpen} 
        onClose={() => setContactsModalOpen(false)} 
        contacts={emergencyContacts}
        onAddContact={addContact}
        onDeleteContact={deleteContact}
        messageHistory={messageHistory}
      />
      
      <LocationModal 
        isOpen={locationModalOpen} 
        onClose={() => setLocationModalOpen(false)} 
        contacts={emergencyContacts}
        onSendMessage={addMessageToHistory}
      />
      
      <FakeCallModal 
        isOpen={fakeCallModalOpen} 
        onClose={() => setFakeCallModalOpen(false)} 
      />
      
      <SafetyTipsModal 
        isOpen={safetyTipsModalOpen} 
        onClose={() => setSafetyTipsModalOpen(false)} 
      />
      
      <LiveLocationShare 
        isOpen={liveLocationModalOpen} 
        onClose={() => setLiveLocationModalOpen(false)} 
        contacts={emergencyContacts}
        onSendMessage={addMessageToHistory}
      />
      
      {/* Voice Features */}
      <VoiceCommandButton 
        onSOS={handleSOS}
        onOpenContacts={handleContactsClick}
        onOpenLocation={handleLocationClick}
        onOpenFakeCall={handleFakeCallClick}
        onOpenSafetyTips={handleSafetyTipsClick}
      />
      
      <VoiceRecorder />
    </div>
      } />
    </Routes>
  );
}

export default App;
