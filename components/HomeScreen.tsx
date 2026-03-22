import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Animated,
  Image,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { useFonts, ZenKakuGothicAntique_400Regular, ZenKakuGothicAntique_500Medium } from '@expo-google-fonts/zen-kaku-gothic-antique';

const { width } = Dimensions.get('window');

interface HomeScreenProps {
  onNavigateToDoctorProfile: () => void;
  onNavigateToUserSelection: () => void;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ onNavigateToDoctorProfile, onNavigateToUserSelection }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const [fontsLoaded] = useFonts({
    ZenKakuGothicAntique_400Regular,
    ZenKakuGothicAntique_500Medium,
  });

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleTryItOut = () => {
    onNavigateToUserSelection();
  };

  if (!fontsLoaded) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <View style={styles.loadingContent}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Image
          source={require('../assets/logo-CSL.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <TouchableOpacity onPress={onNavigateToDoctorProfile} style={styles.logoutButton}>
          <Text style={styles.logoutText}>Profile</Text>
        </TouchableOpacity>
      </View>

      <Animated.View style={[styles.contentContainer, { opacity: fadeAnim }]}>
        <View style={styles.titleContainer}>
          <Text style={styles.titleLine1}>Cardiac Care</Text>
          <Text style={styles.titleLine2}>from innovation to impact</Text>
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.descriptionText}>
            we propose a model, AI-driven heart health system that integrates clinical precision with public accessibility.
          </Text>
        </View>

        <TouchableOpacity style={styles.tryButton} onPress={handleTryItOut}>
          <Text style={styles.tryButtonText}>Try it out</Text>
        </TouchableOpacity>
      </Animated.View>

    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContent: {
    alignItems: 'center',
  },
  loadingText: {
    color: '#ffffff',
    fontSize: 18,
    fontFamily: 'ZenKakuGothicAntique_400Regular',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 80,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  logo: {
    width: 138,
    height: 69,
  },
  logoutButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
  },
  logoutText: {
    fontSize: 16,
    color: '#ffffff',
    fontFamily: 'ZenKakuGothicAntique_400Regular',
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'flex-start',
    paddingLeft: 20,
    paddingRight: 40,
  },
  titleContainer: {
    marginBottom: 26,
    maxWidth: width * 0.8,
  },
  titleLine1: {
    fontSize: 32,
    color: '#ffffff',
    fontFamily: 'ZenKakuGothicAntique_500Medium',
    lineHeight: 36,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  titleLine2: {
    fontSize: 32,
    color: '#ffffff',
    fontFamily: 'ZenKakuGothicAntique_500Medium',
    lineHeight: 36,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  textContainer: {
    marginBottom: 60,
    maxWidth: width * 0.8,
  },
  descriptionText: {
    fontSize: 18,
    color: '#ffffff',
    fontFamily: 'ZenKakuGothicAntique_400Regular',
    lineHeight: 26.4,
    textAlign: 'left',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  tryButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 30,
    paddingVertical: 17.6,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
    minWidth: width * 0.375,
    alignItems: 'center',
  },
  tryButtonText: {
    fontSize: 18,
    color: '#000000',
    fontFamily: 'ZenKakuGothicAntique_500Medium',
  },
  historyButton: {
    position: 'absolute',
    bottom: 50, // 30px + padding safe area approx
    alignSelf: 'center',
    padding: 10,
    zIndex: 10,
  },
  historyButtonText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 16,
    textDecorationLine: 'underline',
    fontFamily: 'ZenKakuGothicAntique_400Regular',
  },
});

export default HomeScreen;
