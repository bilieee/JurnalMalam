import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Alert, ActivityIndicator, Image, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';

export default function RadarScreen({ route, navigation }) {
  const { listHantu } = route.params; 
  const [location, setLocation] = useState(null);
  const [nearest, setNearest] = useState(null);
  const [msg, setMsg] = useState("Mencari sinyal GPS...");

  useEffect(() => {
    (async () => {
      // 1. Minta Izin Lokasi
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setMsg("Izin lokasi ditolak. Radar buta.");
        return;
      }

      // 2. Ambil Lokasi & Watch Position (Update Realtime)
      // Kita pakai watchPositionAsync agar kalau user jalan, angkanya berubah terus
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
      // Kita anggap terdeteksi jika jarak < 1000 KM (Atur sesuai kebutuhan demo)
      if (jarak < jarakMin) {
        jarakMin = jarak;
        terdekat = { ...hantu, jarak: jarak.toFixed(2) };
      }
    });

    setNearest(terdekat);
  };

  return (
    <LinearGradient colors={['#0a0a0a', '#1a1a1a', '#0a0a0a']} style={styles.container}>
      {/* HEADER */}
      <LinearGradient colors={['#2a2a2a', '#1a1a1a']} style={styles.header}>
        <Text style={styles.headerTitle}>📡 RADAR PARANORMAL</Text>
        <Text style={styles.headerSubtitle}>Deteksi aktivitas entitas terdekat</Text>
      </LinearGradient>

      {/* ANIMASI RADAR SEDERHANA */}
      <View style={styles.radarContainer}>
        <LinearGradient colors={['#003300', '#006600', '#003300']} style={styles.radarCircle}>
          <View style={styles.radarPing} />
          <View style={styles.radarRing1} />
          <View style={styles.radarRing2} />
        </LinearGradient>
        <Text style={styles.statusText}>STATUS: {location ? "SCANNING..." : "INITIALIZING..."}</Text>
        {location && <Text style={styles.locationText}>📍 Lokasi terdeteksi</Text>}
      </View>

      {/* AREA HASIL SCAN */}
      <View style={styles.resultArea}>
        {nearest ? (
          <View style={styles.detectionContainer}>
            <LinearGradient colors={['#330000', '#660000', '#330000']} style={styles.warningBanner}>
              <Text style={styles.warningTitle}>⚠️ SINYAL PARANORMAL DITEMUKAN ⚠️</Text>
              <Text style={styles.warningSubtitle}>Entitas terdeteksi dalam radius</Text>
            </LinearGradient>

            {/* --- INI KARTU HANTU (Sama seperti Home) --- */}
            <TouchableOpacity
              style={styles.ghostCard}
              onPress={() => navigation.navigate('Detail', { hantu: nearest })}
            >
              <Image source={{ uri: nearest.gambar_url }} style={styles.cardImage} />

              <View style={styles.cardContent}>
                <Text style={styles.cardName}>{nearest.nama || 'Entitas Paranormal'}</Text>
                <Text style={styles.cardOrigin}>📍 {nearest.asal || 'Lokasi Tidak Diketahui'}</Text>

                {/* Informasi Jarak Spesifik Radar */}
                <LinearGradient colors={['#cc0000', '#990000']} style={styles.distanceBadge}>
                  <Text style={styles.distanceText}>📏 {nearest.jarak} KM</Text>
                </LinearGradient>
              </View>

              {/* Ikon Panah Kecil */}
              <Text style={styles.arrowIcon}>›</Text>
            </TouchableOpacity>

            <Text style={styles.instruction}>👆 Ketuk kartu untuk melihat detail entitas</Text>
          </View>
        ) : (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Text style={styles.emptyEmoji}>🔍</Text>
            </View>
            <Text style={styles.emptyTitle}>Area Bersih</Text>
            <Text style={styles.emptyText}>Tidak ada aktivitas paranormal terdeteksi</Text>
            <Text style={styles.emptySubtext}>Radar terus memindai...</Text>
          </View>
        )}
      </View>

      {/* Debug Koordinat User (Bisa dihapus kalau mau bersih) */}
      {location && (
        <View style={styles.debugContainer}>
          <Text style={styles.debugLoc}>
            📍 GPS: {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
          </Text>
        </View>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', padding: 20, alignItems: 'center' },
  
  // Radar UI
  radarContainer: { alignItems: 'center', marginBottom: 30, marginTop: 20 },
  radarCircle: { width: 100, height: 100, borderRadius: 50, borderWidth: 2, borderColor: '#0f0', justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0, 255, 0, 0.1)', padding: 10 },
  radarPing: { width: 10, height: 10, backgroundColor: '#0f0', borderRadius: 5 },
  statusText: { color: '#0f0', marginTop: 10, letterSpacing: 2, fontWeight: 'bold', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10, borderWidth: 1, borderColor: '#0f0' },

  // Result Area
  resultArea: { width: '100%', flex: 1, alignItems: 'center' },
  warningBanner: {
    width: '100%',
    padding: 10,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'red',
    shadowColor: 'red',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  warningTitle: { color: 'red', fontWeight: 'bold', fontSize: 14, marginBottom: 15, letterSpacing: 1 },

  // --- STYLE KARTU HANTU (GHOST CARD) ---
  ghostCard: {
    flexDirection: 'row',
    backgroundColor: '#1E1E1E',
    borderRadius: 12,
    padding: 10,
    width: '100%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'red', // Border merah biar beda sama Home
    shadowColor: 'red',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  cardImage: { width: 70, height: 70, borderRadius: 35, borderWidth: 1, borderColor: '#555' },
  cardContent: { flex: 1, marginLeft: 15 },
  cardName: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  cardOrigin: { color: '#aaa', fontSize: 14, marginBottom: 5 },
  
  distanceBadge: { backgroundColor: '#330000', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4, alignSelf: 'flex-start' },
  distanceText: { color: '#ff4444', fontWeight: 'bold', fontSize: 12 },

  arrowIcon: { color: '#666', fontSize: 30, paddingHorizontal: 10 },
  instruction: { color: '#666', fontSize: 12, marginTop: 10, fontStyle: 'italic' },

  // Empty State
  emptyState: { alignItems: 'center', marginTop: 50 },
  emptyText: { color: '#0f0', marginTop: 10, fontStyle: 'italic' },
  
  debugLoc: { position: 'absolute', bottom: 10, color: '#333', fontSize: 10 }
});