// =============================================================================
// // app/index.tsx  -Page de connexion sécurisé
// =============================================================================
import React, { useState, useRef, useEffect } from "react"
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from 'expo-router';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
  Dimensions,
  BackHandler,
} from "react-native"
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  interpolate,
} from "react-native-reanimated"
import { Ionicons } from "@expo/vector-icons"
import { StatusBar } from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage'; //npm install @react-native-async-storage/async-storage


const API_BASE_URL = 'http://192.168.43.147:3000'; // ou votre IP locale


interface FormData {
  email: string
  password: string
}

interface FormErrors {
  email?: string
  password?: string
}

export default function Index() {
  const router = useRouter();
  const [formData, setFormData] = useState<FormData>({ email: "", password: "" })
  const [errors, setErrors] = useState<FormErrors>({})
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [showPassword, setShowPassword] = useState<boolean>(false)
  const [rememberMe, setRememberMe] = useState<boolean>(false)

  const passwordRef = useRef<TextInput>(null)
  const buttonScale = useSharedValue(1)
  const formOpacity = useSharedValue(0)

  // Vérification de la session au démarrage
  useEffect(() => {
    checkExistingSession();
    formOpacity.value = withTiming(1, { duration: 800 })
  }, [])

  // Gestion du bouton retour physique
  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        // Sur la page de login, quitter l'app plutôt que de naviguer
        BackHandler.exitApp();
        return true;
      };

      const backHandler = BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () => backHandler.remove();
    }, [])
  );

  const checkExistingSession = async () => {
    try {
      const [userLoggedIn, sessionToken, sessionExpiry] = await Promise.all([
        AsyncStorage.getItem('userLoggedIn'),
        AsyncStorage.getItem('sessionToken'),
        AsyncStorage.getItem('sessionExpiry')
      ]);

      if (userLoggedIn === 'true' && sessionToken && sessionExpiry) {
        const now = Date.now();
        const expiryTime = parseInt(sessionExpiry);
        
        if (now < expiryTime) {
          // Session valide, rediriger vers Home
          router.replace('/Page/Home');
        } else {
          // Session expirée, nettoyer
          await clearSession();
        }
      }
    } catch (error) {
      console.error('Erreur lors de la vérification de session:', error);
      await clearSession();
    }
  };

  const clearSession = async () => {
    try {
      await AsyncStorage.multiRemove([
        'userLoggedIn',
        'sessionToken',
        'sessionExpiry',
        'userData'
      ]);
    } catch (error) {
      console.error('Erreur lors du nettoyage de session:', error);
    }
  };

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {}

    if (!formData.email.trim()) {
      newErrors.email = "Email is required"
    } else if (!validateEmail(formData.email)) {
      newErrors.email = "Please enter a valid email"
    }

    if (!formData.password.trim()) {
      newErrors.password = "Password is required"
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleLogin = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    buttonScale.value = withSpring(0.95);

    try {
      const response = await fetch(`${API_BASE_URL}/api/login`, {
        method: 'POST',
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        Alert.alert("Erreur", data.message || "Échec de la connexion.");
        return;
      }

      // Créer une session sécurisée
      const sessionToken = data.token || `token_${Date.now()}_${Math.random()}`;
      const sessionExpiry = Date.now() + (24 * 60 * 60 * 1000); // 24 heures

      await AsyncStorage.multiSet([
        ['userLoggedIn', 'true'],
        ['sessionToken', sessionToken],
        ['sessionExpiry', sessionExpiry.toString()],
        ['userData', JSON.stringify(data.user || { email: formData.email })]
      ]);

      router.replace('/Page/Home');

    } catch (error) {
      console.error(error);
      Alert.alert("Erreur", "Impossible de se connecter au serveur.");
    } finally {
      setIsLoading(false);
      buttonScale.value = withSpring(1);
    }
  };

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const formAnimatedStyle = useAnimatedStyle(() => ({
    opacity: formOpacity.value,
    transform: [{ translateY: interpolate(formOpacity.value, [0, 1], [50, 0]) }],
  }))

  const buttonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
  }))

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View style={[styles.formContainer, formAnimatedStyle]}> 
            <View style={styles.header}>
              <Image
                source={require('./Image/tsena.png')}
                style={styles.HeaderImg}
                alt='logo'
              />
              <Text style={styles.title}>Connectez-vous pour continuer</Text>
            </View>

            <View>
              {/* Email Input */}
              <View style={styles.inputContainer}>
                <View style={[styles.inputWrapper, errors.email && styles.inputError]}>
                  <Ionicons name="mail-outline" size={20} color="#666" style={styles.inputIcon} />
                  <TextInput
                    placeholder="Email"
                    style={styles.input}
                    value={formData.email}
                    onChangeText={(text) => handleInputChange("email", text)}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    returnKeyType="next"
                    onSubmitEditing={() => passwordRef.current?.focus()}
                  />
                </View>
                {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
              </View>

              {/* Password Input */}
              <View style={styles.inputContainer}>
                <View style={[styles.inputWrapper, errors.password && styles.inputError]}>
                  <Ionicons name="lock-closed-outline" size={20} color="#666" style={styles.inputIcon} />
                  <TextInput
                    ref={passwordRef}
                    placeholder="Password"
                    style={styles.input}
                    value={formData.password}
                    onChangeText={(text) => handleInputChange("password", text)}
                    secureTextEntry={!showPassword}
                    returnKeyType="done"
                    onSubmitEditing={handleLogin}
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                    <Ionicons name={showPassword ? "eye-outline" : "eye-off-outline"} size={20} color="#666" />
                  </TouchableOpacity>
                </View>
                {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
              </View>

              <Animated.View style={buttonAnimatedStyle}>
                <TouchableOpacity
                  style={[styles.button, isLoading && styles.buttonDisabled]}
                  onPress={handleLogin}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <View style={styles.loadingContainer}>
                      <Ionicons name="refresh" size={20} color="#fff" style={styles.loadingIcon} />
                      <Text style={styles.buttonText}>Connexion...</Text>
                    </View>
                  ) : (
                    <Text style={styles.buttonText}>Se connecter</Text>
                  )}
                </TouchableOpacity>
              </Animated.View>

              <View style={styles.optionsContainer}>
                <TouchableOpacity onPress={() => router.push('/')}>
                  <Text style={styles.forgotText}>Mot de passe oublié ?</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                onPress={() => router.push('/Inscrire/Inscrire')}
                style={styles.signupContainer}
              >
                <Text style={styles.signupText}>
                  Vous n'avez pas de compte ?
                  <Text style={styles.signupLink}> S'inscrire</Text>
                </Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// Styles restent identiques...
const styles = StyleSheet.create({
  container: {
    padding: 24,
    flex: 1,
  },
  formContainer: {
    shadowColor: "#000",   
  },
  header: {
    marginVertical: 18,
  },
  HeaderImg: {
    marginTop: 10,
    width: 80,
    height: 80,
    alignSelf: 'center',
    marginBottom: 50,
  },
  title: {
    fontSize: 27,
    fontWeight: '700',
    color: '#1e1e1e',
    marginBottom: 6,
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e1e5e9",
    borderRadius: 12,
    backgroundColor: "#fff",
    paddingHorizontal: 15,
    height: 50,
  },
  inputError: {
    borderColor: "#ff4757",
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: "#1a1a1a",
  },
  eyeIcon: {
    padding: 5,
  },
  errorText: {
    color: "#ff4757",
    fontSize: 12,
    marginTop: 5,
    marginLeft: 5,
  },
  button: {
    backgroundColor: "#0a3cb1",
    borderRadius: 12,
    height: 50,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  loadingIcon: {
    marginRight: 8,
  },
  signupContainer: {
    alignItems: "center",
    marginBottom: 33,
  },
  signupText: {
    color: "#666",
    fontSize: 14,
  },
  signupLink: {
    color: "#0a3cb1",
    fontWeight: "bold",
  },
  optionsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25,
  },
  forgotText: {
    color: "#0a3cb1",
    alignItems: "center",
    marginLeft: 8,
    fontSize: 14,
    fontWeight: "500",
  },
});
