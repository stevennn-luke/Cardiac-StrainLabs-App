import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity, Animated, Image, TextInput, ScrollView, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../contexts/AuthContext';
import DataService from '../services/dataService';
import { useFonts, ZenKakuGothicAntique_400Regular, ZenKakuGothicAntique_500Medium } from '@expo-google-fonts/zen-kaku-gothic-antique';

const { width } = Dimensions.get('window');

interface DoctorProfileScreenProps {
  onBack: () => void;
  onLogout: () => void;
  onNavigateToHistory: () => void;
}

const DoctorProfileScreen: React.FC<DoctorProfileScreenProps> = ({ onBack, onLogout, onNavigateToHistory }) => {
  const { signOut } = useAuth();
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [profileName, setProfileName] = useState('');
  const [profileSpecialty, setProfileSpecialty] = useState('');
  const [profileEmail, setProfileEmail] = useState('');
  const [profileDob, setProfileDob] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      const response = await DataService.getDoctorProfile();
      if (response.success && response.data) {
        const data = response.data as any;
        setProfileName(data.name || '');
        setProfileSpecialty(data.specialty || '');
        setProfileEmail(data.email || '');
        setProfileDob(data.dob || '');
        setProfileImage(data.profileImage || null);
      }
      setIsLoading(false);
    };
    fetchProfile();
  }, []);

  const handleSaveProfile = async () => {
    setIsLoading(true);
    await DataService.saveDoctorProfile({
      name: profileName,
      specialty: profileSpecialty,
      email: profileEmail,
      dob: profileDob,
      profileImage: profileImage,
    });
    setIsEditing(false);
    setIsLoading(false);
  };

  const handleImageUpload = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 1,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setProfileImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error(error);
    }
  };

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

  const handleLogout = async () => {
    try {
      await signOut();
      onLogout();
    } catch (e) {
      console.error(e);
    }
  };

  if (!fontsLoaded) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerBackButton} onPress={onBack}>
          <Ionicons name="chevron-back" size={28} color="#ffffff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Doctor Profile</Text>
      </View>
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
          <View style={styles.profileCard}>
            <TouchableOpacity style={styles.editCardButton} onPress={isEditing ? handleSaveProfile : () => setIsEditing(true)}>
              {isLoading && isEditing ? (
                 <ActivityIndicator size="small" color="#4A90E2" />
              ) : (
                 <Ionicons name={isEditing ? "checkmark" : "pencil"} size={20} color="#4A90E2" />
              )}
            </TouchableOpacity>

            <TouchableOpacity onPress={handleImageUpload} style={styles.avatarPlaceholder}>
              {profileImage ? (
                <Image source={{ uri: profileImage }} style={styles.avatarImage} />
              ) : (
                <Text style={styles.avatarText}>Dr</Text>
              )}
              {isEditing && (
                <View style={styles.editImageOverlay}>
                  <Ionicons name="camera" size={20} color="#ffffff" />
                </View>
              )}
            </TouchableOpacity>

            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>NAME</Text>
              <TextInput 
                style={[styles.fieldInput, isEditing && styles.fieldInputEditing]} 
                value={profileName} 
                onChangeText={setProfileName} 
                editable={isEditing} 
                placeholder="Dr. Jane Doe"
                placeholderTextColor="rgba(255,255,255,0.3)"
              />
            </View>
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>POSITION</Text>
              <TextInput 
                style={[styles.fieldInput, isEditing && styles.fieldInputEditing]} 
                value={profileSpecialty} 
                onChangeText={setProfileSpecialty} 
                editable={isEditing} 
                placeholder="Cardiologist"
                placeholderTextColor="rgba(255,255,255,0.3)"
              />
            </View>
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>EMAIL</Text>
              <TextInput 
                style={[styles.fieldInput, isEditing && styles.fieldInputEditing]} 
                value={profileEmail} 
                onChangeText={setProfileEmail} 
                editable={isEditing} 
                placeholder="jane.doe@example.com"
                placeholderTextColor="rgba(255,255,255,0.3)"
              />
            </View>
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>DATE OF BIRTH</Text>
              <TextInput 
                style={[styles.fieldInput, isEditing && styles.fieldInputEditing]} 
                value={profileDob} 
                onChangeText={setProfileDob} 
                editable={isEditing} 
                placeholder="YYYY-MM-DD"
                placeholderTextColor="rgba(255,255,255,0.3)"
              />
            </View>
          </View>

          <TouchableOpacity style={styles.trackSectionButton} onPress={onNavigateToHistory}>
            <Text style={styles.trackSectionButtonText}>Track User</Text>
          </TouchableOpacity>

          <View style={styles.actionsBox}>
            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
              <Text style={styles.logoutButtonText}>Log Out</Text>
            </TouchableOpacity>
          </View>


        </ScrollView>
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
    paddingHorizontal: 20,
  },
  profileCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 20,
    padding: 30,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    position: 'relative',
  },
  editCardButton: {
    position: 'absolute',
    top: 20,
    right: 20,
    padding: 8,
    backgroundColor: 'rgba(74, 144, 226, 0.2)',
    borderRadius: 20,
    zIndex: 10,
  },
  avatarPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#4A90E2',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    alignSelf: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  editImageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 24,
    color: '#ffffff',
    fontFamily: 'ZenKakuGothicAntique_500Medium',
  },
  fieldContainer: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.5)',
    fontFamily: 'ZenKakuGothicAntique_400Regular',
    marginBottom: 4,
    letterSpacing: 1,
  },
  fieldInput: {
    fontSize: 16,
    color: '#ffffff',
    fontFamily: 'ZenKakuGothicAntique_500Medium',
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
    paddingVertical: 10,
    paddingHorizontal: 0,
    minHeight: 44,
  },
  fieldInputEditing: {
    borderBottomColor: '#4A90E2',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    paddingHorizontal: 12,
  },
  trackSectionButton: {
    backgroundColor: 'rgba(74, 144, 226, 0.3)',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#4A90E2',
  },
  trackSectionButtonText: {
    fontSize: 16,
    color: '#ffffff',
    fontFamily: 'ZenKakuGothicAntique_500Medium',
  },
  actionsBox: {
    marginBottom: 40,
  },
  logoutButton: {
    backgroundColor: '#FF6B6B',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
  },
  logoutButtonText: {
    fontSize: 18,
    color: '#ffffff',
    fontFamily: 'ZenKakuGothicAntique_500Medium',
  },
  visionMissionContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 24,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  visionTitle: {
    fontSize: 20,
    color: '#4A90E2',
    fontFamily: 'ZenKakuGothicAntique_700Bold',
    marginBottom: 12,
  },
  visionText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    fontFamily: 'ZenKakuGothicAntique_400Regular',
    lineHeight: 22,
    marginBottom: 24,
  },
});

export default DoctorProfileScreen;
