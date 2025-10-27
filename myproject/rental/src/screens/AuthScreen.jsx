import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Animated,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
  Image,
  Dimensions,
} from "react-native";
import api from "../api/axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";

const { width, height } = Dimensions.get('window');

export default function AuthScreen({ navigation }) {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    username: "",
    password: "",
    confirmPassword: ""
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const logoScale = useRef(new Animated.Value(0.8)).current;
  const logoRotate = useRef(new Animated.Value(0)).current;
  const formSlide = useRef(new Animated.Value(30)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;

  // Input focus animations
  const [focusedInput, setFocusedInput] = useState(null);
  const inputScales = useRef({}).current;

  useEffect(() => {
    // Initial entrance animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.spring(logoScale, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();

    // Continuous logo pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(logoRotate, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: true,
        }),
        Animated.timing(logoRotate, {
          toValue: 0,
          duration: 3000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const toggleMode = () => {
    Animated.sequence([
      Animated.timing(formSlide, {
        toValue: -30,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(formSlide, {
          toValue: 0,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    setIsLogin(!isLogin);
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      address: "",
      username: "",
      password: "",
      confirmPassword: ""
    });
  };

  const updateFormData = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleInputFocus = (field) => {
    setFocusedInput(field);
    if (!inputScales[field]) {
      inputScales[field] = new Animated.Value(1);
    }
    Animated.spring(inputScales[field], {
      toValue: 1.02,
      tension: 100,
      friction: 5,
      useNativeDriver: true,
    }).start();
  };

  const handleInputBlur = (field) => {
    setFocusedInput(null);
    if (inputScales[field]) {
      Animated.spring(inputScales[field], {
        toValue: 1,
        tension: 100,
        friction: 5,
        useNativeDriver: true,
      }).start();
    }
  };

  const animateButton = () => {
    Animated.sequence([
      Animated.timing(buttonScale, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.spring(buttonScale, {
        toValue: 1,
        tension: 100,
        friction: 3,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePhone = (phone) => {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
  };

  const handleSubmit = async () => {
    animateButton();
    
    try {
      if (isLogin) {
        if (!formData.email || !formData.password) {
          Alert.alert("Error", "Please fill all required fields");
          return;
        }

        if (!validateEmail(formData.email)) {
          Alert.alert("Error", "Please enter a valid email address");
          return;
        }
      } else {
        const requiredFields = ['firstName', 'lastName', 'email', 'username', 'password', 'confirmPassword'];
        const missingFields = requiredFields.filter(field => !formData[field]);

        if (missingFields.length > 0) {
          Alert.alert("Error", "Please fill all required fields");
          return;
        }

        if (!validateEmail(formData.email)) {
          Alert.alert("Error", "Please enter a valid email address");
          return;
        }

        if (formData.phone && !validatePhone(formData.phone)) {
          Alert.alert("Error", "Please enter a valid phone number");
          return;
        }

        if (formData.password.length < 6) {
          Alert.alert("Error", "Password must be at least 6 characters");
          return;
        }

        if (formData.password !== formData.confirmPassword) {
          Alert.alert("Error", "Passwords do not match");
          return;
        }
      }

      setLoading(true);

      if (isLogin) {
        const res = await api.post("/auth/login", {
          usernameOrEmail: formData.email,
          password: formData.password,
        });
        const token = res.data.token;
        await AsyncStorage.setItem("token", token);
        navigation.replace("MainApp");
      } else {
        const signupRes = await api.post("/auth/signup", {
          username: formData.username,
          email: formData.email,
          password: formData.password,
          firstName: formData.firstName,
          lastName: formData.lastName,
          phone: formData.phone,
          address: formData.address
        });

        const loginRes = await api.post("/auth/login", {
          usernameOrEmail: formData.email,
          password: formData.password,
        });
        const token = loginRes.data.token;
        await AsyncStorage.setItem("token", token);
        navigation.replace("MainApp");
      }
    } catch (err) {
      console.error(err.response?.data || err.message);
      Alert.alert(
        "Error",
        err.response?.data?.error || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const logoRotation = logoRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const renderInput = (field, icon, placeholder, options = {}) => {
    const scale = inputScales[field] || new Animated.Value(1);
    const isFocused = focusedInput === field;

    return (
      <Animated.View 
        style={[
          styles.inputContainer,
          options.half && styles.halfInput,
          { transform: [{ scale }] }
        ]}
      >
        <Text style={styles.label}>
          {placeholder} {options.required && <Text style={styles.required}>*</Text>}
        </Text>
        <Animated.View 
          style={[
            styles.inputWrapper,
            isFocused && styles.inputWrapperFocused
          ]}
        >
          <Ionicons name={icon} size={20} color={isFocused ? "#10b981" : "#64748b"} style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder={placeholder}
            placeholderTextColor="#64748b"
            value={formData[field]}
            onChangeText={(text) => updateFormData(field, text)}
            onFocus={() => handleInputFocus(field)}
            onBlur={() => handleInputBlur(field)}
            {...options}
          />
          {options.secureTextEntry !== undefined && (
            <TouchableOpacity
              style={styles.eyeButton}
              onPress={options.onTogglePassword}
            >
              <Ionicons
                name={options.showPassword ? "eye-off-outline" : "eye-outline"}
                size={20}
                color={isFocused ? "#10b981" : "#64748b"}
              />
            </TouchableOpacity>
          )}
        </Animated.View>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Animated background gradient */}
      <View style={styles.backgroundGradient}>
        <View style={[styles.gradientCircle, styles.circle1]} />
        <View style={[styles.gradientCircle, styles.circle2]} />
        <View style={[styles.gradientCircle, styles.circle3]} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View
            style={[
              styles.content,
              { 
                opacity: fadeAnim, 
                transform: [{ translateY: slideAnim }] 
              },
            ]}
          >
            {/* Header with animated logo */}
            <View style={styles.header}>
              <Animated.View
                style={[
                  styles.logoContainer,
                  {
                    transform: [
                      { scale: logoScale },
                      { rotate: logoRotation }
                    ],
                  },
                ]}
              >
                <View style={styles.logoGlow} />
                <Image
                  source={require('../context/AutoCrib Logo.png')}
                  style={styles.logo}
                  resizeMode="contain"
                />
              </Animated.View>
              <Animated.Text style={[styles.title, { opacity: fadeAnim }]}>
                {isLogin ? "Welcome Back" : "Create Account"}
              </Animated.Text>
              <Animated.Text style={[styles.subtitle, { opacity: fadeAnim }]}>
                {isLogin ? "Sign in to continue your journey" : "Join us to get started"}
              </Animated.Text>
            </View>

            {/* Form with staggered animations */}
            <Animated.View 
              style={[
                styles.form,
                { 
                  opacity: fadeAnim,
                  transform: [{ translateY: formSlide }]
                }
              ]}
            >
              {!isLogin && (
                <>
                  <View style={styles.row}>
                    {renderInput('firstName', 'person-outline', 'First Name', { 
                      half: true, 
                      required: true, 
                      autoCapitalize: 'words' 
                    })}
                    {renderInput('lastName', 'person-outline', 'Last Name', { 
                      half: true, 
                      required: true, 
                      autoCapitalize: 'words' 
                    })}
                  </View>

                  {renderInput('username', 'at-outline', 'Username', { 
                    required: true, 
                    autoCapitalize: 'none',
                    autoCorrect: false
                  })}
                </>
              )}

              {renderInput('email', 'mail-outline', 'Email Address', { 
                required: true,
                keyboardType: 'email-address',
                autoCapitalize: 'none',
                autoCorrect: false
              })}

              {!isLogin && (
                <>
                  {renderInput('phone', 'call-outline', 'Phone Number', { 
                    keyboardType: 'phone-pad'
                  })}
                  {renderInput('address', 'location-outline', 'Address', { 
                    multiline: true
                  })}
                </>
              )}

              {renderInput('password', 'lock-closed-outline', 'Password', { 
                required: true,
                secureTextEntry: !showPassword,
                showPassword: showPassword,
                autoCapitalize: 'none',
                onTogglePassword: () => setShowPassword(!showPassword)
              })}

              {!isLogin && renderInput('confirmPassword', 'lock-closed-outline', 'Confirm Password', { 
                required: true,
                secureTextEntry: !showConfirmPassword,
                showPassword: showConfirmPassword,
                autoCapitalize: 'none',
                onTogglePassword: () => setShowConfirmPassword(!showConfirmPassword)
              })}

              {isLogin && (
                <TouchableOpacity style={styles.forgotPassword}>
                  <Text style={styles.forgotText}>Forgot Password?</Text>
                </TouchableOpacity>
              )}

              <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
                <TouchableOpacity
                  style={[styles.submitButton, loading && styles.submitButtonDisabled]}
                  onPress={handleSubmit}
                  disabled={loading}
                  activeOpacity={0.8}
                >
                  <View style={styles.buttonContent}>
                    {loading && (
                      <Animated.View style={styles.loadingSpinner}>
                        <Ionicons name="sync-outline" size={20} color="#fff" />
                      </Animated.View>
                    )}
                    <Text style={styles.submitButtonText}>
                      {loading ? "Please wait..." : isLogin ? "Sign In" : "Create Account"}
                    </Text>
                    {!loading && (
                      <Ionicons name="arrow-forward" size={20} color="#fff" style={styles.buttonIcon} />
                    )}
                  </View>
                </TouchableOpacity>
              </Animated.View>
            </Animated.View>

            {/* Footer */}
            <Animated.View style={[styles.footer, { opacity: fadeAnim }]}>
              <Text style={styles.footerText}>
                {isLogin ? "Don't have an account?" : "Already have an account?"}
              </Text>
              <TouchableOpacity onPress={toggleMode} activeOpacity={0.7}>
                <Text style={styles.footerLink}>
                  {isLogin ? "Sign Up" : "Sign In"}
                </Text>
              </TouchableOpacity>
            </Animated.View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0f172a",
  },
  backgroundGradient: {
    position: 'absolute',
    width: width,
    height: height,
  },
  gradientCircle: {
    position: 'absolute',
    borderRadius: 1000,
    opacity: 0.1,
  },
  circle1: {
    width: 400,
    height: 400,
    backgroundColor: '#10b981',
    top: -100,
    left: -100,
  },
  circle2: {
    width: 300,
    height: 300,
    backgroundColor: '#3b82f6',
    bottom: -50,
    right: -50,
  },
  circle3: {
    width: 200,
    height: 200,
    backgroundColor: '#8b5cf6',
    top: '40%',
    right: -50,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingVertical: 40,
  },
  content: {
    padding: 24,
  },
  header: {
    alignItems: "center",
    marginBottom: 40,
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
    shadowColor: "#10b981",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 12,
    borderWidth: 3,
    borderColor: "rgba(16, 185, 129, 0.3)",
  },
  logoGlow: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#10b981',
    opacity: 0.2,
  },
  logo: {
    width: "75%",
    height: "75%",
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#ffffff",
    marginBottom: 8,
    textAlign: "center",
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 15,
    color: "rgba(255, 255, 255, 0.6)",
    textAlign: "center",
    lineHeight: 22,
  },
  form: {
    width: "100%",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  inputContainer: {
    marginBottom: 20,
  },
  halfInput: {
    width: "48%",
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#e2e8f0",
    marginBottom: 10,
    letterSpacing: 0.3,
  },
  required: {
    color: "#ef4444",
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.1)",
    paddingHorizontal: 16,
    transition: 'all 0.3s ease',
  },
  inputWrapperFocused: {
    backgroundColor: "rgba(16, 185, 129, 0.08)",
    borderColor: "#10b981",
    shadowColor: "#10b981",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    paddingVertical: 16,
    fontSize: 16,
    color: "#ffffff",
    letterSpacing: 0.3,
  },
  eyeButton: {
    padding: 8,
    marginLeft: 4,
  },
  forgotPassword: {
    alignSelf: "flex-end",
    marginBottom: 24,
    marginTop: -8,
  },
  forgotText: {
    color: "#10b981",
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: 0.3,
  },
  submitButton: {
    backgroundColor: "#10b981",
    borderRadius: 16,
    padding: 18,
    alignItems: "center",
    marginBottom: 24,
    shadowColor: "#10b981",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 8,
  },
  submitButtonDisabled: {
    backgroundColor: "rgba(16, 185, 129, 0.5)",
    shadowOpacity: 0.2,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "bold",
    letterSpacing: 0.5,
  },
  buttonIcon: {
    marginLeft: 8,
  },
  loadingSpinner: {
    marginRight: 8,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.1)",
  },
  footerText: {
    fontSize: 15,
    color: "rgba(255, 255, 255, 0.6)",
    letterSpacing: 0.3,
  },
  footerLink: {
    fontSize: 15,
    color: "#10b981",
    fontWeight: "bold",
    marginLeft: 6,
    letterSpacing: 0.3,
  },
});