// app/Inscrire/Inscrire.tsx

import React, { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView, 
  Text,
  View,
  Alert,
  TextInput,
  TouchableOpacity,
  Image,
  Dimensions
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  interpolate,
} from "react-native-reanimated"
import { LinearGradient } from "expo-linear-gradient"; //npx expo install expo-linear-gradient
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker'; //npx expo install expo-image-picker
import * as FileSystem from 'expo-file-system'


const API_BASE_URL = 'http://192.168.43.147:3000'; // ou votre IP locale

interface FormData {
  email: string
  password: string
}

interface FormErrors {
  name?: string
  email?: string
  password?: string
  passwordConfirm?: string
}



export default function Inscrire() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [image_user, setImage] = useState<string | null>(null);

  const formOpacity = useSharedValue(0);
  const buttonOpacity = useSharedValue(0);
  
  React.useEffect(() => {
    formOpacity.value = withTiming(1, { duration: 800 });
    buttonOpacity.value = withTiming(1, { duration: 1200 });
  }, []);

  const pickImage = async () => {
  const result = await ImagePicker.launchImageLibraryAsync({
  mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.5,
    base64: true,
  });

  if (!result.canceled && result.assets && result.assets.length > 0) {
  setImage(result.assets[0].uri);
  }

};


  const formAnimatedStyle = useAnimatedStyle(() => ({
    opacity: formOpacity.value,
    transform: [{ translateY: interpolate(formOpacity.value, [0, 1], [50, 0]) }],
  }));

  const buttonAnimatedStyle = useAnimatedStyle(() => ({
    opacity: buttonOpacity.value,
    transform: [{ translateY: interpolate(buttonOpacity.value, [0, 1], [50, 0]) }],
  }));

  const validateFields = () => {
    const newErrors: FormErrors = {};

    if (!name.trim()) newErrors.name = "Le nom est requis.";
    if (!email.trim()) {
      newErrors.email = "Email est requis.";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "Format d'email invalide.";
    }

    if (!password) newErrors.password = "Le mot de passe est requis.";
    if (!passwordConfirm) {
      newErrors.passwordConfirm = "La confirmation est requise.";
    } else if (password !== passwordConfirm) {
      newErrors.passwordConfirm = "Les mots de passe ne correspondent pas.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

const handleLogin = async () => {
  if (!validateFields()) return;

  setIsLoading(true);

  try {
    const base64Image = image_user
      ? await FileSystem.readAsStringAsync(image_user, { encoding: FileSystem.EncodingType.Base64 })
      : null;
      
    const response = await fetch(`${API_BASE_URL}/api/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        email,
        password,
        image_user: base64Image ? `data:image/jpeg;base64,${base64Image}` : null,  // ← Changé "image" en "image_user"
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      Alert.alert("Erreur", data.message || "Une erreur s'est produite.");
    } else {
      Alert.alert("Succès", "Inscription réussie !");
      router.push('/');
    }
  } catch (error) {
    console.error(error);
    Alert.alert("Erreur", "Impossible de se connecter au serveur.");
  } finally {
    setIsLoading(false);
  }
};



  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />
      <LinearGradient
        colors={["#f8f9fa", "#f8f9fa", "#f8f9fa", "#f8f9fa"]}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <KeyboardAvoidingView
          style={styles.keyboardAvoidingView}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContainer}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Bouton de retour */}
            <TouchableOpacity 
              onPress={() => router.push('/')}
              style={styles.backButton}
            >
              <Ionicons name="arrow-back" size={24} color="#4a90e2" />
            </TouchableOpacity>

            <Animated.View style={[styles.formContainer, formAnimatedStyle]}>
              {/* Header */}
              <View style={styles.header}>
                <Image
                  source={require('../Image/tsena.png')}
                  style={styles.HeaderImg}
                  alt='logo'
                />
                <Text style={styles.title}>Créez votre compte</Text>
              </View>
              {/* Name Input */}
              <View style={styles.inputContainer}>
                <View style={styles.inputWrapper}>
                  <Ionicons name="person-outline" size={20} color="#666" style={styles.inputIcon} />
                  <TextInput
                    placeholder="Nom"
                    style={styles.input}
                    value={name}
                    onChangeText={setName}
                    autoCapitalize="words"
                  />
                </View>
                {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
              </View>

              {/* Email Input */}
              <View style={styles.inputContainer}>
                <View style={styles.inputWrapper}>
                  <Ionicons name="mail-outline" size={20} color="#666" style={styles.inputIcon} />
                  <TextInput
                    placeholder="Email"
                    style={styles.input}
                    keyboardType="email-address"
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    autoCorrect={false}
                    returnKeyType="next"
                  />
                </View>
                {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
              </View>

              {/* Password Input */}
              <View style={styles.inputContainer}>
                <View style={styles.inputWrapper}>
                  <Ionicons name="lock-closed-outline" size={20} color="#666" style={styles.inputIcon} />
                  <TextInput
                    placeholder="Mot de passe"
                    style={styles.input}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                  />
                  <TouchableOpacity style={styles.eyeIcon}>
                    <Ionicons name="eye-off-outline" size={20} color="#666" />
                  </TouchableOpacity>
                </View>
                {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
              </View>

              {/* Password Confirm Input */}
              <View style={styles.inputContainer}>
                <View style={styles.inputWrapper}>
                  <Ionicons name="lock-closed-outline" size={20} color="#666" style={styles.inputIcon} />
                  <TextInput
                    placeholder="Confirmer le mot de passe"
                    style={styles.input}
                    value={passwordConfirm}
                    onChangeText={setPasswordConfirm}
                    secureTextEntry
                  />
                  <TouchableOpacity style={styles.eyeIcon}>
                    <Ionicons name="eye-off-outline" size={20} color="#666" />
                  </TouchableOpacity>
                </View>
                {errors.passwordConfirm && <Text style={styles.errorText}>{errors.passwordConfirm}</Text>}
              </View>


              <TouchableOpacity onPress={pickImage} style={{ alignItems: 'center', marginBottom: 20 }}>
                {image_user ? (
                  <Image source={{ uri: image_user }} style={{ width: 100, height: 100, borderRadius: 50 }} />
                ) : (
                  <Ionicons name="camera" size={40} color="#aaa" />
                )}
                <Text>Choisir une image</Text>
              </TouchableOpacity>


              {/* Submit Button */}
              <Animated.View style={buttonAnimatedStyle}>
                <TouchableOpacity
                  style={[styles.button, isLoading && styles.buttonDisabled]}
                  onPress={handleLogin}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <View style={styles.loadingContainer}>
                      <Ionicons
                        name="refresh-circle-outline"
                        size={20}
                        color="#fff"
                        style={[styles.loadingIcon, { transform: [{ rotate: '360deg' }] }]}
                      />
                      <Text style={styles.buttonText}>Traitement...</Text>
                    </View>
                  ) : (
                    <Text style={styles.buttonText}>S'inscrire</Text>
                  )}
                </TouchableOpacity>
              </Animated.View>
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 20,
  },
  formContainer: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
  },
  header: {
    alignItems: "center",
    marginBottom: 30,
  },
  HeaderImg: {
    width: 80,
    height: 80,
    alignSelf: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 27,
    fontWeight: '700',
    color: '#1e1e1e',
    textAlign: 'center',
  },
  backButton: {
    position: "absolute",
    top: 0,
    left: 0,
    zIndex: 10,
    padding: 10,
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
    marginTop: 20,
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
});