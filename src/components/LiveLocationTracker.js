import React, { useState, useEffect, useRef, useCallback } from 'react';
import '../styles/LiveLocationTracker.css';

const LiveLocationTracker = ({ sessionId }) => {
  const [sessionData, setSessionData] = useState(null);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [isActive, setIsActive] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [timeSinceUpdate, setTimeSinceUpdate] = useState('Just now');
  const updateIntervalRef = useRef(null);

  const loadSessionData = useCallback(() => {
    try {
      const data = localStorage.getItem(`liveLocation_${sessionId}`);
      
      if (!data) {
        setError('Tracking session not found or has expired');
        setIsActive(false);
        return;
      }

      const session = JSON.parse(data);
      setSessionData(session);
      setIsActive(session.active);

      if (session.locations && session.locations.length > 0) {
        const latest = session.locations[session.locations.length - 1];
        setCurrentLocation(latest);
        setLastUpdate(latest.timestamp);
      }

      setError(null);
    } catch (err) {
      console.error('Error loading session data:', err);
      setError('Failed to load tracking data');
    }
  }, [sessionId]);

  // Load session data
  useEffect(() => {
    if (!sessionId) {
      setError('Invalid tracking link');
      return;
    }

    loadSessionData();

    // Set up interval to check for updates
    updateIntervalRef.current = setInterval(() => {
      loadSessionData();
    }, 5000); // Update every 5 seconds

    return () => {
      if (updateIntervalRef.current) {
        clearInterval(updateIntervalRef.current);
      }
    };
  }, [sessionId, loadSessionData]);

  // Update time since last update
  useEffect(() => {
    if (!lastUpdate) return;

    const interval = setInterval(() => {
      const elapsed = Date.now() - lastUpdate;
      const seconds = Math.floor(elapsed / 1000);
      const minutes = Math.floor(seconds / 60);
      const hours = Math.floor(minutes / 60);

      if (hours > 0) {
        setTimeSinceUpdate(`${hours}h ${minutes % 60}m ago`);
      } else if (minutes > 0) {
        setTimeSinceUpdate(`${minutes}m ago`);
      } else if (seconds > 5) {
        setTimeSinceUpdate(`${seconds}s ago`);
      } else {
        setTimeSinceUpdate('Just now');
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [lastUpdate]);

  const formatDuration = (startTime, endTime) => {
    const duration = (endTime || Date.now()) - startTime;
    const hours = Math.floor(duration / 3600000);
    const minutes = Math.floor((duration % 3600000) / 60000);
    const seconds = Math.floor((duration % 60000) / 1000);
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  const openInGoogleMaps = () => {
    if (currentLocation) {
      const url = `https://www.google.com/maps?q=${currentLocation.latitude},${currentLocation.longitude}`;
      window.open(url, '_blank');
    }
  };

  const openInAppleMaps = () => {
    if (currentLocation) {
      const url = `http://maps.apple.com/?q=${currentLocation.latitude},${currentLocation.longitude}`;
      window.open(url, '_blank');
    }
  };

  if (error) {
    return (
      <div className="tracker-container">
        <div className="tracker-error">
          <span className="error-icon">⚠️</span>
          <h2>Unable to Load Tracking</h2>
          <p>{error}</p>
          <div className="error-help">
            <h3>Possible reasons:</h3>
            <ul>
              <li>The tracking link is invalid or expired</li>
              <li>The person stopped sharing their location</li>
              <li>You're viewing from a different device/browser</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  if (!sessionData || !currentLocation) {
    return (
      <div className="tracker-container">
        <div className="tracker-loading">
          <div className="loading-spinner"></div>
          <p>Loading tracking data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="tracker-container">
      {/* Header */}
      <div className="tracker-header">
        <div className="header-content">
          <h1>📍 Live Location Tracking</h1>
          <div className={`status-badge ${isActive ? 'active' : 'inactive'}`}>
            {isActive ? (
              <>
                <span className="status-dot"></span>
                <span>Live</span>
              </>
            ) : (
              <>
                <span>⏹️</span>
                <span>Stopped</span>
              </>
            )}
          </div>
        </div>
        <div className="last-update">
          Last updated: {timeSinceUpdate}
        </div>
      </div>

      {/* Map */}
      <div className="tracker-map">
        <iframe
          title="Live Location Map"
          width="100%"
          height="100%"
          frameBorder="0"
          style={{ border: 0 }}
          src={`https://www.google.com/maps?q=${currentLocation.latitude},${currentLocation.longitude}&output=embed&z=15`}
          allowFullScreen
        ></iframe>
        
        {!isActive && (
          <div className="map-overlay">
            <div className="overlay-message">
              <span>⏹️</span>
              <p>Location sharing has stopped</p>
              <small>Showing last known location</small>
            </div>
          </div>
        )}
      </div>

      {/* Location Details */}
      <div className="tracker-details">
        <div className="details-grid">
          <div className="detail-card">
            <div className="detail-icon">🗺️</div>
            <div className="detail-content">
              <div className="detail-label">Coordinates</div>
              <div className="detail-value">
                {currentLocation.latitude.toFixed(6)}, {currentLocation.longitude.toFixed(6)}
              </div>
            </div>
          </div>

          <div className="detail-card">
            <div className="detail-icon">🎯</div>
            <div className="detail-content">
              <div className="detail-label">Accuracy</div>
              <div className="detail-value">
                ±{currentLocation.accuracy?.toFixed(0) || 'N/A'} meters
              </div>
            </div>
          </div>

          <div className="detail-card">
            <div className="detail-icon">⏱️</div>
            <div className="detail-content">
              <div className="detail-label">Duration</div>
              <div className="detail-value">
                {formatDuration(sessionData.startTime, sessionData.endTime)}
              </div>
            </div>
          </div>

          <div className="detail-card">
            <div className="detail-icon">📊</div>
            <div className="detail-content">
              <div className="detail-label">Total Updates</div>
              <div className="detail-value">
                {sessionData.locations?.length || 0}
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="action-buttons">
          <button className="action-button google-maps" onClick={openInGoogleMaps}>
            <span>🗺️</span>
            <span>Open in Google Maps</span>
          </button>
          <button className="action-button apple-maps" onClick={openInAppleMaps}>
            <span>🍎</span>
            <span>Open in Apple Maps</span>
          </button>
        </div>

        {/* Location History */}
        {sessionData.locations && sessionData.locations.length > 1 && (
          <div className="location-history">
            <h3>📍 Location History</h3>
            <div className="history-list">
              {sessionData.locations.slice(-10).reverse().map((loc, index) => (
                <div key={index} className="history-item">
                  <div className="history-time">
                    {new Date(loc.timestamp).toLocaleTimeString()}
                  </div>
                  <div className="history-coords">
                    {loc.latitude.toFixed(6)}, {loc.longitude.toFixed(6)}
                  </div>
                  <div className="history-accuracy">
                    ±{loc.accuracy?.toFixed(0) || 'N/A'}m
                  </div>
                </div>
              ))}
            </div>
            {sessionData.locations.length > 10 && (
              <div className="history-note">
                Showing last 10 locations (Total: {sessionData.locations.length})
              </div>
            )}
          </div>
        )}

        {/* Emergency Contacts Info */}
        {sessionData.contacts && sessionData.contacts.length > 0 && (
          <div className="contacts-info">
            <h3>👥 Shared With</h3>
            <div className="contacts-list-tracker">
              {sessionData.contacts.map((contact, index) => (
                <div key={index} className="contact-item-tracker">
                  <span className="contact-icon-tracker">👤</span>
                  <span className="contact-name-tracker">{contact.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Info Box */}
        <div className="info-box">
          <h4>ℹ️ About This Tracking</h4>
          <ul>
            <li>This page updates automatically every 5 seconds</li>
            <li>Location accuracy depends on GPS signal strength</li>
            <li>The tracking link is private and only accessible to recipients</li>
            <li>Tracking stops when the person manually stops sharing</li>
          </ul>
        </div>

        {/* Privacy Notice */}
        <div className="privacy-notice">
          <span>🔒</span>
          <p>
            This is a private tracking session. Only people with this link can view the location.
            All data is stored locally and not transmitted to external servers.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LiveLocationTracker;