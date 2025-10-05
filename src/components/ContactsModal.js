import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

const ContactsModal = ({ isOpen, onClose, contacts, onAddContact, onDeleteContact, messageHistory }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  
  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setName('');
      setPhone('');
      setError('');
    }
  }, [isOpen]);
  
  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validate phone number
    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(phone)) {
      setError('Please enter a valid 10-digit phone number');
      return;
    }
    
    // If contact is added successfully, reset form
    const success = onAddContact({ name, phone });
    if (success !== false) {
      setName('');
      setPhone('');
      setError('');
    }
  };
  
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Emergency Contacts">
      <div className="contact-list">
        {contacts.length === 0 ? (
          <p>No emergency contacts added yet.</p>
        ) : (
          contacts.map((contact, index) => (
            <div key={index} className="contact-item">
              <div className="contact-info">
                <span className="contact-name">{contact.name}</span>
                <span className="contact-phone">{contact.phone}</span>
              </div>
              <div className="contact-actions">
                <button 
                  className="sms-btn" 
                  onClick={() => {
                    const phone = contact.phone.replace(/\D/g, '');
                    window.open(`sms:${phone}`, '_blank');
                  }}
                  title="Send SMS"
                >
                  <FontAwesomeIcon icon="phone" style={{color: '#007AFF'}} />
                </button>
                <button 
                  className="whatsapp-btn" 
                  onClick={() => {
                    const phone = contact.phone.replace(/\D/g, '');
                    window.open(`https://wa.me/${phone}`, '_blank');
                  }}
                  title="Open WhatsApp"
                >
                  <FontAwesomeIcon icon="comment" style={{color: '#25D366'}} />
                </button>
                <button 
                  className="delete-btn" 
                  onClick={() => onDeleteContact(index)}
                >
                  <FontAwesomeIcon icon="trash" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
      
      <form onSubmit={handleSubmit} className="contact-form">
        <input 
          type="text" 
          placeholder="Contact Name" 
          value={name} 
          onChange={(e) => setName(e.target.value)} 
          required 
        />
        <input 
          type="tel" 
          placeholder="Phone Number (10 digits)" 
          value={phone} 
          onChange={(e) => setPhone(e.target.value)} 
          required 
        />
        {error && <p className="error-message">{error}</p>}
        <button type="submit" className="add-btn">Add Contact</button>
      </form>
      
      {/* Message History Section */}
      {messageHistory && messageHistory.length > 0 && (
        <div className="message-history">
          <h3>Message History</h3>
          <div className="message-list">
            {messageHistory.map((message, index) => (
              <div key={message.id || index} className={`message-item ${message.type}`}>
                <div className="message-content">{message.content}</div>
                <div className="message-meta">
                  <span className="message-time">
                    {new Date(message.timestamp).toLocaleString()}
                  </span>
                  <span className={`message-status ${message.delivered ? 'delivered' : 'pending'}`}>
                    {message.delivered ? 
                      (message.smsSent && message.whatsappSent ? 'Sent via SMS & WhatsApp ✓' : 
                       message.smsSent ? 'Sent via SMS ✓' : 
                       message.whatsappSent ? 'Sent via WhatsApp ✓' : 
                       'Delivered ✓') : 
                      'Sending...'}
                  </span>
                </div>
                <div className="message-recipients">
                  {message.delivered ? 'Delivered to: ' : 'Sending to: '}
                  {message.recipients.map(r => r.name).join(', ')}
                </div>
              </div>
            ))}
          </div>
          <p className="simulation-note" style={{fontSize: '0.8em', color: '#666', marginTop: '10px', fontStyle: 'italic'}}>
            Note: This is a simulation. In a real app, messages would be sent via SMS to actual phone numbers.
          </p>
        </div>
      )}
    </Modal>
  );
};

export default ContactsModal;