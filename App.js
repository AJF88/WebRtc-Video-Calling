import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import CameraScreen from './screens/CameraScreen'
import VideoCallScreen from './screens/VideoCallScreen'


const App = () => {
  
  return <VideoCallScreen />;
  // (
  //    <View style={{flex:1}}>
  //     <VideoCallScreen />
  //   </View>
  // )
}
export default App

const styles = StyleSheet.create({
 container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding:30
  },
   nameText: {
    fontSize: 36,
    fontWeight: 'bold',
    letterSpacing: 1,
   
  },
})