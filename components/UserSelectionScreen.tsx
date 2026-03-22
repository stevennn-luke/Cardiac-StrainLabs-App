import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFonts, ZenKakuGothicAntique_400Regular, ZenKakuGothicAntique_500Medium } from '@expo-google-fonts/zen-kaku-gothic-antique';

const { width } = Dimensions.get('window');

interface UserSelectionScreenProps {
  onBack: () => void;
  onAddNewUser: () => void;
  onExistingUser: () => void;
}

const UserSelectionScreen: React.FC<UserSelectionScreenProps> = ({ onBack, onAddNewUser, onExistingUser }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [fontsLoaded] = useFonts({
    ZenKakuGothicAntique_400Regular,
    ZenKakuGothicAntique_500Medium,
  });

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, []);

  if (!fontsLoaded) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerBackButton} onPress={onBack}>
          <Ionicons name="chevron-back" size={28} color="#ffffff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Select Option</Text>
      </View>
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.optionButton} onPress={onAddNewUser}>
            <Text style={styles.optionButtonText}>Add New User</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.existingButton} onPress={onExistingUser}>
            <Text style={styles.existingButtonText}>Use Existing User</Text>
          </TouchableOpacity>
        </View>

      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 80,
    paddingHorizontal: 20,
    paddingBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerBackButton: {
    marginRight: 10,
  },
  headerTitle: {
    fontSize: 28,
    color: '#ffffff',
    fontFamily: 'ZenKakuGothicAntique_500Medium',
  },
  content: {
    flex: 1,
    paddingHorizontal: 30,
    justifyContent: 'center',
  },
  buttonContainer: {
    gap: 20,
    marginBottom: 40,
  },
  optionButton: {
    backgroundColor: '#4A90E2',
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#4A90E2',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  optionButtonText: {
    fontSize: 18,
    fontFamily: 'ZenKakuGothicAntique_500Medium',
    color: '#ffffff',
  },
  existingButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
  },
  existingButtonText: {
    fontSize: 18,
    fontFamily: 'ZenKakuGothicAntique_500Medium',
    color: '#ffffff',
  },
  backButton: {
    alignSelf: 'center',
    padding: 10,
  },
  backButtonText: {
    fontSize: 16,
    fontFamily: 'ZenKakuGothicAntique_400Regular',
    color: 'rgba(255, 255, 255, 0.6)',
  },
});

export default UserSelectionScreen;
