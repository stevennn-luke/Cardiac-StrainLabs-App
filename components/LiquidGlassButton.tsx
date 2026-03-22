import React from 'react';
import { TouchableOpacity, Text, StyleSheet, Dimensions, View } from 'react-native';
import { BlurView } from 'expo-blur';

const { width } = Dimensions.get('window');

interface LiquidGlassButtonProps {
  title: string;
  onPress: () => void;
  width?: number;
  height?: number;
  fontSize?: number;
  intensity?: number;
  tint?: 'light' | 'dark' | 'default';
}

const LiquidGlassButton: React.FC<LiquidGlassButtonProps> = ({
  title,
  onPress,
  width: buttonWidth = width * 0.8,
  height: buttonHeight = 60,
  fontSize = 20,
  intensity = 80,
  tint = 'light',
}) => {
  return (
    <TouchableOpacity style={[styles.buttonContainer, { width: buttonWidth }]} onPress={onPress}>
      <BlurView
        intensity={intensity}
        tint={tint}
        style={[styles.liquidGlassButton, { height: buttonHeight, borderRadius: buttonHeight / 2 }]}
      >
        <View style={[styles.buttonInner, { borderRadius: buttonHeight / 2 }]}>
          <Text style={[styles.buttonText, { fontSize }]}>{title}</Text>
        </View>
      </BlurView>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  buttonContainer: {
    alignSelf: 'center',
  },
  liquidGlassButton: {
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  buttonInner: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  buttonText: {
    fontWeight: '600',
    color: '#333333',
    fontFamily: 'System',
    textShadowColor: 'rgba(255, 255, 255, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});

export default LiquidGlassButton;


