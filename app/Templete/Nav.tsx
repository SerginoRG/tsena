
// =============================================================================
// app/Templete/Nav.tsx - Menu de navigation sécurisé
// =============================================================================

import React, { useEffect, useState, useCallback } from "react";
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  StatusBar,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Image,
  Alert,
  BackHandler,
} from 'react-native';
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'http://192.168.43.147:3000'; // ou votre IP locale

const SECTIONS = [
  {
    header: "Administration",
    color: "#cce5ff",
    items: [
      { label: "Accueil", icon: "home", route: "/Page/Home" },
      { label: "Admin", icon: "person" },
    ],
  },
  {
    header: "Gestion de Vente",
    color: "#d4edda",
    items: [
      { label: "Client", icon: "people" },
      { label: "Vente", icon: "cart" },
      { label: "Détail Vente", icon: "document-text" },
    ],
  },
  {
    header: "Gestion de Stock",
    color: "#fff3cd",
    items: [
      { label: "Produit", icon: "cube" },
      { label: "Catégorie", icon: "albums" },
      { label: "Fournisseur", icon: "storefront" },
      { label: "Approvisionnement", icon: "download" },
      { label: "Détail Approvisionnement", icon: "document-attach" },
    ],
  },
  {
    header: "Paramètres",
    color: "#f8d7da",
    items: [
      { label: "Paramètres", icon: "settings" },
      { label: "Déconnexion", icon: "log-out-outline" },
    ],
  },
];

export default function Menu() {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  // Gestion du bouton retour physique : retour direct vers Home sans message
   useFocusEffect(
   useCallback(() => {
     const onBackPress = () => {
       router.replace("/Page/Home");
       return true;
     };
 
     const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
 
     return () => {
       subscription.remove(); //  version correcte
     };
   }, [])
 );
 

  const handleLogout = async () => {
    Alert.alert(
      'Déconnexion',
      'Voulez-vous vraiment vous déconnecter ?',
      [
        { text: 'Non', style: 'cancel' },
        {
          text: 'Oui',
          onPress: async () => {
            setLoggingOut(true);
            try {
              // Nettoyage complet de la session
              await AsyncStorage.multiRemove([
                'userLoggedIn',
                'sessionToken',
                'sessionExpiry',
                'userData'
              ]);
              
              // Redirection sécurisée vers la page de login
              router.replace('/');
            } catch (error) {
              console.error('Erreur lors de la déconnexion:', error);
              Alert.alert('Erreur', 'Une erreur est survenue lors de la déconnexion.');
            } finally {
              setLoggingOut(false);
            }
          },
        },
      ],
      { cancelable: true }
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" translucent />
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
            <View style={styles.profile}>
              <TouchableOpacity>
                <View>
                  <Image
                    source={require('../Image/logo.jpg')}
                    style={styles.profileAvater}
                    alt='logo'
                  />
                </View>
                <View style={styles.profileAction}>
                  <Ionicons name="pencil" size={15} color="#fff" />
                </View>
              </TouchableOpacity>

              <Text style={styles.profileName}>Zaynat Pareem</Text>
              <Text style={styles.profileRole}>Vendeuse</Text>
            </View>

            {SECTIONS.map(({ header, items, color }, index) => (
              <View style={styles.section} key={index}>
                <Text style={styles.sectionHeader}>{header}</Text>
                {items.map((item, idx) => (
                  <TouchableOpacity
                    key={idx}
                    style={[
                      styles.menuItem,
                      loggingOut && item.label === 'Déconnexion' && styles.menuItemDisabled
                    ]}
                    onPress={() => {
                      if (item.label === "Déconnexion" && !loggingOut) {
                        handleLogout();
                      } else if (item.route) {
                        router.push(item.route);
                      }
                    }}
                    disabled={loggingOut && item.label === 'Déconnexion'}
                  >
                    <View style={[styles.menuIcon, { backgroundColor: color }]}>
                      <Ionicons name={item.icon} size={20} color="#000" />
                    </View>
                    <Text style={styles.menuLabel}>
                      {item.label === 'Déconnexion' && loggingOut ? 'Déconnexion...' : item.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            ))}
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  gradient: {
    flex: 1,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 20,
  },
  profile: {
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center'
  },
  profileName: {
    marginTop: 5,
    fontSize: 19,
    color: '#414d63',
    textAlign: 'center',
  },
  profileRole: {
    marginTop: 5,
    fontSize: 16,
    color: '#989898',
    textAlign: 'center',
  },
  profileAvater: {
    width: 80,
    height: 80,
    borderRadius: 9999,
  },
  profileAvatarWrapper:{
    position:"relative",
  },
  profileAction:{
    width: 28,
    height: 28,
    borderRadius: 9999,
    backgroundColor: '#087bff',
    position: 'absolute',
    right: -4,
    bottom: -2,
    alignItems: 'center',
    justifyContent: 'center',
  },
 section: {
  paddingHorizontal: 1,
},

  sectionHeader:{
  paddingVertical: 10,
  fontSize:12,
  fontWeight : '600',
  color: '#9e9e9e',
  textTransform: 'uppercase',
  letterSpacing: 1.1,
  },
menuItem: {
  flexDirection: 'row',
  alignItems: 'center',
  paddingVertical: 10,
  paddingHorizontal: 10,
  marginBottom: 8,
  backgroundColor: '#ffffff',
  borderRadius: 12,
  shadowColor: '#000',
},
menuIcon: {
  marginRight: 12,
  backgroundColor: '#e0f0ff',
  borderRadius: 25,
  padding: 7,
},
menuLabel: {
  fontSize: 16,
  color: '#212529',
},


});


