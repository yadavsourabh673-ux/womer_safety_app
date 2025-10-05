import React, { useState, useEffect, useRef } from 'react';
import '../styles/LiveLocationShare.css';

const LiveLocationShare = ({ isOpen, onClose, contacts, onSendMessage }) => {
  // State management
  const [isSharing, setIsSharing] = useState(false);
  const [location, setLocation] = useState(null);
  const [address, setAddress] = useState('Fetching address...');
  const [speed, setSpeed] = useState(0);
  const [battery, setBattery] = useState(100);
  const [error, setError] = useState(null);
  const [shareLink, setShareLink] = useState('');
  const [sessionId, setSessionId] = useState('');
  const [startTime, setStartTime] = useState(null);
  const [duration, setDuration] = useState('00:00:00');
  const [locationHistory, setLocationHistory] = useState([]);
  const [linkCopied, setLinkCopied] = useState(false);
  
  // Refs for intervals and watchers
  const watchIdRef = useRef(null);
  const durationIntervalRef = useRef(null);
  const batteryIntervalRef = useRef(null);

  // Initialize battery API
  useEffect(() => {
    if ('getBattery' in navigator) {
      navigator.getBattery().then((batteryManager) => {
        setBattery(Math.round(batteryManager.level * 100));
        
        batteryManager.addEventListener('levelchange', () => {
          setBattery(Math.round(batteryManager.level * 100));
        });
      });
    }
  }, []);

  // Update duration timer
  useEffect(() => {
    if (isSharing && startTime) {
      durationIntervalRef.current = setInterval(() => {
        const elapsed = Date.now() - startTime;
        const hours = Math.floor(elapsed / 3600000);
        const minutes = Math.floor((elapsed % 3600000) / 60000);
        const seconds = Math.floor((elapsed % 60000) / 1000);
        setDuration(
          `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
        );
      }, 1000);
    }
    
    return () => {
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
      }
    };
  }, [isSharing, startTime]);

  // Reverse geocoding to get address from coordinates
  const getAddressFromCoords = async (lat, lng) => {
    try {
      // Using OpenStreetMap Nominatim API (free, no API key required)
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
      );
      const data = await response.json();
      
      if (data && data.display_name) {
        setAddress(data.display_name);
      } else {
        setAddress(`${lat.toFixed(6)}, ${lng.toFixed(6)}`);
      }
    } catch (error) {
      console.error('Error fetching address:', error);
      setAddress(`${lat.toFixed(6)}, ${lng.toFixed(6)}`);
    }
  };

  // Start live location sharing
  const startSharing = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      return;
    }

    if (contacts.length === 0) {
      alert('Please add emergency contacts first before sharing location.');
      return;
    }

    // Generate unique session ID
    const newSessionId = `live-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    setSessionId(newSessionId);
    setStartTime(Date.now());
    setIsSharing(true);
    setError(null);
    setLocationHistory([]);

    // Generate shareable link
    const baseUrl = window.location.origin;
    const link = `${baseUrl}/track/${newSessionId}`;
    setShareLink(link);

    // Store session data in localStorage
    const sessionData = {
      id: newSessionId,
      startTime: Date.now(),
      active: true,
      contacts: contacts,
      locations: []
    };
    localStorage.setItem(`liveLocation_${newSessionId}`, JSON.stringify(sessionData));

    // Start watching position with high accuracy
    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const newLocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: Date.now()
        };

        setLocation(newLocation);
        setSpeed(position.coords.speed ? (position.coords.speed * 3.6).toFixed(1) : 0); // Convert m/s to km/h
        
        // Add to location history
        setLocationHistory(prev => {
          const updated = [...prev, newLocation];
          // Keep only last 100 locations to prevent memory issues
          return updated.slice(-100);
        });

        // Update session data in localStorage
        const sessionData = JSON.parse(localStorage.getItem(`liveLocation_${newSessionId}`) || '{}');
        sessionData.locations = sessionData.locations || [];
        sessionData.locations.push(newLocation);
        sessionData.lastUpdate = Date.now();
        localStorage.setItem(`liveLocation_${newSessionId}`, JSON.stringify(sessionData));

        // Get address for first location
        if (!address || address === 'Fetching address...') {
          getAddressFromCoords(newLocation.latitude, newLocation.longitude);
        }

        setError(null);
      },
      (error) => {
        console.error('Geolocation error:', error);
        setError(`Error: ${error.message}`);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );

    // Send initial notification to contacts
    sendLocationToContacts(link, true);
  };

  // Stop live location sharing
  const stopSharing = () => {
    if (watchIdRef.current) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }

    if (durationIntervalRef.current) {
      clearInterval(durationIntervalRef.current);
      durationIntervalRef.current = null;
    }

    // Mark session as inactive
    if (sessionId) {
      const sessionData = JSON.parse(localStorage.getItem(`liveLocation_${sessionId}`) || '{}');
      sessionData.active = false;
      sessionData.endTime = Date.now();
      localStorage.setItem(`liveLocation_${sessionId}`, JSON.stringify(sessionData));
    }

    setIsSharing(false);
    
    // Send stop notification to contacts
    if (contacts.length > 0) {
      const message = `Live location sharing has been stopped. Total duration: ${duration}`;
      sendStopNotification(message);
    }
  };

  // Send location link to contacts
  const sendLocationToContacts = (link, isInitial = false) => {
    const message = isInitial
      ? `🚨 LIVE LOCATION SHARING STARTED\n\nI'm sharing my live location with you. Click the link below to track me in real-time:\n\n${link}\n\nThis link will update automatically with my current location, speed, and battery level.\n\nStay updated!`
      : `📍 Location Update: ${link}`;

    // Ask user how to share
    const shareMethod = window.confirm(
      `Share live location link with your emergency contacts?\n\n${contacts.map(c => `- ${c.name}: ${c.phone}`).join('\n')}\n\nClick OK to share via WhatsApp, or Cancel to copy link only.`
    );

    if (shareMethod) {
      // Share via WhatsApp
      contacts.forEach(contact => {
        const formattedPhone = contact.phone.replace(/\D/g, '');
        const whatsappUrl = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, '_blank');
      });
    }

    // Record in message history
    if (onSendMessage) {
      const messageRecord = {
        id: Date.now().toString(),
        type: 'live-location',
        content: message,
        link: link,
        timestamp: new Date().toISOString(),
        recipients: contacts,
        delivered: true,
        sessionId: sessionId
      };
      onSendMessage(messageRecord);
    }
  };

  // Send stop notification
  const sendStopNotification = (message) => {
    if (onSendMessage) {
      const messageRecord = {
        id: Date.now().toString(),
        type: 'live-location-stop',
        content: message,
        timestamp: new Date().toISOString(),
        recipients: contacts,
        delivered: true,
        sessionId: sessionId
      };
      onSendMessage(messageRecord);
    }
  };

  // Copy link to clipboard
  const copyLink = () => {
    navigator.clipboard.writeText(shareLink).then(() => {
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 3000);
    }).catch(err => {
      console.error('Failed to copy link:', err);
      alert('Failed to copy link. Please copy manually.');
    });
  };

  // Open link in new tab
  const openLink = () => {
    window.open(shareLink, '_blank');
  };

  // Share via SMS (opens default SMS app)
  const shareViaSMS = () => {
    const message = `🚨 LIVE LOCATION: Track me in real-time at ${shareLink}`;
    const smsUrl = `sms:?body=${encodeURIComponent(message)}`;
    window.location.href = smsUrl;
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      // Store ref values in variables for cleanup to avoid stale closure issues
      const watchId = watchIdRef.current;
      const durationInterval = durationIntervalRef.current;
      // eslint-disable-next-line react-hooks/exhaustive-deps
      const batteryInterval = batteryIntervalRef.current;
      
      if (watchId) {
        navigator.geolocation.clearWatch(watchId);
      }
      if (durationInterval) {
        clearInterval(durationInterval);
      }
      if (batteryInterval) {
        clearInterval(batteryInterval);
      }
    };
  }, []);

  if (!isOpen) return null;

  return (
    <div className="live-location-overlay">
      <div className="live-location-modal">
        {/* Header */}
        <div className="live-location-header">
          <h2>
            {isSharing ? '🔴 Live Location Sharing' : '📍 Share Live Location'}
          </h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        {/* Content */}
        <div className="live-location-content">
          {/* Status Section */}
          <div className={`status-section ${isSharing ? 'active' : ''}`}>
            {isSharing ? (
              <>
                <div className="status-indicator">
                  <span className="pulse-dot"></span>
                  <span className="status-text">Sharing Active</span>
                </div>
                <div className="duration-display">
                  <span className="duration-label">Duration:</span>
                  <span className="duration-time">{duration}</span>
                </div>
              </>
            ) : (
              <div className="status-inactive">
                <span>📍</span>
                <p>Start sharing your live location with emergency contacts</p>
              </div>
            )}
          </div>

          {/* Location Info */}
          {location && isSharing && (
            <div className="location-info">
              <div className="info-grid">
                <div className="info-item">
                  <span className="info-icon">📍</span>
                  <div className="info-details">
                    <span className="info-label">Location</span>
                    <span className="info-value">{address}</span>
                  </div>
                </div>

                <div className="info-item">
                  <span className="info-icon">🗺️</span>
                  <div className="info-details">
                    <span className="info-label">Coordinates</span>
                    <span className="info-value">
                      {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
                    </span>
                  </div>
                </div>

                <div className="info-item">
                  <span className="info-icon">⚡</span>
                  <div className="info-details">
                    <span className="info-label">Speed</span>
                    <span className="info-value">{speed} km/h</span>
                  </div>
                </div>

                <div className="info-item">
                  <span className="info-icon">🔋</span>
                  <div className="info-details">
                    <span className="info-label">Battery</span>
                    <span className="info-value">{battery}%</span>
                  </div>
                </div>

                <div className="info-item">
                  <span className="info-icon">🎯</span>
                  <div className="info-details">
                    <span className="info-label">Accuracy</span>
                    <span className="info-value">±{location.accuracy?.toFixed(0) || 'N/A'}m</span>
                  </div>
                </div>

                <div className="info-item">
                  <span className="info-icon">📊</span>
                  <div className="info-details">
                    <span className="info-label">Updates</span>
                    <span className="info-value">{locationHistory.length}</span>
                  </div>
                </div>
              </div>

              {/* Map Preview */}
              <div className="map-preview">
                <iframe
                  title="Location Map"
                  width="100%"
                  height="200"
                  frameBorder="0"
                  style={{ border: 0 }}
                  src={`https://www.google.com/maps?q=${location.latitude},${location.longitude}&output=embed`}
                  allowFullScreen
                ></iframe>
              </div>
            </div>
          )}

          {/* Share Link Section */}
          {isSharing && shareLink && (
            <div className="share-link-section">
              <h3>📤 Share This Link</h3>
              <div className="link-container">
                <input
                  type="text"
                  value={shareLink}
                  readOnly
                  className="link-input"
                />
                <button
                  className={`copy-btn ${linkCopied ? 'copied' : ''}`}
                  onClick={copyLink}
                >
                  {linkCopied ? '✓ Copied!' : '📋 Copy'}
                </button>
              </div>

              <div className="share-buttons">
                <button className="share-btn whatsapp" onClick={() => sendLocationToContacts(shareLink)}>
                  <span>💬</span> WhatsApp
                </button>
                <button className="share-btn sms" onClick={shareViaSMS}>
                  <span>📱</span> SMS
                </button>
                <button className="share-btn open" onClick={openLink}>
                  <span>🔗</span> Open Link
                </button>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="error-message">
              <span>⚠️</span>
              <p>{error}</p>
            </div>
          )}

          {/* Info Message */}
          {!isSharing && (
            <div className="info-message">
              <h4>ℹ️ How it works:</h4>
              <ul>
                <li>Click "Start Sharing" to begin live location tracking</li>
                <li>A unique link will be generated and shared with your contacts</li>
                <li>Your location updates automatically every few seconds</li>
                <li>Contacts can see your real-time location, speed, and battery</li>
                <li>Click "Stop Sharing" when you're safe</li>
              </ul>
              <p className="privacy-note">
                🔒 <strong>Privacy:</strong> Only people with the link can track you. 
                The link becomes inactive when you stop sharing.
              </p>
            </div>
          )}

          {/* Contacts List */}
          {contacts.length > 0 && (
            <div className="contacts-list">
              <h4>👥 Will be shared with:</h4>
              <div className="contacts-grid">
                {contacts.map((contact, index) => (
                  <div key={index} className="contact-chip">
                    <span className="contact-icon">👤</span>
                    <span className="contact-name">{contact.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {contacts.length === 0 && (
            <div className="no-contacts-warning">
              <span>⚠️</span>
              <p>No emergency contacts added. Please add contacts first.</p>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="live-location-footer">
          {!isSharing ? (
            <button
              className="action-btn start-btn"
              onClick={startSharing}
              disabled={contacts.length === 0}
            >
              <span>▶️</span> Start Sharing
            </button>
          ) : (
            <button
              className="action-btn stop-btn"
              onClick={stopSharing}
            >
              <span>⏹️</span> Stop Sharing
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default LiveLocationShare;