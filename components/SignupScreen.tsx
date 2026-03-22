import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  StatusBar,
  TouchableOpacity,
  TextInput,
  Alert,
  Image,
  TouchableWithoutFeedback,
  Keyboard,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { useFonts, Inter_200ExtraLight } from '@expo-google-fonts/inter';
import { ZenKakuGothicAntique_300Light, ZenKakuGothicAntique_400Regular, ZenKakuGothicAntique_500Medium, ZenKakuGothicAntique_700Bold, ZenKakuGothicAntique_900Black } from '@expo-google-fonts/zen-kaku-gothic-antique';

const { width, height } = Dimensions.get('window');

interface SignupScreenProps {
  onBack: () => void;
  onLogin: () => void;
  onSignupSuccess: () => void;
}

const SignupScreen: React.FC<SignupScreenProps> = ({ onBack, onLogin, onSignupSuccess }) => {
  const [fontsLoaded] = useFonts({
    Inter_200ExtraLight,
    ZenKakuGothicAntique_300Light,
    ZenKakuGothicAntique_400Regular,
    ZenKakuGothicAntique_500Medium,
    ZenKakuGothicAntique_700Bold,
    ZenKakuGothicAntique_900Black,
  });

  const { signUp, signInWithGoogle } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleSignup = async () => {
    if (!name || !email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    
    try {
      const result = await signUp(email, password);
      if (result.success) {
        onSignupSuccess();
      } else {
        Alert.alert('Error', result.error);
      }
    } catch (error) {
      Alert.alert('Error', 'An unexpected error occurred');
    }
  };

  const handleGoogleSignup = async () => {
    try {
      const result = await signInWithGoogle();
      if (result.success) {
        onSignupSuccess();
      } else {
        Alert.alert('Error', result.error);
      }
    } catch (error) {
      Alert.alert('Error', 'An unexpected error occurred');
    }
  };

  if (!fontsLoaded) {
    return null;
  }

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />

        <TouchableOpacity style={styles.backButton} onPress={onBack}>
          <Ionicons name="chevron-back" size={28} color="#000000" />
        </TouchableOpacity>

        <View style={styles.contentContainer}>
        <Animated.View 
          style={[
            styles.formContainer,
            {
              opacity: fadeAnim,
            }
          ]}
        >
          <View style={styles.titleContainer}>
            <Text style={styles.titleLine1}>Create an</Text>
            <Text style={styles.titleLine2}>Account</Text>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Your Name</Text>
            <TextInput
              style={styles.textInput}
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Email</Text>
            <TextInput
              style={styles.textInput}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              {password.length > 0 && (
                <TouchableOpacity 
                  style={styles.eyeButton}
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Ionicons 
                    name={showPassword ? 'eye-off' : 'eye'} 
                    size={20} 
                    color="#666" 
                  />
                </TouchableOpacity>
              )}
            </View>
          </View>

          <TouchableOpacity style={styles.getStartedButton} onPress={handleSignup}>
            <Text style={styles.getStartedButtonText}>GET STARTED</Text>
          </TouchableOpacity>

          <View style={styles.dividerContainer}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>Or</Text>
            <View style={styles.dividerLine} />
          </View>

          <View style={styles.socialButtonsContainer}>
            <TouchableOpacity style={styles.socialButton} onPress={handleGoogleSignup}>
              <Image 
                source={require('../assets/credentials-logo/google.png')} 
                style={styles.socialIcon}
                resizeMode="contain"
              />
              <Text style={styles.socialButtonLabel}>Sign up with Google</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.socialButton}>
              <Image 
                source={require('../assets/credentials-logo/apple.png')} 
                style={styles.socialIcon}
                resizeMode="contain"
              />
              <Text style={styles.socialButtonLabel}>Sign up with Apple</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.signInContainer}>
            <Text style={styles.signInText}>Own an Account? </Text>
            <TouchableOpacity onPress={onLogin}>
              <Text style={styles.signInLink}>SignIn</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </View>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 48,
  },
  formContainer: {
    width: '100%',
    maxWidth: '98%',
    paddingHorizontal: 8,
  },
  titleContainer: {
    marginBottom: 12,
  },
  titleLine1: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#333333',
    textAlign: 'left',
    fontFamily: 'ZenKakuGothicAntique_700Bold',
    lineHeight: 42,
  },
  titleLine2: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#333333',
    textAlign: 'left',
    fontFamily: 'ZenKakuGothicAntique_700Bold',
    lineHeight: 42,
    marginTop: 2,
  },
  inputContainer: {
    marginBottom: 10,
  },
  inputLabel: {
    fontSize: 20,
    color: '#333',
    marginBottom: 3,
    fontFamily: 'ZenKakuGothicAntique_500Medium',
  },
  textInput: {
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    padding: 14,
    fontSize: 20,
    backgroundColor: '#fff',
    fontFamily: 'ZenKakuGothicAntique_400Regular',
    minHeight: 47,
    width: '100%',
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    backgroundColor: '#fff',
    minHeight: 47,
    width: '100%',
  },
  passwordInput: {
    flex: 1,
    padding: 14,
    fontSize: 20,
    fontFamily: 'ZenKakuGothicAntique_400Regular',
  },
  eyeButton: {
    padding: 10,
  },

  backButton: {
    position: 'absolute',
    top: 60,
    left: 20,
    zIndex: 1,
    padding: 8,
  },
  getStartedButton: {
    backgroundColor: '#000000',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 16,
    minHeight: 54,
    justifyContent: 'center',
  },
  getStartedButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: 'ZenKakuGothicAntique_700Bold',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 25,
  },
  dividerLine: {
    flex: 1,
    height: 2,
    backgroundColor: '#e0e0e0',
  },
  dividerText: {
    marginHorizontal: 20,
    color: '#666',
    fontSize: 16,
    fontFamily: 'ZenKakuGothicAntique_400Regular',
  },
  socialButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 35,
    gap: 15,
  },
  socialButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 30,
    paddingVertical: 14,
    paddingHorizontal: 10,
    minHeight: 60,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    gap: 8,
  },
  socialIcon: {
    width: 22,
    height: 22,
  },
  socialButtonLabel: {
    fontSize: 14,
    color: '#666',
    fontFamily: 'ZenKakuGothicAntique_500Medium',
  },
  signInContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  signInText: {
    fontSize: 16,
    color: '#666',
    fontFamily: 'ZenKakuGothicAntique_400Regular',
  },
  signInLink: {
    fontSize: 16,
    color: '#333',
    fontWeight: 'bold',
    textDecorationLine: 'underline',
    fontFamily: 'ZenKakuGothicAntique_700Bold',
  },
});

export default SignupScreen;