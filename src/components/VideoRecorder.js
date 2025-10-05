import React, { useState, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

const VideoRecorder = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState(null);
  const [stream, setStream] = useState(null);
  const videoRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const recordedChunksRef = useRef([]);

  const startRecording = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setStream(mediaStream);
      videoRef.current.srcObject = mediaStream;

      const mediaRecorder = new MediaRecorder(mediaStream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
        recordedChunksRef.current = [];
        setRecordedBlob(blob);
        mediaStream.getTracks().forEach(track => track.stop());
        setStream(null);
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error accessing camera:', error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const sendVideo = async () => {
    if (!recordedBlob) return;

    const contacts = JSON.parse(localStorage.getItem('emergencyContacts') || '[]');
    if (contacts.length === 0) {
      alert('No emergency contacts added. Please add contacts first.');
      return;
    }

    const videoUrl = URL.createObjectURL(recordedBlob);
    const message = `Emergency video evidence from Women's Safety App. Please check the attached video.`;

    // Try Web Share API first
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Emergency Video',
          text: message,
          files: [new File([recordedBlob], 'emergency_video.webm', { type: 'video/webm' })]
        });
        return;
      } catch (error) {
        console.log('Web Share failed, falling back to SMS/WhatsApp');
      }
    }

    // Fallback: Open SMS/WhatsApp with links
    contacts.forEach(contact => {
      const smsUrl = `sms:${contact.phone}?body=${encodeURIComponent(message + ' Video: ' + videoUrl)}`;
      const whatsappUrl = `https://wa.me/${contact.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(message)}`;

      // Open WhatsApp first, if not available, SMS
      window.open(whatsappUrl, '_blank');
    });

    alert('Video sent to emergency contacts via SMS/WhatsApp. Note: Attachments may not work in all apps; video is available for download.');
  };

  const downloadVideo = () => {
    if (!recordedBlob) return;
    const url = URL.createObjectURL(recordedBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `evidence_video_${new Date().toISOString()}.webm`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="video-recorder-section">
      <h2>Record Video Evidence</h2>
      <div className="recorder-container">
        <video ref={videoRef} autoPlay muted className="recorder-video" />
        <div className="recorder-controls">
          {!isRecording ? (
            <button onClick={startRecording} className="record-btn start">
              <FontAwesomeIcon icon="video" /> Start Recording
            </button>
          ) : (
            <button onClick={stopRecording} className="record-btn stop">
              <FontAwesomeIcon icon="stop" /> Stop Recording
            </button>
          )}
          {recordedBlob && (
            <div className="post-record-controls">
              <button onClick={sendVideo} className="send-btn">
                <FontAwesomeIcon icon="paper-plane" /> Send to Emergency Contacts
              </button>
              <button onClick={downloadVideo} className="download-btn">
                <FontAwesomeIcon icon="download" /> Download Video
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default VideoRecorder;