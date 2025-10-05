import React, { useState, useEffect, useRef, useCallback } from 'react';
import '../styles/VoiceCommand.css';

const VoiceCommandButton = ({ onSOS, onOpenContacts, onOpenLocation, onOpenFakeCall, onOpenSafetyTips }) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isSupported, setIsSupported] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const recognitionRef = useRef(null);

  const showFeedbackMsg = useCallback((message) => {
    setFeedbackMessage(message);
    setShowFeedback(true);
    setTimeout(() => {
      setShowFeedback(false);
    }, 3000);
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      setTranscript('');
    }
  }, [isListening]);

  const processCommand = useCallback((command) => {
    console.log('Processing command:', command);
    
    // SOS commands (highest priority)
    if (command.includes('sos') || 
        command.includes('emergency') || 
        command.includes('help me') ||
        command.includes('danger') ||
        command.includes('alert')) {
      showFeedbackMsg('🚨 Triggering SOS Alert!');
      onSOS();
      stopListening();
      return;
    }
    
    // Emergency contacts
    if (command.includes('contact') || 
        command.includes('emergency contact') ||
        command.includes('show contact') ||
        command.includes('open contact')) {
      showFeedbackMsg('📞 Opening Emergency Contacts');
      onOpenContacts();
      stopListening();
      return;
    }
    
    // Location sharing
    if (command.includes('location') || 
        command.includes('share location') ||
        command.includes('my location') ||
        command.includes('where am i')) {
      showFeedbackMsg('📍 Opening Location Sharing');
      onOpenLocation();
      stopListening();
      return;
    }
    
    // Fake call
    if (command.includes('fake call') || 
        command.includes('call me') ||
        command.includes('escape call')) {
      showFeedbackMsg('📱 Starting Fake Call');
      onOpenFakeCall();
      stopListening();
      return;
    }
    
    // Safety tips
    if (command.includes('safety') || 
        command.includes('tips') ||
        command.includes('safety tips') ||
        command.includes('help')) {
      showFeedbackMsg('💡 Opening Safety Tips');
      onOpenSafetyTips();
      stopListening();
      return;
    }
    
    // Stop listening command
    if (command.includes('stop') || 
        command.includes('cancel') ||
        command.includes('close')) {
      showFeedbackMsg('Voice commands stopped');
      stopListening();
      return;
    }
  }, [onSOS, onOpenContacts, onOpenLocation, onOpenFakeCall, onOpenSafetyTips, showFeedbackMsg, stopListening]);

  useEffect(() => {
    // Check if browser supports Speech Recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      setIsSupported(true);
      const recognition = new SpeechRecognition();
      
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      
      recognition.onstart = () => {
        console.log('Voice recognition started');
        setIsListening(true);
      };
      
      recognition.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript + ' ';
          } else {
            interimTranscript += transcript;
          }
        }
        
        const currentTranscript = (finalTranscript || interimTranscript).toLowerCase().trim();
        setTranscript(currentTranscript);
        
        // Process commands only on final results
        if (finalTranscript) {
          processCommand(finalTranscript.toLowerCase().trim());
        }
      };
      
      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        
        if (event.error === 'no-speech') {
          showFeedbackMsg('No speech detected. Please try again.');
        } else if (event.error === 'not-allowed') {
          showFeedbackMsg('Microphone access denied. Please enable it in settings.');
        } else {
          showFeedbackMsg('Error: ' + event.error);
        }
      };
      
      recognition.onend = () => {
        console.log('Voice recognition ended');
        setIsListening(false);
        setTranscript('');
      };
      
      recognitionRef.current = recognition;
    } else {
      setIsSupported(false);
      console.warn('Speech Recognition not supported in this browser');
    }
    
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [processCommand, showFeedbackMsg]);

  const toggleListening = () => {
    if (!isSupported) {
      alert('Voice commands are not supported in your browser. Please use Chrome, Edge, or Safari.');
      return;
    }
    
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      try {
        recognitionRef.current.start();
        showFeedbackMsg('🎤 Listening... Say a command');
      } catch (error) {
        console.error('Error starting recognition:', error);
        showFeedbackMsg('Failed to start voice recognition');
      }
    }
  };

  if (!isSupported) {
    return null; // Don't render if not supported
  }

  return (
    <div className="voice-command-container">
      <button 
        className={`voice-command-btn ${isListening ? 'listening' : ''}`}
        onClick={toggleListening}
        title="Voice Commands"
      >
        <div className="mic-icon">
          {isListening ? (
            <>
              <span className="pulse-ring"></span>
              <span className="pulse-ring delay-1"></span>
              <span className="pulse-ring delay-2"></span>
              🎤
            </>
          ) : (
            '🎤'
          )}
        </div>
      </button>
      
      {isListening && (
        <div className="voice-transcript">
          <p>{transcript || 'Listening...'}</p>
          <div className="voice-commands-help">
            <small>Try: "SOS", "Emergency", "Contacts", "Location", "Fake Call", "Safety Tips"</small>
          </div>
        </div>
      )}
      
      {showFeedback && (
        <div className="voice-feedback">
          {feedbackMessage}
        </div>
      )}
    </div>
  );
};

export default VoiceCommandButton;