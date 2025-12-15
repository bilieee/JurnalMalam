import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';

export default function RadarScreen({ route, navigation }) {
  const { listHantu } = route.params; 
  const [location, setLocation] = useState(null);
  const [nearest, setNearest] = useState(null);

  useEffect(() => {
    (async () => {
      // 1. Minta Izin Lokasi
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;

      // 2. Ambil Lokasi & Watch Position (Update Realtime)
      await Location.watchPositionAsync(
        { 
          accuracy: Location.Accuracy.High, 
          timeInterval: 2000, 
          distanceInterval: 5 
        }, 
        (newLoc) => {
          setLocation(newLoc.coords);
          cariYangTerdekat(newLoc.coords);
        }
      );
    })();
  }, []);

  const getDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; 
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; 
  }

  const cariYangTerdekat = (userCoords) => {
    let terdekat = null;
    let jarakMin = 999999;

    listHantu.forEach((hantu) => {
      let jarak = getDistance(userCoords.latitude, userCoords.longitude, hantu.lat, hantu.lng);
      if (jarak < jarakMin) {
        jarakMin = jarak;
        terdekat = { ...hantu, jarak: jarak.toFixed(2) };
      }
    });

    setNearest(terdekat);
  };

  return (
    <LinearGradient colors={['#0a0a0a', '#1a1a1a', '#000000']} style={styles.container}>
      
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>📡 RADAR PARANORMAL</Text>
        <Text style={styles.headerSubtitle}>Deteksi aktivitas entitas terdekat</Text>
      </View>

      {/* ANIMASI RADAR */}
      <View style={styles.radarContainer}>
        <View style={styles.radarWrapper}>
            <LinearGradient colors={['rgba(0, 255, 0, 0.1)', 'rgba(0, 50, 0, 0.8)']} style={styles.radarCircle}>
            <View style={styles.radarPing} />
            {/* Hiasan Cincin Radar */}
            <View style={styles.radarRing1} />
            <View style={styles.radarRing2} />
            </LinearGradient>
        </View>
        
        <View style={styles.statusBadge}>
            <Text style={styles.statusText}>STATUS: {location ? "SCANNING..." : "INITIALIZING..."}</Text>
        </View>
        {location && <Text style={styles.locationText}>📍 GPS Terkunci</Text>}
      </View>

      {/* AREA HASIL SCAN */}
      <View style={styles.resultArea}>
        {nearest ? (
          <View style={styles.detectionContainer}>
            
            {/* Banner Peringatan Merah */}
            <LinearGradient colors={['#330000', '#660000', '#330000']} style={styles.warningBanner}>
              <Text style={styles.warningTitle}>⚠️ SINYAL DITEMUKAN ⚠️</Text>
              <Text style={styles.warningSubtitle}>Entitas terdeteksi dalam radius dekat</Text>
            </LinearGradient>

            {/* KARTU HANTU */}
            <TouchableOpacity
              style={styles.ghostCard}
              onPress={() => navigation.navigate('Detail', { hantu: nearest })}
            >
              <Image source={{ uri: nearest.gambar_url }} style={styles.cardImage} />

              <View style={styles.cardContent}>
                <Text style={styles.cardName}>{nearest.nama || 'Entitas Misterius'}</Text>
                <Text style={styles.cardOrigin}>📍 {nearest.asal || 'Unknown'}</Text>

                {/* Badge Jarak */}
                <View style={styles.distanceBadge}>
                  <Text style={styles.distanceText}>📏 {nearest.jarak} KM</Text>
                </View>
              </View>

              <Text style={styles.arrowIcon}>›</Text>
            </TouchableOpacity>

            <Text style={styles.instruction}>👆 Ketuk kartu untuk melihat detail</Text>
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🔍</Text>
            <Text style={styles.emptyTitle}>Area Bersih</Text>
            <Text style={styles.emptyText}>Tidak ada sinyal mistis di sekitar.</Text>
          </View>
        )}
      </View>

      {/* Debug Koordinat User */}
      {location && (
        <Text style={styles.debugLoc}>
           GPS: {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
        </Text>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, alignItems: 'center' },

  // --- HEADER ---
  header: { width: '100%', alignItems: 'center', marginTop: 40, marginBottom: 20 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold', letterSpacing: 1 },
  headerSubtitle: { color: '#888', fontSize: 12, marginTop: 5 },

  // --- RADAR UI ---
  radarContainer: { alignItems: 'center', marginBottom: 20 },
  radarWrapper: {
    width: 120, height: 120, borderRadius: 60,
    borderWidth: 2, borderColor: '#0f0',
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 15,
    overflow: 'hidden'
  },
  radarCircle: { width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center' },
  radarPing: { width: 10, height: 10, backgroundColor: '#0f0', borderRadius: 5, zIndex: 10 },
  
  // Cincin Hiasan Radar (Agar terlihat seperti gelombang)
  radarRing1: { position: 'absolute', width: 60, height: 60, borderRadius: 30, borderWidth: 1, borderColor: 'rgba(0,255,0,0.3)' },
  radarRing2: { position: 'absolute', width: 90, height: 90, borderRadius: 45, borderWidth: 1, borderColor: 'rgba(0,255,0,0.2)' },

  statusBadge: { 
    backgroundColor: '#002200', paddingHorizontal: 15, paddingVertical: 5, 
    borderRadius: 20, borderWidth: 1, borderColor: '#0f0' 
  },
  statusText: { color: '#0f0', fontWeight: 'bold', fontSize: 12, letterSpacing: 1 },
  locationText: { color: '#666', fontSize: 10, marginTop: 5 },

  // --- RESULT AREA (TEMPAT KARTU) ---
  resultArea: { 
    width: '100%', 
    flex: 1, 
    alignItems: 'center', 
    justifyContent: 'center' // <--- PENTING: Ini yang bikin kartu ada di tengah vertikal
  },
  
  detectionContainer: { width: '100%', alignItems: 'center' },

  warningBanner: {
    width: '100%', padding: 12, borderRadius: 10, marginBottom: 15,
    borderWidth: 1, borderColor: '#ff0000', alignItems: 'center'
  },
  warningTitle: { color: '#ff4444', fontWeight: 'bold', fontSize: 14, marginBottom: 2 },
  warningSubtitle: { color: '#ffaaaa', fontSize: 11 },

  // --- KARTU HANTU ---
  ghostCard: {
    flexDirection: 'row', backgroundColor: '#1E1E1E', borderRadius: 12,
    padding: 10, width: '100%', alignItems: 'center',
    borderWidth: 1, borderColor: '#ff0000',
    shadowColor: '#f00', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.5, shadowRadius: 10, elevation: 5
  },
  cardImage: { width: 60, height: 60, borderRadius: 30, borderWidth: 1, borderColor: '#555' },
  cardContent: { flex: 1, marginLeft: 15 },
  cardName: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  cardOrigin: { color: '#aaa', fontSize: 13, marginBottom: 5 },

  distanceBadge: { backgroundColor: '#330000', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 5, alignSelf: 'flex-start' },
  distanceText: { color: '#ff4444', fontWeight: 'bold', fontSize: 11 },

  arrowIcon: { color: '#666', fontSize: 24, paddingHorizontal: 5 },
  instruction: { color: '#666', fontSize: 12, marginTop: 15, fontStyle: 'italic' },

  // --- EMPTY STATE ---
  emptyState: { alignItems: 'center', opacity: 0.5 },
  emptyEmoji: { fontSize: 40, marginBottom: 10 },
  emptyTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  emptyText: { color: '#888', fontSize: 12 },

  debugLoc: { position: 'absolute', bottom: 10, color: '#333', fontSize: 10 }
});