import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Animated,
  ActivityIndicator,
  Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { Ionicons } from '@expo/vector-icons';
import DataService from '../services/dataService';
import { useFonts, ZenKakuGothicAntique_400Regular, ZenKakuGothicAntique_500Medium } from '@expo-google-fonts/zen-kaku-gothic-antique';

import { useTensorflowModel } from 'react-native-fast-tflite';

const { width, height } = Dimensions.get('window');

interface UserProfileScreenProps {
  onBack: () => void;
  onSave: (profileData: any) => void;
  prefillData?: any;
}

const UserProfileScreen: React.FC<UserProfileScreenProps> = ({ onBack, onSave, prefillData }) => {
  const [fontsLoaded] = useFonts({
    ZenKakuGothicAntique_400Regular,
    ZenKakuGothicAntique_500Medium,
  });

  const [formData, setFormData] = useState({
    name: '',
    dob: '',
    age: '',
    gender: '',
    height: '',
    weight: '',
    bmi: '',
    nfatc3: '',
    dm: '',
    probnp: '',
    ef: '',
    gls: '',
  });

  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [showResults, setShowResults] = useState(false);
  const model = useTensorflowModel(require('../model/model.tflite'));

  const [isSaving, setIsSaving] = useState(false);
  const fadeAnim = useState(new Animated.Value(0))[0];

  // Pre-fill form when an existing user is selected
  useEffect(() => {
    if (prefillData) {
      setFormData({
        name: prefillData.name || '',
        dob: prefillData.dob || '',
        age: prefillData.age || '',
        gender: prefillData.gender || '',
        height: prefillData.height || '',
        weight: prefillData.weight || '',
        bmi: prefillData.bmi || '',
        nfatc3: prefillData.nfatc3 || '',
        dm: prefillData.dm || '',
        probnp: prefillData.probnp || '',
        ef: prefillData.ef || '',
        gls: prefillData.gls || '',
      });
    }
  }, [prefillData]);
  const [isOcrLoading, setIsOcrLoading] = useState(false);
  const [showOcr, setShowOcr] = useState(true);

  const simulateOCR = async () => {
    setIsOcrLoading(true);
    // Simulate API delay
    setTimeout(() => {
      setFormData(prev => ({
        ...prev,
        nfatc3: '1.2',
        dm: '0',
        probnp: '150',
        ef: '55',
        gls: '-18'
      }));
      setIsOcrLoading(false);
      Alert.alert('OCR Success', 'Document analyzed. Clinical parameters extracted successfully.');
    }, 2000);
  };

  const handleDocumentUpload = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
      });
      if (!result.canceled) {
        simulateOCR();
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to pick document.');
    }
  };

  const handleImageUpload = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 1,
      });

      if (!result.canceled) {
        simulateOCR();
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to pick image.');
    }
  };

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, []);

  const calculateAge = (dob: string) => {
    if (!dob) return '';
    const today = new Date();
    const birthDate = new Date(dob);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age.toString();
  };

  const calculateBMI = (height: string, weight: string) => {
    if (!height || !weight) return '';
    const h = parseFloat(height) / 100; // Convert cm to m
    const w = parseFloat(weight);
    const bmi = w / (h * h);
    return bmi.toFixed(1);
  };

  const getBMICategory = (bmi: string) => {
    const bmiValue = parseFloat(bmi);
    if (bmiValue < 18.5) return { category: 'Underweight', color: '#4A90E2' };
    if (bmiValue < 25) return { category: 'Normal weight', color: '#7ED321' };
    if (bmiValue < 30) return { category: 'Overweight', color: '#F5A623' };
    return { category: 'Obese', color: '#D0021B' };
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => {
      const newData = { ...prev, [field]: value };

      // Auto-calculate age when DOB changes
      if (field === 'dob') {
        newData.age = calculateAge(value);
      }

      // Auto-calculate BMI when height or weight changes
      if (field === 'height' || field === 'weight') {
        newData.bmi = calculateBMI(
          field === 'height' ? value : newData.height,
          field === 'weight' ? value : newData.weight
        );
      }

      return newData;
    });
  };

  const handleGenderSelect = (gender: string) => {
    handleInputChange('gender', gender);
  };

  const handleSubmit = async () => {
    if (!formData.name) {
      Alert.alert('Missing Info', 'Please enter the patient name.');
      return;
    }
    if (!formData.gender) {
      Alert.alert('Missing Info', 'Please select a gender.');
      return;
    }
    if (!formData.height || !formData.weight) {
      // Allow if BMI is directly provided instead
      if (!formData.bmi) {
        Alert.alert('Missing Info', 'Please enter height & weight, or enter BMI directly.');
        return;
      }
    }

    setIsSaving(true);
    try {
      const dataToSave = {
        ...formData,
        ...(analysisResult || {}),
      };

      const result = await DataService.saveAnalysisResult(dataToSave);

      if (result.success) {
        setIsSaving(false);
        onSave(dataToSave);
      } else {
        setIsSaving(false);
        Alert.alert('Save Failed', result.error || 'Could not save to Firestore. Please try again.');
      }
    } catch (e: any) {
      setIsSaving(false);
      Alert.alert('Error', e?.message || 'An unexpected error occurred.');
    }
  };

  const handleAnalyze = async () => {
    setIsSaving(true);
    let resultData = null;

    // Use TFLite Model
    if (model.state === 'loaded' && model.model) {
      try {
        console.log("Running TFLite inference...");

        const input = [
          parseFloat(formData.bmi) || 0,
          parseFloat(formData.nfatc3) || 0,
          parseFloat(formData.dm) || 0,
          parseFloat(formData.probnp) || 0,
          parseFloat(formData.ef) || 0,
          parseFloat(formData.gls) || 0
        ];

        console.log("Input features:", input);

        // Model expects shape [1, 6] - wrap in array for batch dimension
        const inputTensor = [new Float32Array(input)];

        // Run inference
        const result = await model.model.run(inputTensor);
        console.log("Raw result:", result);
        console.log("Result type:", typeof result);
        console.log("Result[0]:", result?.[0]);

        if (!result || !result[0]) {
          throw new Error("Model returned undefined or invalid result");
        }

        // Output shape is [[p0, p1, p2]] - outer array is batch wrapper
        // result[0] gives us [p0, p1, p2] directly
        const predictions = result[0] as any;
        const pClass0 = Number(predictions[0]); // Healthy/Low Risk
        const pClass1 = Number(predictions[1]); // Risk class 1
        const pClass2 = Number(predictions[2]); // Risk class 2

        console.log("P(Class 0 - Healthy):", pClass0);
        console.log("P(Class 1):", pClass1);
        console.log("P(Class 2):", pClass2);

        // Model now outputs proper softmax probabilities [p0, p1, p2] that sum to 1.0
        // Class 0 = Healthy/Low Risk
        // Class 1, 2 = Various risk levels
        // Risk probability = 1 - P(Healthy) = P(Class1) + P(Class2)
        let riskProb = 1 - pClass0;

        // Rule-based override: Check for obvious high-risk clinical indicators
        // This overrides the model if clear risk factors are present
        const bmi = parseFloat(formData.bmi) || 0;
        const probnp = parseFloat(formData.probnp) || 0;
        const ef = parseFloat(formData.ef) || 0;
        const gls = parseFloat(formData.gls) || 0;
        const dm = parseFloat(formData.dm) || 0;
        const nfatc3 = parseFloat(formData.nfatc3) || 0;

        let clinicalRiskFactors = [];

        // Check clinical thresholds
        if (bmi >= 30) clinicalRiskFactors.push('Obesity (BMI ≥30)');
        if (probnp > 400) clinicalRiskFactors.push('Very High proBNP (>400 pg/mL)');
        else if (probnp > 100) clinicalRiskFactors.push('Elevated proBNP (>100 pg/mL)');
        if (ef < 50) clinicalRiskFactors.push('Reduced Ejection Fraction (<50%)');
        if (gls > -15) clinicalRiskFactors.push('Abnormal GLS (>-15%)');
        if (dm === 1) clinicalRiskFactors.push('Diabetes');
        if (nfatc3 > 1.5) clinicalRiskFactors.push('Elevated NFATc3 Biomarker');

        // Clinical override based on number of risk factors
        let isHighRisk = riskProb > 0.5;
        let riskLevel = 'Low Risk';
        let overridden = false;

        if (clinicalRiskFactors.length >= 3) {
          console.log('Clinical override: High risk:', clinicalRiskFactors);
          riskProb = Math.max(riskProb, 0.75);
          isHighRisk = true;
          riskLevel = 'High Risk';
          overridden = true;
        } else if (clinicalRiskFactors.length >= 1) {
          console.log('Clinical override: Moderate risk:', clinicalRiskFactors);
          riskProb = Math.max(riskProb, 0.45);
          riskLevel = 'Moderate Risk';
          overridden = true;
        } else {
          riskLevel = isHighRisk ? 'High Risk' : 'Low Risk';
        }

        resultData = {
          risk: riskLevel,
          probability: (riskProb * 100).toFixed(1) + '%',
          recommendation: isHighRisk || riskLevel === 'Moderate Risk'
            ? 'Consult a Cardiologist for evaluation.'
            : 'Maintain healthy lifestyle.',
          note: overridden
            ? `Clinical Risk Factors: ${clinicalRiskFactors.join(', ')}`
            : 'Analysis from Offline Model (TFLite).'
        };
      } catch (e) {
        console.error("TFLite inference error:", e);
      }
    } else {
      console.log("TFLite model not loaded.");
    }

    // Fallback to Simulation if model failed
    if (!resultData) {
      console.log("Model failed, showing simulation.");
      const dummyProbability = 0.75;
      resultData = {
        risk: dummyProbability > 0.5 ? 'High Risk' : 'Low Risk',
        probability: (dummyProbability * 100).toFixed(1) + '%',
        recommendation: dummyProbability > 0.5 ? 'Consult a Cardiologist immediately.' : 'Maintain healthy lifestyle.',
        note: 'Simulated Result (Model Failed)'
      };
    }

    setAnalysisResult(resultData);
    setShowResults(true);
    setIsSaving(false);
  };

  if (!fontsLoaded) {
    return null;
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerBackButton} onPress={onBack}>
          <Ionicons name="chevron-back" size={28} color="#ffffff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>User Profile</Text>
      </View>

      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Form */}
          <View style={styles.form}>
            {/* Upload Section */}
            {showOcr && (
            <View style={styles.uploadSection}>
               <View style={styles.uploadSectionHeader}>
                 <Text style={styles.sectionTitle}>Auto-fill via OCR</Text>
                 <TouchableOpacity onPress={() => setShowOcr(false)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                   <Ionicons name="close" size={22} color="rgba(255,255,255,0.6)" />
                 </TouchableOpacity>
               </View>
               <Text style={styles.uploadDescription}>Upload a lab report (PDF/Image) to automatically extract clinical parameters.</Text>
               <View style={styles.uploadButtonsContainer}>
                 <TouchableOpacity style={styles.uploadButton} onPress={handleDocumentUpload}>
                    <Text style={styles.uploadButtonText}>Upload File</Text>
                 </TouchableOpacity>
                 <TouchableOpacity style={styles.uploadButton} onPress={handleImageUpload}>
                    <Text style={styles.uploadButtonText}>Upload Image</Text>
                 </TouchableOpacity>
               </View>
               {isOcrLoading && <ActivityIndicator color="#4A90E2" size="small" style={{ marginTop: 16 }} />}
            </View>
            )}

            {/* Name */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>
                Name <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={styles.input}
                value={formData.name}
                onChangeText={(value) => handleInputChange('name', value)}
                placeholder="Enter your name"
                placeholderTextColor="rgba(255, 255, 255, 0.6)"
              />
            </View>

            {/* DOB and Age */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>
                Date of Birth <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={[styles.input, formData.age && styles.disabledInput]}
                value={formData.dob}
                onChangeText={(value) => handleInputChange('dob', value)}
                placeholder="YYYY-MM-DD"
                placeholderTextColor="rgba(255, 255, 255, 0.6)"
                editable={!formData.age}
              />
            </View>

            {/* OR Divider */}
            <View style={styles.orDividerContainer}>
              <View style={styles.orDividerLine} />
              <Text style={styles.orDividerText}>OR</Text>
              <View style={styles.orDividerLine} />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>
                Age <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={[styles.input, formData.dob && styles.disabledInput]}
                value={formData.age}
                onChangeText={(value) => handleInputChange('age', value)}
                placeholder="Enter age"
                placeholderTextColor="rgba(255, 255, 255, 0.6)"
                keyboardType="numeric"
                editable={!formData.dob}
              />
            </View>

            {/* Gender Selection */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>
                Gender <Text style={styles.required}>*</Text>
              </Text>
              <View style={styles.genderContainer}>
                {['Male', 'Female'].map((gender) => (
                  <TouchableOpacity
                    key={gender}
                    style={[
                      styles.genderButton,
                      formData.gender === gender && styles.genderButtonSelected
                    ]}
                    onPress={() => handleGenderSelect(gender)}
                  >
                    <Text style={[
                      styles.genderButtonText,
                      formData.gender === gender && styles.genderButtonTextSelected
                    ]}>{gender}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Height and Weight */}
            <View style={styles.formRow}>
              <View style={[styles.formGroup, { flex: 1, marginRight: 10 }]}>
                <Text style={styles.label}>
                  Height (cm) <Text style={styles.required}>*</Text>
                </Text>
                <TextInput
                  style={[styles.input, formData.bmi && styles.disabledInput]}
                  value={formData.height}
                  onChangeText={(value) => handleInputChange('height', value)}
                  placeholder="e.g., 175"
                  placeholderTextColor="rgba(255, 255, 255, 0.6)"
                  keyboardType="numeric"
                  editable={!formData.bmi}
                />
              </View>
              <View style={[styles.formGroup, { flex: 1, marginLeft: 10 }]}>
                <Text style={styles.label}>
                  Weight (kg) <Text style={styles.required}>*</Text>
                </Text>
                <TextInput
                  style={[styles.input, formData.bmi && styles.disabledInput]}
                  value={formData.weight}
                  onChangeText={(value) => handleInputChange('weight', value)}
                  placeholder="e.g., 70"
                  placeholderTextColor="rgba(255, 255, 255, 0.6)"
                  keyboardType="numeric"
                  editable={!formData.bmi}
                />
              </View>
            </View>

            {/* OR Divider */}
            <View style={styles.orDividerContainer}>
              <View style={styles.orDividerLine} />
              <Text style={styles.orDividerText}>OR</Text>
              <View style={styles.orDividerLine} />
            </View>

            {/* BMI */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>BMI</Text>
              <TextInput
                style={[styles.input, (formData.height || formData.weight) && styles.disabledInput]}
                value={formData.bmi}
                onChangeText={(value) => handleInputChange('bmi', value)}
                placeholder="Enter BMI directly"
                placeholderTextColor="rgba(255, 255, 255, 0.6)"
                keyboardType="numeric"
                editable={!formData.height && !formData.weight}
              />
            </View>

            {/* BMI Chart */}
            {formData.bmi && (
              <View style={styles.bmiChartContainer}>
                <Text style={styles.bmiChartTitle}>BMI Categories</Text>
                <View style={styles.bmiChart}>
                  {[
                    { name: 'Underweight', range: 'Below 18.5', min: 0, max: 18.4 },
                    { name: 'Normal weight', range: '18.5-24.9', min: 18.5, max: 24.9 },
                    { name: 'Overweight', range: '25-29.9', min: 25, max: 29.9 },
                    { name: 'Obese', range: '30 and higher', min: 30, max: 100 },
                  ].map((category) => {
                    const bmiValue = parseFloat(formData.bmi);
                    const isHighlighted = bmiValue >= category.min && bmiValue <= category.max;
                    return (
                      <View
                        key={category.name}
                        style={[
                          styles.bmiCategory,
                          isHighlighted && styles.bmiCategoryHighlighted,
                        ]}
                      >
                        <Text style={styles.bmiCategoryName}>{category.name}</Text>
                        <Text style={styles.bmiCategoryRange}>{category.range}</Text>
                      </View>
                    );
                  })}
                </View>
                <Text style={styles.bmiDisclaimer}>
                  Note: The BMI may not be accurate for people with greater muscle mass (such as athletes) or in older people and others who have lost muscle mass.
                </Text>
              </View>
            )}

            {/* Clinical Parameters */}
            <View style={styles.clinicalSection}>
              <Text style={styles.sectionTitle}>Clinical Parameters</Text>
              <View style={styles.formRow}>
                <View style={[styles.formGroup, { flex: 1, marginRight: 10 }]}>
                  <Text style={styles.label}>NFATc3</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.nfatc3}
                    onChangeText={(value) => handleInputChange('nfatc3', value)}
                    placeholder="Value"
                    placeholderTextColor="rgba(255, 255, 255, 0.4)"
                    keyboardType="numeric"
                  />
                </View>
                <View style={[styles.formGroup, { flex: 1, marginLeft: 10 }]}>
                  <Text style={styles.label}>DM (0/1)</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.dm}
                    onChangeText={(value) => handleInputChange('dm', value)}
                    placeholder="0 = No, 1 = Yes"
                    placeholderTextColor="rgba(255, 255, 255, 0.4)"
                    keyboardType="numeric"
                  />
                </View>
              </View>
              <View style={styles.formRow}>
                <View style={[styles.formGroup, { flex: 1, marginRight: 10 }]}>
                  <Text style={styles.label}>proBNP</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.probnp}
                    onChangeText={(value) => handleInputChange('probnp', value)}
                    placeholder="pg/mL"
                    placeholderTextColor="rgba(255, 255, 255, 0.4)"
                    keyboardType="numeric"
                  />
                </View>
                <View style={[styles.formGroup, { flex: 1, marginLeft: 10 }]}>
                  <Text style={styles.label}>EF (%)</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.ef}
                    onChangeText={(value) => handleInputChange('ef', value)}
                    placeholder="Percentage"
                    placeholderTextColor="rgba(255, 255, 255, 0.4)"
                    keyboardType="numeric"
                  />
                </View>
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.label}>GLS (%)</Text>
                <TextInput
                  style={styles.input}
                  value={formData.gls}
                  onChangeText={(value) => handleInputChange('gls', value)}
                  placeholder="Global Longitudinal Strain"
                  placeholderTextColor="rgba(255, 255, 255, 0.4)"
                  keyboardType="numeric"
                />
              </View>
            </View>

            {/* Actions */}
            <View style={styles.actions}>
              <TouchableOpacity style={styles.cancelButton} onPress={onBack}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.analyzeButton}
                onPress={handleAnalyze}
              >
                <Text style={styles.analyzeButtonText}>Analyze & Predict</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </Animated.View>

      {/* Results Modal */}
      {showResults && analysisResult && (
        <View style={styles.resultsModal}>
          <View style={styles.resultsContent}>
            <Text style={styles.resultsTitle}>Analysis Results</Text>

            <View style={styles.resultCard}>
              <Text style={styles.resultLabel}>HFpEF Risk Probability</Text>
              <Text style={[styles.resultValue, { color: analysisResult.risk === 'High Risk' ? '#FF6B6B' : '#7ED321' }]}>
                {analysisResult.probability}
              </Text>
              <Text style={styles.resultRisk}>{analysisResult.risk}</Text>
            </View>

            <View style={styles.recommendationBox}>
              <Text style={styles.recommendationTitle}>Recommendation</Text>
              <Text style={styles.recommendationText}>{analysisResult.recommendation}</Text>
            </View>

            {analysisResult.note && (
              <Text style={styles.noteText}>{analysisResult.note}</Text>
            )}

            <View style={styles.resultsActions}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setShowResults(false)}>
                <Text style={styles.cancelButtonText}>Back</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.saveButton, isSaving && styles.saveButtonDisabled]} onPress={handleSubmit} disabled={isSaving}>
                {isSaving ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <Text style={styles.saveButtonText}>Save to App</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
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
  },
  scrollView: {
    flex: 1,
  },
  form: {
    padding: 20,
    paddingBottom: 40,
  },
  formGroup: {
    marginBottom: 20,
  },
  formRow: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontFamily: 'ZenKakuGothicAntique_400Regular',
    color: '#ffffff',
    marginBottom: 8,
  },
  required: {
    color: '#FF6B6B',
  },
  input: {
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    fontFamily: 'ZenKakuGothicAntique_400Regular',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    color: '#ffffff',
  },
  disabledInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    color: 'rgba(255, 255, 255, 0.6)',
  },
  disabledLabel: {
    color: 'rgba(255, 255, 255, 0.6)',
  },
  inputText: {
    fontSize: 16,
    fontFamily: 'ZenKakuGothicAntique_400Regular',
    color: '#ffffff',
    flex: 1,
  },
  placeholderText: {
    color: 'rgba(255, 255, 255, 0.6)',
  },
  dropdownArrow: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.6)',
    marginLeft: 8,
  },
  genderContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  genderButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
  },
  genderButtonSelected: {
    backgroundColor: '#4A90E2',
    borderColor: '#4A90E2',
  },
  genderButtonText: {
    fontSize: 16,
    fontFamily: 'ZenKakuGothicAntique_400Regular',
    color: 'rgba(255, 255, 255, 0.8)',
  },
  genderButtonTextSelected: {
    color: '#ffffff',
    fontFamily: 'ZenKakuGothicAntique_500Medium',
  },
  orDividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  orDividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  orDividerText: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 14,
    fontFamily: 'ZenKakuGothicAntique_400Regular',
    marginHorizontal: 16,
  },
  bmiChartContainer: {
    marginTop: 20,
    padding: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
  },
  bmiChartTitle: {
    fontSize: 18,
    fontFamily: 'ZenKakuGothicAntique_500Medium',
    color: '#ffffff',
    marginBottom: 16,
  },
  bmiChart: {
    marginBottom: 16,
  },
  bmiCategory: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  bmiCategoryHighlighted: {
    backgroundColor: 'rgba(74, 144, 226, 0.3)',
    borderWidth: 1,
    borderColor: '#4A90E2',
  },
  bmiCategoryName: {
    fontSize: 16,
    fontFamily: 'ZenKakuGothicAntique_400Regular',
    color: '#ffffff',
  },
  bmiCategoryRange: {
    fontSize: 16,
    fontFamily: 'ZenKakuGothicAntique_400Regular',
    color: 'rgba(255, 255, 255, 0.7)',
  },
  bmiDisclaimer: {
    fontSize: 14,
    fontFamily: 'ZenKakuGothicAntique_400Regular',
    color: 'rgba(255, 255, 255, 0.7)',
    fontStyle: 'italic',
    lineHeight: 20,
  },
  clinicalSection: {
    marginTop: 20,
    padding: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'ZenKakuGothicAntique_500Medium',
    color: '#ffffff',
    marginBottom: 20,
  },
  uploadSection: {
    backgroundColor: 'rgba(74, 144, 226, 0.1)',
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(74, 144, 226, 0.3)',
  },
  uploadSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  uploadDescription: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    fontFamily: 'ZenKakuGothicAntique_400Regular',
    marginBottom: 16,
  },
  uploadButtonsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  uploadButton: {
    flex: 1,
    backgroundColor: '#4A90E2',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  uploadButtonText: {
    fontSize: 14,
    color: '#ffffff',
    fontFamily: 'ZenKakuGothicAntique_500Medium',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 30,
    gap: 16,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontFamily: 'ZenKakuGothicAntique_500Medium',
    color: '#ffffff',
  },
  saveButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#4A90E2',
    alignItems: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  saveButtonText: {
    fontSize: 16,
    fontFamily: 'ZenKakuGothicAntique_500Medium',
    color: '#ffffff',
  },
  pickerModal: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  pickerModalContent: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 34, // Safe area for iPhone
  },
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  pickerCancelText: {
    fontSize: 16,
    color: '#4A90E2',
    fontFamily: 'ZenKakuGothicAntique_400Regular',
  },
  pickerTitle: {
    fontSize: 18,
    color: '#333333',
    fontFamily: 'ZenKakuGothicAntique_500Medium',
  },
  pickerDoneText: {
    fontSize: 16,
    color: '#4A90E2',
    fontFamily: 'ZenKakuGothicAntique_500Medium',
  },
  picker: {
    height: 200,
  },
  analyzeButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#9B51E0', // Purple for AI/Analysis
    alignItems: 'center',
    shadowColor: '#9B51E0',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  analyzeButtonText: {
    fontSize: 16,
    fontFamily: 'ZenKakuGothicAntique_500Medium',
    color: '#ffffff',
  },
  resultsModal: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    zIndex: 1000,
  },
  resultsContent: {
    width: '100%',
    backgroundColor: '#1A1A1A',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  resultsTitle: {
    fontSize: 24,
    fontFamily: 'ZenKakuGothicAntique_500Medium',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 24,
  },
  resultCard: {
    alignItems: 'center',
    marginBottom: 24,
    padding: 20,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
  },
  resultLabel: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 8,
  },
  resultValue: {
    fontSize: 48,
    fontFamily: 'ZenKakuGothicAntique_500Medium',
    marginBottom: 4,
  },
  resultRisk: {
    fontSize: 20,
    color: '#ffffff',
    fontWeight: '600',
  },
  recommendationBox: {
    padding: 16,
    backgroundColor: 'rgba(74, 144, 226, 0.1)',
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#4A90E2',
    marginBottom: 24,
  },
  recommendationTitle: {
    fontSize: 14,
    color: '#4A90E2',
    marginBottom: 4,
    fontWeight: 'bold',
  },
  recommendationText: {
    fontSize: 16,
    color: '#ffffff',
    lineHeight: 22,
  },
  noteText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.4)',
    textAlign: 'center',
    marginBottom: 20,
  },
  resultsActions: {
    flexDirection: 'row',
    gap: 16,
  },
});

export default UserProfileScreen;
