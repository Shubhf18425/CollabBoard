import { useEffect, useRef, useState } from 'react';

export function AudioTest() {
  const [isRecording, setIsRecording] = useState(false);
  const [hasPermission, setHasPermission] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);
  
  // Test microphone access
  const testMicrophone = async () => {
    try {
      console.log("Requesting microphone access...");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      streamRef.current = stream;
      setHasPermission(true);
      setErrorMessage(null);
      
      console.log("Microphone access granted!");
      console.log("Audio tracks:", stream.getAudioTracks().map(track => ({
        label: track.label,
        enabled: track.enabled,
        muted: track.muted
      })));
      
      // Create an audio element to play back the stream (local loopback)
      if (audioElementRef.current) {
        audioElementRef.current.srcObject = stream;
        audioElementRef.current.play()
          .then(() => console.log("Audio playback started"))
          .catch(err => console.error("Audio playback error:", err));
      }
      
      setIsRecording(true);
    } catch (error) {
      console.error("Error accessing microphone:", error);
      setErrorMessage(`Microphone access error: ${error}`);
      setHasPermission(false);
    }
  };
  
  // Stop recording
  const stopMicrophone = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    
    if (audioElementRef.current) {
      audioElementRef.current.srcObject = null;
    }
    
    setIsRecording(false);
  };
  
  // Clean up on unmount
  useEffect(() => {
    return () => {
      stopMicrophone();
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);
  
  return (
    <div className="p-4 border rounded shadow-md">
      <h2 className="text-lg font-bold mb-4">Audio Testing Tool</h2>
      
      <div className="mb-4">
        <button
          onClick={isRecording ? stopMicrophone : testMicrophone}
          className={`px-4 py-2 rounded ${isRecording ? 'bg-red-500' : 'bg-blue-500'} text-white`}
        >
          {isRecording ? 'Stop Microphone' : 'Test Microphone'}
        </button>
      </div>
      
      {errorMessage && (
        <div className="p-2 bg-red-100 border border-red-400 text-red-700 rounded mb-4">
          {errorMessage}
        </div>
      )}
      
      {hasPermission && (
        <div className="p-2 bg-green-100 border border-green-400 text-green-700 rounded mb-4">
          Microphone access granted successfully!
        </div>
      )}
      
      {isRecording && (
        <div className="animate-pulse p-2 bg-blue-100 border border-blue-400 text-blue-700 rounded mb-4">
          Recording in progress... You should hear your own voice (loopback).
        </div>
      )}
      
      {/* Hidden audio element for playback */}
      <audio ref={audioElementRef} className="hidden" />
    </div>
  );
}