import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Image,
  ImageBackground,
  Animated,
} from 'react-native';
import { useFonts, Inter_200ExtraLight } from '@expo-google-fonts/inter';

const { width, height } = Dimensions.get('window');

interface StrainLabsScreenProps {
  onBack: () => void;
  onJoinUs: () => void;
}

const StrainLabsScreen: React.FC<StrainLabsScreenProps> = ({ onBack, onJoinUs }) => {
  const [fontsLoaded] = useFonts({
    Inter_200ExtraLight,
  });

  // Animation values - uniform with other screens
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const dotPositionAnim = useRef(new Animated.Value(2)).current;

  useEffect(() => {
    // Simple fade in for all assets
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();
  }, []);


  const handleBack = () => {
    // Animate dot movement before navigation
    Animated.timing(dotPositionAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      onBack();
    });
  };

  const handleJoinUs = () => {
    // No animation for the last button - go directly
    onJoinUs();
  };

  if (!fontsLoaded) {
    return null;
  }

  return (
    <View style={styles.container}>
      {/* Main Content */}
      <View style={styles.contentContainer}>
        {/* Text Container */}
        <Animated.View 
          style={[
            styles.textContainer,
            {
              opacity: fadeAnim,
            }
          ]}
        >
          {/* Title */}
          <Text style={styles.titleLine1}>Strain</Text>
          <Text style={styles.titleLine2}>Labs</Text>

          {/* Description */}
          <Text style={styles.description}>
            NFATC3 gene expression plays a crucial role in cardiac hypertrophy and remodeling processes
          </Text>
        </Animated.View>

        {/* Join Us Now Button */}
        <Animated.View 
          style={[
            styles.buttonContainer,
            {
              opacity: fadeAnim,
            }
          ]}
        >
          {/* Page indicator dots */}
          <Animated.View style={styles.dotsContainer}>
            <View style={styles.dot} />
            <View style={styles.dot} />
            <Animated.View 
              style={[
                styles.dot, 
                styles.activeDot,
                {
                  transform: [{
                    translateX: dotPositionAnim.interpolate({
                      inputRange: [0, 1, 2],
                      outputRange: [-48, -24, 0], // Move from left to right
                    })
                  }]
                }
              ]} 
            />
          </Animated.View>
          
          <TouchableOpacity style={styles.button} onPress={handleJoinUs}>
            <Text style={styles.buttonText}>Join Us Now</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 30,
    paddingTop: 100,
    paddingBottom: 60,
    justifyContent: 'flex-end',
    zIndex: 2, // Ensure content is above background
  },
  textContainer: {
    marginBottom: 200, // 200px above the button
  },
  titleLine1: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#ffffff',
    fontFamily: 'System',
    marginBottom: -10,
  },
  titleLine2: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#ffffff',
    fontFamily: 'System',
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
    marginBottom: 38, // Lowered by 35% (58 * 0.65)
  },
  button: {
    width: width * 0.48, // Same width as other buttons
    height: 60,
    borderRadius: 30,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  buttonText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333333',
    fontFamily: 'System',
  },
  dotsContainer: {
    flexDirection: 'row',
    marginBottom: 36, // 50% more space between indicator and button (24 * 1.5)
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

export default StrainLabsScreen;


