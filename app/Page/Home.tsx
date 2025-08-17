// =============================================================================
// app/Page/Home.tsx - Page d'accueil sécurisée
// =============================================================================

import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  BackHandler,
  Alert
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from "expo-linear-gradient";
import { PieChart } from "react-native-chart-kit"; // npm install react-native-chart-kit react-native-svg
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Home() {
  const router = useRouter();
  const [isSessionValid, setIsSessionValid] = useState(false);

  // Gestion du bouton retour physique : retour direct vers Home sans message
  useFocusEffect(
  useCallback(() => {
    const onBackPress = () => {
      router.replace("/Page/Home");
      return true;
    };

    const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);

    return () => {
      subscription.remove(); // version correcte
    };
  }, [])
);


  // Vérification de session au focus
  useFocusEffect(
    useCallback(() => {
      checkSessionValidity();
    }, [])
  );

  // Vérification périodique toutes les 5 minutes
  useEffect(() => {
    const intervalId = setInterval(checkSessionValidity, 5 * 60 * 1000);
    return () => clearInterval(intervalId);
  }, []);

  const checkSessionValidity = async () => {
    try {
      const [userLoggedIn, sessionToken, sessionExpiry] = await Promise.all([
        AsyncStorage.getItem("userLoggedIn"),
        AsyncStorage.getItem("sessionToken"),
        AsyncStorage.getItem("sessionExpiry")
      ]);

      if (userLoggedIn !== "true" || !sessionToken || !sessionExpiry) {
        await clearSessionAndRedirect();
        return;
      }

      const now = Date.now();
      const expiryTime = parseInt(sessionExpiry);

      if (now >= expiryTime) {
        Alert.alert(
          'Session expirée',
          'Votre session a expiré. Veuillez vous reconnecter.',
          [{ text: 'OK', onPress: () => clearSessionAndRedirect() }]
        );
        return;
      }

      setIsSessionValid(true);
    } catch (error) {
      console.error('Erreur lors de la vérification de session:', error);
      await clearSessionAndRedirect();
    }
  };

  const clearSessionAndRedirect = async () => {
    try {
      await AsyncStorage.multiRemove([
        'userLoggedIn',
        'sessionToken',
        'sessionExpiry',
        'userData'
      ]);
      router.replace("/");
    } catch (error) {
      console.error('Erreur lors du nettoyage de session:', error);
      router.replace("/");
    }
  };

  if (!isSessionValid) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text>Vérification de la session...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" translucent />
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
          <View style={styles.header}>
            <Text style={styles.titleHeader}>My Tsena</Text>
            <TouchableOpacity
              onPress={() => router.push('/Templete/Nav')}
              activeOpacity={0.7}
              style={styles.menuButton}
            >
              <Ionicons name="menu" size={28} color="#000" />
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={styles.scrollContainer}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.dashboard}>
              <View style={styles.card}>
                <Ionicons name="cube" size={28} color="#4A90E2" />
                <Text style={styles.cardTitle}>Produits</Text>
                <Text style={styles.cardValue}>125</Text>
              </View>

              <View style={styles.card}>
                <MaterialIcons name="warning" size={28} color="#F39C12" />
                <Text style={styles.cardTitle}>Stock faible</Text>
                <Text style={styles.cardValue}>20 articles</Text>
              </View>
            </View>

            <View style={styles.chartContainer}>
              <Text style={styles.chartTitle}>Répartition des Stocks</Text>
              <PieChart
                data={[
                  {
                    name: 'Produits',
                    population: 125,
                    color: '#4A90E2',
                    legendFontColor: '#444',
                    legendFontSize: 14,
                  },
                  {
                    name: 'Stock faible',
                    population: 20,
                    color: '#F39C12',
                    legendFontColor: '#444',
                    legendFontSize: 14,
                  },
                ]}
                width={320}
                height={180}
                chartConfig={{
                  backgroundColor: '#f8f9fa',
                  backgroundGradientFrom: '#f8f9fa',
                  backgroundGradientTo: '#f8f9fa',
                  color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                }}
                accessor="population"
                backgroundColor="transparent"
                paddingLeft="15"
                absolute
              />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    </SafeAreaView>
  );
}

// Styles

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f8f9fa' 
  },
  
  loadingContainer: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  
  gradient: { 
    flex: 1 
  },
  
  keyboardAvoidingView: { 
    flex: 1 
  },
  
  scrollContainer: { 
    flexGrow: 1, 
    padding: 20 
  },

  // ========== HEADER AMÉLIORÉ ==========
  header: {
    marginTop: Platform.OS === 'ios' ? 50 : 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 8,
    borderRadius: 0,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },

  titleHeader: {
    fontSize: 28,
    fontWeight: '900',
    color: '#1877F2',
    letterSpacing: 0.5,
    textShadowColor: 'rgba(24, 119, 242, 0.15)',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 6,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif-medium',
  },

  // ========== ICÔNE MENU AMÉLIORÉE ==========
  menuButton: {
    padding: 12,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#1877F2',
    shadowColor: '#1877F2',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
    transform: [{ scale: 1 }],
  },

  // ========== DASHBOARD AMÉLIORÉ ==========
  dashboard: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: 20,
    gap: 15, // Si supporté par votre version RN
  },

  card: {
    backgroundColor: "#ffffff",
    width: "47%",
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.05)',
    transform: [{ scale: 1 }],
  },

  cardTitle: { 
    fontSize: 16, 
    marginTop: 12, 
    color: "#666",
    fontWeight: '600',
    textAlign: 'center',
  },

  cardValue: { 
    fontSize: 22, 
    fontWeight: "900", 
    color: "#1e1e1e", 
    marginTop: 8,
    textAlign: 'center',
  },

  // ========== CHART CONTAINER AMÉLIORÉ ==========
  chartContainer: {
    marginTop: 30,
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 25,
    borderRadius: 25,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 10,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.05)',
    marginHorizontal: 5,
  },

  chartTitle: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 20,
    color: '#1e1e1e',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
});