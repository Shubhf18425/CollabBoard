import { useState, useEffect, useRef } from 'react';
import AgoraRTC, { IAgoraRTCClient, IAgoraRTCRemoteUser, IMicrophoneAudioTrack } from 'agora-rtc-sdk-ng';
import { Mic, MicOff, Volume2, Users } from 'lucide-react';

// Get your App ID from Agora.io
const APP_ID = `${process.env.NEXT_PUBLIC_VOICE}`;

export function VoiceChat({ roomId, userId }: { roomId: string; userId: string }) {
  const [isConnected, setIsConnected] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [participants, setParticipants] = useState<IAgoraRTCRemoteUser[]>([]);
  const [audioInputLevel, setAudioInputLevel] = useState(0);
  const [client, setClient] = useState<IAgoraRTCClient | null>(null);
  const [localAudioTrack, setLocalAudioTrack] = useState<IMicrophoneAudioTrack | null>(null);
  const [connectionError, setConnectionError] = useState('');
  
  // Refs for cleanup
  const volumeIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // Validate App ID
    if (!APP_ID) {
      console.error('Missing Agora APP_ID environment variable');
      setConnectionError('Configuration error');
      return;
    }
    
    // Initialize Agora client
    const agoraClient = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' });
    setClient(agoraClient);

    // Clean up function
    return () => {
      if (isConnected) {
        handleDisconnect();
      }
      
      // Clear all intervals and timeouts
      if (volumeIntervalRef.current) {
        clearInterval(volumeIntervalRef.current);
      }
      
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, []);

  // Connect to Agora voice channel
  const handleConnect = async () => {
    if (!client || !APP_ID) return;
    
    setConnectionError('');
    
    try {
      // Join the channel with a token (for production use), channel name, and user ID
      // For testing, you can use null as token
      await client.join(APP_ID, roomId, null, userId);
      
      // Create local audio track
      const audioTrack = await AgoraRTC.createMicrophoneAudioTrack({
        encoderConfig: {
          sampleRate: 48000,
          stereo: false,
          bitrate: 48
        }
      });
      
      // Publish the local audio track
      await client.publish([audioTrack]);
      setLocalAudioTrack(audioTrack);
      
      // Set up volume indicator with proper cleanup
      if (volumeIntervalRef.current) {
        clearInterval(volumeIntervalRef.current);
      }
      
      volumeIntervalRef.current = setInterval(() => {
        const level = audioTrack.getVolumeLevel();
        setAudioInputLevel(level);
      }, 200);
      
      setIsConnected(true);
      
      // Set up event listeners
      client.on('user-published', handleUserPublished);
      client.on('user-unpublished', handleUserUnpublished);
      client.on('user-joined', handleUserJoined);
      client.on('user-left', handleUserLeft);
      
      // Add reconnection logic
      client.on('connection-state-change', (curState, prevState) => {
        if (curState === 'DISCONNECTED' && prevState === 'CONNECTED') {
          console.log('Attempting to reconnect...');
          
          if (reconnectTimeoutRef.current) {
            clearTimeout(reconnectTimeoutRef.current);
          }
          
          reconnectTimeoutRef.current = setTimeout(() => {
            if (client) handleConnect();
          }, 5000);
        }
      });
      
    } catch (error) {
      console.error('Failed to connect to Agora:', error);
      setConnectionError('Failed to connect to voice chat');
    }
  };

  // Disconnect from Agora voice channel
  const handleDisconnect = async () => {
    if (!client) return;
    
    // Release and close all resources
    if (localAudioTrack) {
      localAudioTrack.close();
      setLocalAudioTrack(null);
    }
    
    // Clear volume interval
    if (volumeIntervalRef.current) {
      clearInterval(volumeIntervalRef.current);
      volumeIntervalRef.current = null;
    }
    
    // Leave the channel
    await client.leave();
    
    // Remove all event listeners
    client.removeAllListeners();
    
    setIsConnected(false);
    setParticipants([]);
  };

  // Handle remote user joining
  const handleUserJoined = (user: IAgoraRTCRemoteUser) => {
    setParticipants(prev => [...prev.filter(p => p.uid !== user.uid), user]);
  };

  // Handle remote user leaving
  const handleUserLeft = (user: IAgoraRTCRemoteUser) => {
    setParticipants(prev => prev.filter(p => p.uid !== user.uid));
  };

  // Handle remote user publishing audio or video
  const handleUserPublished = async (user: IAgoraRTCRemoteUser, mediaType: 'audio' | 'video') => {
    if (mediaType === 'audio') {
      // Subscribe to the remote user's audio track
      await client?.subscribe(user, mediaType);
      
      // Play remote user's audio
      user.audioTrack?.play();
      
      // Update participants list
      setParticipants(prev => [...prev.filter(p => p.uid !== user.uid), user]);
    }
  };

  // Handle remote user unpublishing audio or video
  const handleUserUnpublished = (user: IAgoraRTCRemoteUser) => {
    // Update participants list
    setParticipants(prev => 
      prev.map(p => p.uid === user.uid 
        ? { ...p, hasAudio: false } 
        : p
      )
    );
  };

  // Toggle mute state
  const toggleMute = () => {
    if (!localAudioTrack) return;
    
    const newMutedState = !isMuted;
    setIsMuted(newMutedState);
    
    if (newMutedState) {
      localAudioTrack.setEnabled(false);
    } else {
      localAudioTrack.setEnabled(true);
    }
  };

  // Connect to voice chat when component mounts
  useEffect(() => {
    if (client && !isConnected) {
      handleConnect();
    }
  }, [client]);

  // Render volume level meter
  const renderLevelMeter = (level: number, label: string) => {
    const maxBars = 10;
    const bars = Math.min(Math.floor(level * maxBars), maxBars);
    
    return (
      <div className="flex flex-col items-center mb-2">
        <div className="text-xs text-gray-500 mb-1">{label}</div>
        <div className="flex gap-px h-4">
          {Array.from({ length: maxBars }).map((_, i) => (
            <div 
              key={i}
              className={`w-1 ${i < bars ? 'bg-green-500' : 'bg-gray-200'}`}
            ></div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center p-1 max-w-md mx-auto bg-gray-50 rounded-lg shadow-md">
      
      <div className="md:p-3 rounded-full md:mb-4 bg-gray-200">
        <button
          onClick={toggleMute}
          className={`md:-3 p-1 rounded-full ${isMuted ? 'bg-red-500' : 'bg-green-500'} text-white`}
          disabled={!isConnected}
          aria-label={isMuted ? "Unmute microphone" : "Mute microphone"}
          aria-pressed={isMuted}
        >
          {isMuted ? <MicOff size={20} /> : <Mic size={20} />}
        </button>
      </div>
      
      <div className="w-full md:block hidden">
        {renderLevelMeter(audioInputLevel, "Mic")}
      </div>
      
      {/* Display participants count
      <div className="flex items-center gap-1 text-gray-600 text-xs mt-1">
        <Users size={14} />
        <span>{participants.length} in call</span>
      </div> */}
      
      {/* Error display */}
      {connectionError && (
        <div className="text-xs text-red-500 mt-1">{connectionError}</div>
      )}
      
    </div>
  );
}