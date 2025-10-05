import React, { useState, useRef, useEffect } from 'react';
import '../styles/VoiceRecorder.css';

const VoiceRecorder = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [recordings, setRecordings] = useState([]);
  const [isSupported, setIsSupported] = useState(false);
  const [showRecorder, setShowRecorder] = useState(false);
  
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    // Check if browser supports MediaRecorder
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      setIsSupported(true);
    }
    
    // Load saved recordings from localStorage
    const savedRecordings = localStorage.getItem('voiceRecordings');
    if (savedRecordings) {
      setRecordings(JSON.parse(savedRecordings));
    }
    
    return () => {
      // Cleanup
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    // Save recordings to localStorage whenever they change
    if (recordings.length > 0) {
      // Only save metadata, not the actual audio blobs
      const recordingsMetadata = recordings.map(rec => ({
        id: rec.id,
        timestamp: rec.timestamp,
        duration: rec.duration,
        name: rec.name
      }));
      localStorage.setItem('voiceRecordings', JSON.stringify(recordingsMetadata));
    }
  }, [recordings]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };
      
      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const audioUrl = URL.createObjectURL(audioBlob);
        
        const newRecording = {
          id: Date.now().toString(),
          timestamp: new Date().toISOString(),
          duration: recordingTime,
          url: audioUrl,
          blob: audioBlob,
          name: `Emergency Recording ${new Date().toLocaleString()}`
        };
        
        setRecordings(prev => [newRecording, ...prev]);
        
        // Reset
        audioChunksRef.current = [];
        setRecordingTime(0);
        
        // Stop all tracks
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
        }
      };
      
      mediaRecorder.start();
      setIsRecording(true);
      setIsPaused(false);
      
      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
      
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Could not access microphone. Please grant permission and try again.');
    }
  };

  const pauseRecording = () => {
    if (mediaRecorderRef.current && isRecording && !isPaused) {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
      clearInterval(timerRef.current);
    }
  };

  const resumeRecording = () => {
    if (mediaRecorderRef.current && isRecording && isPaused) {
      mediaRecorderRef.current.resume();
      setIsPaused(false);
      
      // Resume timer
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsPaused(false);
      clearInterval(timerRef.current);
    }
  };

  const deleteRecording = (id) => {
    if (window.confirm('Are you sure you want to delete this recording?')) {
      setRecordings(prev => {
        const updated = prev.filter(rec => rec.id !== id);
        
        // Update localStorage
        const recordingsMetadata = updated.map(rec => ({
          id: rec.id,
          timestamp: rec.timestamp,
          duration: rec.duration,
          name: rec.name
        }));
        localStorage.setItem('voiceRecordings', JSON.stringify(recordingsMetadata));
        
        return updated;
      });
    }
  };

  const downloadRecording = (recording) => {
    const a = document.createElement('a');
    a.href = recording.url;
    a.download = `${recording.name}.webm`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleRecorder = () => {
    setShowRecorder(!showRecorder);
  };

  if (!isSupported) {
    return null; // Don't render if not supported
  }

  return (
    <div className="voice-recorder-container">
      <button 
        className={`voice-recorder-toggle ${showRecorder ? 'active' : ''}`}
        onClick={toggleRecorder}
        title="Voice Recorder"
      >
        <span className="recorder-icon">🎙️</span>
        {recordings.length > 0 && (
          <span className="recording-badge">{recordings.length}</span>
        )}
      </button>
      
      {showRecorder && (
        <div className="voice-recorder-panel">
          <div className="recorder-header">
            <h3>🎙️ Emergency Voice Recorder</h3>
            <button className="close-btn" onClick={toggleRecorder}>✕</button>
          </div>
          
          <div className="recorder-controls">
            {!isRecording ? (
              <button className="record-btn start" onClick={startRecording}>
                <span className="btn-icon">⏺</span>
                Start Recording
              </button>
            ) : (
              <div className="recording-active">
                <div className="recording-indicator">
                  <span className="red-dot"></span>
                  <span className="recording-time">{formatTime(recordingTime)}</span>
                </div>
                
                <div className="recording-actions">
                  {!isPaused ? (
                    <button className="record-btn pause" onClick={pauseRecording}>
                      <span className="btn-icon">⏸</span>
                      Pause
                    </button>
                  ) : (
                    <button className="record-btn resume" onClick={resumeRecording}>
                      <span className="btn-icon">▶</span>
                      Resume
                    </button>
                  )}
                  
                  <button className="record-btn stop" onClick={stopRecording}>
                    <span className="btn-icon">⏹</span>
                    Stop
                  </button>
                </div>
              </div>
            )}
          </div>
          
          <div className="recordings-list">
            <h4>Saved Recordings ({recordings.length})</h4>
            
            {recordings.length === 0 ? (
              <p className="no-recordings">No recordings yet. Start recording to save evidence.</p>
            ) : (
              <div className="recordings-items">
                {recordings.map((recording) => (
                  <div key={recording.id} className="recording-item">
                    <div className="recording-info">
                      <p className="recording-name">{recording.name}</p>
                      <p className="recording-meta">
                        Duration: {formatTime(recording.duration)} • {new Date(recording.timestamp).toLocaleString()}
                      </p>
                    </div>
                    
                    <div className="recording-actions-list">
                      <audio controls src={recording.url} className="audio-player" />
                      
                      <div className="recording-buttons">
                        <button 
                          className="action-btn download"
                          onClick={() => downloadRecording(recording)}
                          title="Download"
                        >
                          ⬇️
                        </button>
                        <button 
                          className="action-btn delete"
                          onClick={() => deleteRecording(recording.id)}
                          title="Delete"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <div className="recorder-info">
            <p>💡 <strong>Tip:</strong> Record audio evidence during emergencies. Recordings are saved locally on your device.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default VoiceRecorder;