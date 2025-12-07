import React, { useEffect, useState, useRef } from 'react';
import { View, Image, StyleSheet, Dimensions } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { Audio } from 'expo-av';
import { LinearGradient } from 'expo-linear-gradient';

import HomeScreen from './src/HomeScreen';
import DetailScreen from './src/DetailScreen';
import RadarScreen from './src/RadarScreen';
import FavoriteScreen from './src/FavoriteScreen';

const Stack = createStackNavigator();
const { width, height } = Dimensions.get('window');

// --- KONFIGURASI PENAMPAKAN ---
const MIN_WAKTU = 10000; 
const MAX_WAKTU = 30000; 
const DURASI_MUNCUL = 3000; // Kita lama-in dikit (3 detik) biar kerasa spooky

const GHOST_IMAGES = [
  require('./assets/jumpscare/0ce310d7e1034940a0de5e8209c8fc48.jpg'),
  require('./assets/jumpscare/57352326-256-k325042.jpg'),
  require('./assets/jumpscare/fb7d38be6882f9347946b9b63e37e971.jpg'),
  //require('./assets/jumpscare/images (1).jpeg'),
  //require('./assets/jumpscare/images (2).jpeg'),
  require('./assets/jumpscare/images.jpeg'),
  require('./assets/jumpscare/nun.jpg'),
  require('./assets/jumpscare/seram1.jpeg'),
  require('./assets/jumpscare/unnamed.png'),
];

export default function App() {
  const [showJumpScare, setShowJumpScare] = useState(false);
  const [activeImage, setActiveImage] = useState(null);
  const [sound, setSound] = useState(null);
  const timeoutRef = useRef(null);

  useEffect(() => {
    // Commented out music functionality to prevent errors
    // let bgSound = new Audio.Sound();

    // const playBgMusic = async () => {
    //   try {
    //     await bgSound.loadAsync(require('./assets/music/bgm_horor.mp3'));
    //     await bgSound.setIsLoopingAsync(true);
    //     await bgSound.setVolumeAsync(0.3);
    //     await bgSound.playAsync();
    //   } catch (e) { console.log(e); }
    // };

    const scheduleNextScare = () => {
      const randomDelay = Math.floor(Math.random() * (MAX_WAKTU - MIN_WAKTU) + MIN_WAKTU);

      timeoutRef.current = setTimeout(() => {
        triggerScare();
      }, randomDelay);
    };

    const triggerScare = async () => {
      const randomIndex = Math.floor(Math.random() * GHOST_IMAGES.length);
      setActiveImage(GHOST_IMAGES[randomIndex]);

      setShowJumpScare(true);
      await playJumpscareSound();

      setTimeout(() => {
        setShowJumpScare(false);
        stopJumpscareSound();
        scheduleNextScare();
      }, DURASI_MUNCUL);
    };

    // playBgMusic();
    scheduleNextScare();

    return () => {
      // bgSound.unloadAsync();
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, [sound]);

  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Stack.Navigator
        screenOptions={{
          headerBackground: () => (
            <LinearGradient colors={['#2a2a2a', '#1a1a1a']} style={{ flex: 1 }} />
          ),
          headerStyle: {
            borderBottomColor: '#444',
            borderBottomWidth: 1,
            elevation: 5,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.3,
            shadowRadius: 4,
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
            fontFamily: 'serif',
            fontSize: 18,
            color: '#fff'
          },
          cardStyle: { backgroundColor: '#0a0a0a' },
          headerBackTitleVisible: false,
          headerLeftContainerStyle: { paddingLeft: 10 },
          headerRightContainerStyle: { paddingRight: 10 },
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Jurnal Malam 👻' }} />
        <Stack.Screen name="Detail" component={DetailScreen} options={{ title: 'Arsip Data' }} />
        <Stack.Screen name="Radar" component={RadarScreen} options={{ title: 'Radar Mistis' }} />
        <Stack.Screen name="Favorite" component={FavoriteScreen} options={{ title: 'Tas Koleksi 🎒' }} />
      </Stack.Navigator>

      {/* --- LAYER PENAMPAKAN HANTU --- */}
      {/* pointerEvents="none" -> KUNCI AGAR BISA DI-KLIK TEMBUS */}
      {showJumpScare && activeImage && (
        <View style={styles.ghostOverlay} pointerEvents="none">
          <Image 
            source={activeImage} 
            style={styles.ghostImage}
            resizeMode="contain" 
          />
        </View>
      )}

    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  ghostOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: width,
    height: height,
    // Background TRANSPARAN (Dihapus warna hitamnya)
    backgroundColor: 'transparent', 
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 99999,
  },
  ghostImage: {
    width: width * 0.8, 
    height: height * 0.8,
    // OPACITY: Membuat hantu jadi transparan (0.1 samar bgt - 1.0 jelas bgt)
    // Coba set di 0.3 sampai 0.5 agar terlihat seperti "bayangan"
    opacity: 0.4, 
  }
});