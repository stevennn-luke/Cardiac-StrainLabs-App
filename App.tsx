import React, { useState, useRef } from 'react';
import { Animated } from 'react-native';
import { AuthProvider } from './contexts/AuthContext';
import StableBackground from './components/StableBackground';
import SplashScreen from './components/SplashScreen';
import StrainLabsScreen from './components/StrainLabsScreen';
import CardiacFailureScreen from './components/CardiacFailureScreen';
import LoginScreen from './components/LoginScreen';
import SignupScreen from './components/SignupScreen';
import HomeScreen from './components/HomeScreen';
import UserProfileScreen from './components/UserProfileScreen';
import HistoryScreen from './components/HistoryScreen';
import DoctorProfileScreen from './components/DoctorProfileScreen';
import UserSelectionScreen from './components/UserSelectionScreen';
import DataService from './services/dataService';
import ExistingUserScreen from './components/ExistingUserScreen';

type Screen = 'splash' | 'strainLabs' | 'cardiacFailure' | 'login' | 'signup' | 'home' | 'userProfile' | 'history' | 'userSelection' | 'doctorProfile' | 'existingUser';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('splash');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const [prefillData, setPrefillData] = useState<any>(null);

  const handleGetStarted = () => {
    animateToScreen('cardiacFailure');
  };

  const handleBack = () => {
    if (currentScreen === 'cardiacFailure') {
      animateToScreen('splash');
    } else if (currentScreen === 'strainLabs') {
      animateToScreen('cardiacFailure');
    } else if (currentScreen === 'login' || currentScreen === 'signup') {
      animateToScreen('splash');
    }
  };

  const handleNext = () => {
    animateToScreen('strainLabs');
  };

  const handleJoinUs = () => {
    animateToScreen('signup');
  };

  const handleLogin = () => {
    animateToScreen('login');
  };

  const handleSignUp = () => {
    animateToScreen('signup');
  };

  const handleLoginSuccess = () => {
    animateToScreen('home');
  };

  const handleSignupSuccess = () => {
    animateToScreen('home');
  };

  const handleLogout = () => {
    animateToScreen('splash');
  };

  const handleNavigateToDoctorProfile = () => {
    animateToScreen('doctorProfile');
  };

  const handleNavigateToUserSelection = () => {
    animateToScreen('userSelection');
  };

  const handleProfileBack = () => {
    animateToScreen('home');
  };


  const handleProfileSave = async (profileData: any) => {
    console.log('Profile saved:', profileData);

    // Save to Firestore
    const result = await DataService.saveAnalysisResult(profileData);

    if (result.success) {
      console.log('Data successfully saved to Firestore');
    } else {
      console.error('Failed to save data:', result.error);
    }

    animateToScreen('home');
  };

  const handleNavigateToHistory = () => {
    animateToScreen('history');
  };

  const handleSelectExistingUser = (userData: any) => {
    setPrefillData(userData);
    animateToScreen('userProfile');
  };

  const handleAnimateBackToHome = () => {
    animateToScreen('home');
  }


  const animateToScreen = (newScreen: Screen) => {
    if (isTransitioning) return;

    setIsTransitioning(true);

    let fadeOutDuration = 80;
    let fadeInDuration = 120;

    if (newScreen === 'home' || newScreen === 'userProfile' || newScreen === 'doctorProfile') {
      fadeOutDuration = 60;
      fadeInDuration = 100;
    } else if (newScreen === 'login' || newScreen === 'signup') {
      fadeOutDuration = 70;
      fadeInDuration = 110;
    }

    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: fadeOutDuration,
      useNativeDriver: true,
    }).start(() => {
      setCurrentScreen(newScreen);

      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: fadeInDuration,
        useNativeDriver: true,
      }).start(() => {
        setIsTransitioning(false);
      });
    });
  };


  const renderScreen = () => {
    switch (currentScreen) {
      case 'splash':
        return <SplashScreen onGetStarted={handleGetStarted} />;
      case 'strainLabs':
        return <StrainLabsScreen onBack={handleBack} onJoinUs={handleJoinUs} />;
      case 'cardiacFailure':
        return <CardiacFailureScreen onBack={handleBack} onNext={handleNext} />;
      case 'login':
        return <LoginScreen onBack={handleBack} onSignUp={handleSignUp} onLoginSuccess={handleLoginSuccess} />;
      case 'signup':
        return <SignupScreen onBack={handleBack} onLogin={handleLogin} onSignupSuccess={handleSignupSuccess} />;
      case 'home':
        return <HomeScreen onNavigateToDoctorProfile={handleNavigateToDoctorProfile} onNavigateToUserSelection={handleNavigateToUserSelection} />;
      case 'userSelection':
        return <UserSelectionScreen onBack={handleProfileBack} onAddNewUser={() => { setPrefillData(null); animateToScreen('userProfile'); }} onExistingUser={() => animateToScreen('existingUser')} />;
      case 'existingUser':
        return <ExistingUserScreen onBack={() => animateToScreen('userSelection')} onSelectUser={handleSelectExistingUser} />;
      case 'doctorProfile':
        return <DoctorProfileScreen onBack={handleProfileBack} onLogout={handleLogout} onNavigateToHistory={handleNavigateToHistory} />;
      case 'userProfile':
        return <UserProfileScreen onBack={handleProfileBack} onSave={handleProfileSave} prefillData={prefillData} />;
      case 'history':
        return <HistoryScreen onBack={handleAnimateBackToHome} />;
      default:
        return <SplashScreen onGetStarted={handleGetStarted} />;
    }
  };

  return (
    <AuthProvider>
      <StableBackground>
        <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
          {renderScreen()}
        </Animated.View>
      </StableBackground>
    </AuthProvider>
  );
}
