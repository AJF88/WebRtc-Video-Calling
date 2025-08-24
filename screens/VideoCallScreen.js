// import React, {useEffect, useState, useRef} from 'react';
// import {View, StyleSheet, Text, Button, TextInput} from 'react-native';
// import {RTCPeerConnection, RTCView, mediaDevices} from 'react-native-webrtc';
// import {io} from 'socket.io-client';

// const VideoCallScreen = () => {
//   const [localStream, setLocalStream] = useState(null);
//   const [remoteStream, setRemoteStream] = useState(null);
//   const [roomId, setRoomId] = useState('');
//   const [isCaller, setIsCaller] = useState(false);
//   const peerConnection = useRef(null);
//   const socket = useRef(null);

 
//   const initialize = async () => {
//     try {
     
//       const stream = await mediaDevices.getUserMedia({
//         audio: true,
//         video: {facingMode: 'user'}
//       });
//       setLocalStream(stream);

      
//       socket.current = io('http://192.168.0.182:3000');
//       socket.current.on('ready', (room) => {
//         if (isCaller) createOffer();
//       });

//       socket.current.on('offer', handleOffer);
//       socket.current.on('answer', handleAnswer);
//       socket.current.on('ice-candidate', handleNewICECandidate);
//     } catch (err) {
//       console.error('Initialization error:', err);
//     }
//   };

//   // 2. Create peer connection
//   const createPeerConnection = () => {
//     peerConnection.current = new RTCPeerConnection({
//       iceServers: [{urls: 'stun:stun.l.google.com:19302'}]
//     });

//     // Add local stream tracks
//     localStream.getTracks().forEach(track => {
//       peerConnection.current.addTrack(track, localStream);
//     });

//     // Handle remote stream
//     peerConnection.current.ontrack = (event) => {
//       setRemoteStream(event.streams[0]);
//     };

//     // ICE Candidate handler
//     peerConnection.current.onicecandidate = (event) => {
//       if (event.candidate) {
//         socket.current.emit('ice-candidate', {
//           roomId,
//           candidate: event.candidate
//         });
//       }
//     };
//   };

//   // 3. Join room function
//   const joinRoom = () => {
//     if (roomId.trim() === '') return;
    
//     socket.current.emit('join', roomId);
//     setIsCaller(true);
//     createPeerConnection();
//   };

//   // 4. WebRTC functions
//   const createOffer = async () => {
//     try {
//       const offer = await peerConnection.current.createOffer();
//       await peerConnection.current.setLocalDescription(offer);
//       socket.current.emit('offer', {roomId, offer});
//     } catch (err) {
//       console.error('Offer error:', err);
//     }
//   };

//   const handleOffer = async (offer) => {
//     if (!isCaller) {
//       await peerConnection.current.setRemoteDescription(offer);
//       const answer = await peerConnection.current.createAnswer();
//       await peerConnection.current.setLocalDescription(answer);
//       socket.current.emit('answer', {roomId, answer});
//     }
//   };

//   const handleAnswer = async (answer) => {
//     await peerConnection.current.setRemoteDescription(answer);
//   };

//   const handleNewICECandidate = async (candidate) => {
//     try {
//       await peerConnection.current.addIceCandidate(candidate);
//     } catch (err) {
//       console.error('Error adding ICE candidate:', err);
//     }
//   };


//   useEffect(() => {
//     initialize();
    
//     return () => {
//       if (localStream) {
//         localStream.getTracks().forEach(track => track.stop());
//       }
//       if (peerConnection.current) {
//         peerConnection.current.close();
//       }
//       if (socket.current) {
//         socket.current.disconnect();
//       }
//     };
//   }, []);

//   return (
//     <View style={styles.container}>
//       <TextInput
//         style={styles.input}
//         placeholder="Enter Room ID"
//         value={roomId}
//         onChangeText={setRoomId}
//       />
//       <Button title="Join Room" onPress={joinRoom} />
      
//       {remoteStream && (
//         <RTCView
//           streamURL={remoteStream.toURL()}
//           style={styles.remoteVideo}
//         />
//       )}
      
//       {localStream && (
//         <RTCView
//           streamURL={localStream.toURL()}
//           style={styles.localVideo}
//           mirror={true}
//         />
//       )}
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     padding: 20,
//     backgroundColor: '#f5f5f5'
//   },
//   input: {
//     height: 40,
//     borderColor: 'gray',
//     borderWidth: 1,
//     marginBottom: 10,
//     padding: 10
//   },
//   localVideo: {
//     position: 'absolute',
//     width: 100,
//     height: 150,
//     bottom: 20,
//     right: 20,
//     zIndex: 1
//   },
//   remoteVideo: {
//     flex: 1,
//     backgroundColor: 'black'
//   }
// });

// export default VideoCallScreen;

import React, { useEffect, useRef, useState } from "react";
import { View, StyleSheet, Text, PermissionsAndroid } from "react-native";
import { RTCPeerConnection, RTCView, mediaDevices } from "react-native-webrtc";
import io from "socket.io-client";

const SIGNALING_SERVER_URL = "http://192.168.0.182:5000";; 
const configuration = {
  iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
};

const VideoCallScreen = () => {
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const pc = useRef(null);
  const socket = useRef(null);

  
  const getLocalStream = async () => {
    try {
      const granted = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.CAMERA,
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
      ]);

      if (
        granted["android.permission.CAMERA"] === PermissionsAndroid.RESULTS.GRANTED &&
        granted["android.permission.RECORD_AUDIO"] === PermissionsAndroid.RESULTS.GRANTED
      ) {
        const stream = await mediaDevices.getUserMedia({
          audio: true,
          video: { facingMode: "user", width: 640, height: 480, frameRate: 30 },
        });
        setLocalStream(stream);
      } else {
        console.warn("Permissions not granted");
      }
    } catch (err) {
      console.error("getLocalStream error", err);
    }
  };

  const initConnection = () => {
    pc.current = new RTCPeerConnection(configuration);

    localStream.getTracks().forEach((track) => {
      pc.current.addTrack(track, localStream);
    });

    pc.current.ontrack = (event) => {
      setRemoteStream(event.streams[0]);
    };

    pc.current.onicecandidate = (event) => {
      if (event.candidate) {
        socket.current.emit("candidate", event.candidate);
      }
    };

    socket.current.on("offer", async (sdp) => {
      await pc.current.setRemoteDescription(sdp);
      const answer = await pc.current.createAnswer();
      await pc.current.setLocalDescription(answer);
      socket.current.emit("answer", answer);
    });

    socket.current.on("answer", async (sdp) => {
      await pc.current.setRemoteDescription(sdp);
    });

    socket.current.on("candidate", async (candidate) => {
      try {
        await pc.current.addIceCandidate(candidate);
      } catch (err) {
        console.error("Error adding received ice candidate", err);
      }
    });
  };

  
  const startCall = async () => {
    const offer = await pc.current.createOffer();
    await pc.current.setLocalDescription(offer);
    socket.current.emit("offer", offer);
  };

  useEffect(() => {
    getLocalStream();
  }, []);

  useEffect(() => {
    if (localStream) {
      socket.current = io(SIGNALING_SERVER_URL);
      initConnection();
      startCall();
    }
  }, [localStream]);

  return (
    <View style={styles.container}>
      {localStream && (
        <RTCView streamURL={localStream.toURL()} style={styles.localVideo} mirror={true} />
      )}
      {remoteStream && (
        <RTCView streamURL={remoteStream.toURL()} style={styles.remoteVideo} />
      )}
      {!remoteStream && <Text style={styles.text}>Waiting for peer...</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "black" },
  localVideo: {
    position: "absolute",
    width: 100,
    height: 150,
    top: 20,
    right: 20,
    zIndex: 1,
  },
  remoteVideo: { flex: 1 },
  text: { color: "white", textAlign: "center", marginTop: 20 },
});

export default VideoCallScreen;
