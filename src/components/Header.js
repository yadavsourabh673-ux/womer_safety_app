import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

const Header = ({ userName, isGuest, onLogout }) => {
  return (
    <header className="app-header">
      <div className="header-content">
        <div className="header-logo">
          <div className="logo-icon">
            <FontAwesomeIcon icon="shield-alt" />
          </div>
          <div className="header-text">
            <h1>SafeHer</h1>
            <p>Your Personal Safety Companion</p>
          </div>
        </div>
        <div className="header-right">
          {userName && !isGuest && (
            <div className="user-welcome">
              <span className="welcome-text">Welcome,</span>
              <span className="user-name">{userName.split(' ')[0]}</span>
            </div>
          )}
          {isGuest && (
            <div className="guest-badge">
              <span>Guest Mode</span>
            </div>
          )}
          {onLogout && (
            <button className="logout-btn" onClick={onLogout} title="Logout">
              <FontAwesomeIcon icon="arrow-right" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;