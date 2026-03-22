import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Image,
  Animated,
} from 'react-native';
import { useFonts, Inter_200ExtraLight } from '@expo-google-fonts/inter';

const { width, height } = Dimensions.get('window');

interface SplashScreenProps {
  onGetStarted: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onGetStarted }) => {
  const [fontsLoaded] = useFonts({
    Inter_200ExtraLight,
  });

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const dotPositionAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleButtonPress = () => {
    Animated.timing(dotPositionAnim, {
      toValue: 1,
      duration: 150,
      useNativeDriver: true,
    }).start(() => {
      onGetStarted();
    });
  };

  if (!fontsLoaded) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Animated.View 
          style={[
            styles.textContainer,
            {
              opacity: fadeAnim,
            }
          ]}
        >
          <Image 
            source={require('../assets/logo-CSL.png')} 
            style={styles.logo}
            resizeMode="contain"
          />

          <Text style={styles.description}>
            To investigate the correlation between Global Longitudinal Strain (GLS) and NFATC3 gene expression in HFpEF patients.
          </Text>
        </Animated.View>

        <Animated.View 
          style={[
            styles.buttonContainer,
            {
              opacity: fadeAnim,
            }
          ]}
        >
          <Animated.View style={styles.dotsContainer}>
            <Animated.View 
              style={[
                styles.dot, 
                styles.activeDot,
                {
                  transform: [{
                    translateX: dotPositionAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, 24],
                    })
                  }]
                }
              ]} 
            />
            <View style={styles.dot} />
            <View style={styles.dot} />
          </Animated.View>
          
          <TouchableOpacity style={styles.button} onPress={handleButtonPress}>
            <Text style={styles.buttonText}>Get Started</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 30,
    paddingTop: 100,
    paddingBottom: 60,
    justifyContent: 'flex-end',
    zIndex: 2,
  },
  textContainer: {
    marginBottom: 200,
  },
  logo: {
    width: 240,
    height: 120,
    marginBottom: 20,
  },
  description: {
    fontSize: 18,
    color: '#ffffff',
    lineHeight: 24,
    fontFamily: 'Inter_200ExtraLight',
    textAlign: 'left',
  },
  buttonContainer: {
    alignSelf: 'center',
    marginBottom: 38,
    alignItems: 'center',
  },
  button: {
    width: width * 0.48,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  buttonText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333333',
    fontFamily: 'System',
    textShadowColor: 'rgba(255, 255, 255, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
  dotsContainer: {
    flexDirection: 'row',
    marginBottom: 36,
    gap: 8,
    justifyContent: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
  },
  activeDot: {
    backgroundColor: '#ffffff',
    width: 24,
  },
});

export default SplashScreen;