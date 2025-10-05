import React, { useState, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

const SOSButton = ({ onSOS }) => {
  const [isPressed, setIsPressed] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [stream, setStream] = useState(null);
  const [recordedBlob, setRecordedBlob] = useState(null);
  const timerRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const recordedChunksRef = useRef([]);
  const canvasRef = useRef(null);
  const cameraVideoRef = useRef(null);
  const screenVideoRef = useRef(null);
  const combinedStreamRef = useRef(null);

  const combineStreams = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const cameraVideo = cameraVideoRef.current;
    const screenVideo = screenVideoRef.current;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      // Draw screen on left
      ctx.drawImage(screenVideo, 0, 0, canvas.width / 2, canvas.height);
      // Draw camera on right
      ctx.drawImage(cameraVideo, canvas.width / 2, 0, canvas.width / 2, canvas.height);
      requestAnimationFrame(draw);
    };

    draw();

    const combinedStream = canvas.captureStream(30); // 30 FPS
    combinedStreamRef.current = combinedStream;
    return combinedStream;
  };

  const startRecording = async () => {
    try {
      const cameraStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });

      const cameraVideo = cameraVideoRef.current;
      const screenVideo = screenVideoRef.current;
      cameraVideo.srcObject = cameraStream;
      screenVideo.srcObject = screenStream;

      await new Promise((resolve) => {
        cameraVideo.onloadedmetadata = () => {
          screenVideo.onloadedmetadata = resolve;
        };
      });

      const combinedStream = combineStreams();

      const mediaRecorder = new MediaRecorder(combinedStream);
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
        // Stop streams
        cameraStream.getTracks().forEach(track => track.stop());
        screenStream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error accessing camera or screen:', error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleMouseDown = () => {
    setIsPressed(true);
    startRecording();
    timerRef.current = setTimeout(() => {
      onSOS(recordedBlob);
      setRecordedBlob(null);
      setIsPressed(false);
    }, 3000); // 3 seconds hold
  };

  const handleRelease = () => {
    clearTimeout(timerRef.current);
    setIsPressed(false);
    stopRecording();
    // If released early and recording was made, download the video
    if (recordedBlob) {
      const url = URL.createObjectURL(recordedBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sos_recording_${new Date().toISOString()}.webm`;
      a.click();
      URL.revokeObjectURL(url);
      setRecordedBlob(null);
    }
  };
  
  return (
    <section className="sos-section">
      <button
        className={`sos-button ${isPressed ? 'pressed' : ''} ${isRecording ? 'recording' : ''}`}
        onMouseDown={handleMouseDown}
        onMouseUp={handleRelease}
        onMouseLeave={handleRelease}
        onTouchStart={handleMouseDown}
        onTouchEnd={handleRelease}
      >
        <FontAwesomeIcon icon="exclamation-triangle" />
        {isRecording ? 'SOS EMERGENCY (RECORDING)' : 'SOS EMERGENCY'}
      </button>
      <p className="sos-info">
        {isRecording
          ? 'Recording in progress... Release early to download video, or hold for 3 seconds to send with emergency alert.'
          : 'Press and hold for 3 seconds to send alert to your emergency contacts (camera and screen will record video evidence)'
        }
      </p>
      {/* Hidden elements for combining streams */}
      <video ref={cameraVideoRef} style={{ display: 'none' }} autoPlay muted />
      <video ref={screenVideoRef} style={{ display: 'none' }} autoPlay muted />
      <canvas ref={canvasRef} width={800} height={600} style={{ display: 'none' }} />
    </section>
  );
};

export default SOSButton;