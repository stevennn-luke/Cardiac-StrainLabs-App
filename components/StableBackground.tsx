import React from 'react';
import { View, ImageBackground, StatusBar, StyleSheet, Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

interface StableBackgroundProps {
  children: React.ReactNode;
}

const StableBackground: React.FC<StableBackgroundProps> = ({ children }) => {
  return (
    <View style={styles.container}>
      <ImageBackground
        key="stable-bg"
        source={require('../assets/bg-Homescren.jpg')}
        style={styles.backgroundImage}
        resizeMode="cover"
      >
        <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
        <View style={styles.overlay} />
      </ImageBackground>
      <View style={styles.contentContainer}>
        {children}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  backgroundImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: width,
    height: height,
    zIndex: 0,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    zIndex: 1,
  },
  contentContainer: {
    flex: 1,
    zIndex: 2,
    position: 'relative',
  },
});

export default StableBackground;
