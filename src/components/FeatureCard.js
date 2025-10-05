import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

const FeatureCard = ({ icon, title, description, onClick }) => {
  return (
    <div className="feature-card" onClick={onClick}>
      <FontAwesomeIcon icon={icon} />
      <h3>{title}</h3>
      <div>{description}</div>
    </div>
  );
};

export default FeatureCard;