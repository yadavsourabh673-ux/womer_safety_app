import React from 'react';
import Modal from './Modal';

const SafetyTipsModal = ({ isOpen, onClose }) => {
  const safetyTips = [
    {
      title: 'Be Aware of Your Surroundings',
      content: 'Always stay alert and aware of your environment, especially in unfamiliar areas.'
    },
    {
      title: 'Share Your Location',
      content: 'Let trusted friends or family know your whereabouts when traveling alone.'
    },
    {
      title: 'Trust Your Instincts',
      content: 'If something feels wrong, trust your gut feeling and remove yourself from the situation.'
    },
    {
      title: 'Stay in Well-Lit Areas',
      content: 'Avoid poorly lit streets and shortcuts through isolated areas, especially at night.'
    },
    {
      title: 'Keep Emergency Numbers Handy',
      content: 'Save important emergency numbers for quick access.'
    }
  ];
  
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Safety Tips">
      <div className="tips-container">
        {safetyTips.map((tip, index) => (
          <div key={index} className="tip">
            <h3>{tip.title}</h3>
            <p>{tip.content}</p>
          </div>
        ))}
      </div>
    </Modal>
  );
};

export default SafetyTipsModal;