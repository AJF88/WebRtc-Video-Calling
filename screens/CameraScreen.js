import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Alert, Platform } from 'react-native';
import { Camera, useCameraDevice, useCameraPermission } from 'react-native-vision-camera';
import { openSettings } from 'react-native-permissions';

const CameraScreen = () => {
  const { hasPermission, requestPermission } = useCameraPermission();
  const [showPermissionError, setShowPermissionError] = useState(false);
  const device = useCameraDevice('back');
  const cameraRef = React.useRef(null);

  useEffect(() => {
    checkCameraPermission();
  }, []);

  const checkCameraPermission = async () => {
    const status = await Camera.getCameraPermissionStatus();
    if (status !== 'granted') {
      const newStatus = await requestPermission();
      if (newStatus !== 'granted') {
        setShowPermissionError(true);
      }
    }
  };

  const handleOpenSettings = async () => {
    if (Platform.OS === 'ios') {
      await Linking.openURL('app-settings:');
    } else {
      await Linking.openSettings();
    }
  };

  const takePhoto = async () => {
    try {
      if (cameraRef.current) {
        const photo = await cameraRef.current.takePhoto();
        console.log('Photo saved to:', photo.path);
      }
    } catch (error) {
      console.error('Failed to take photo:', error);
    }
  };

  if (showPermissionError) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.permissionText}>
          Camera permission is required to use this feature
        </Text>
        <TouchableOpacity 
          style={styles.settingsButton} 
          onPress={handleOpenSettings}
        >
          <Text style={styles.settingsButtonText}>Open Settings</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.retryButton} 
          onPress={() => {
            setShowPermissionError(false);
            openSettings().catch(() => console.warn('cannot open settings'));
          }}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!device) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>No camera device found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Camera
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={hasPermission}
        photo={true}
      />

      <TouchableOpacity style={styles.captureButton} onPress={takePhoto}>
        <View style={styles.innerButton} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  permissionText: {
    color: 'white',
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 20,
  },
  errorText: {
    color: 'white',
    fontSize: 18,
  },
  settingsButton: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  settingsButtonText: {
    color: 'white',
    fontSize: 16,
  },
  retryButton: {
    backgroundColor: '#34C759',
    padding: 15,
    borderRadius: 10,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 16,
  },
  captureButton: {
    position: 'absolute',
    bottom: 40,
    alignSelf: 'center',
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
  },
  innerButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'white',
    borderWidth: 3,
    borderColor: 'black',
  },
});

export default CameraScreen;