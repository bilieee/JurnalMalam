import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native'; // PENTING: Agar data refresh saat layar dibuka

export default function FavoriteScreen({ navigation }) {
  const [favorites, setFavorites] = useState([]);

  // Fungsi untuk mengambil data dari HP
  const loadFavorites = async () => {
    try {
      const savedList = await AsyncStorage.getItem('favorites');
      if (savedList !== null) {
        setFavorites(JSON.parse(savedList));
      }
    } catch (error) {
      console.error(error);
    }
  };

  // Gunakan useFocusEffect agar setiap kali kita masuk ke halaman ini, datanya dimuat ulang
  useFocusEffect(
    useCallback(() => {
      loadFavorites();
    }, [])
  );

  const renderItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.card} 
      onPress={() => navigation.navigate('Detail', { hantu: item })}
    >
      <Image source={{ uri: item.gambar_url }} style={styles.thumb} />
      <View style={styles.textContainer}>
        <Text style={styles.name}>{item.nama}</Text>
        <Text style={styles.origin}>📍 {item.asal}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <LinearGradient colors={['#0a0a0a', '#1a1a1a', '#0a0a0a']} style={styles.container}>
      {/* HEADER */}
      <LinearGradient colors={['#2a2a2a', '#1a1a1a']} style={styles.header}>
        <Text style={styles.headerTitle}>🎒 KOLEKSI SAYA</Text>
        <Text style={styles.headerSubtitle}>Entitas paranormal tersimpan</Text>
      </LinearGradient>

      {favorites.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <Text style={styles.emptyEmoji}>📚</Text>
          </View>
          <Text style={styles.emptyTitle}>Koleksi Kosong</Text>
          <Text style={styles.emptyText}>Belum ada entitas tersimpan</Text>
          <Text style={styles.emptySubText}>Simpan halaman dengan menekan tombol ❤️ di detail entitas</Text>
        </View>
      ) : (
        <View style={styles.listContainer}>
          <Text style={styles.collectionCount}>{favorites.length} entitas tersimpan</Text>
          <FlatList
            data={favorites}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderItem}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
          />
        </View>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', padding: 20 },

  // Header
  header: { padding: 15, borderRadius: 10, marginBottom: 20, alignItems: 'center' },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold', letterSpacing: 1 },
  headerSubtitle: { color: '#aaa', fontSize: 14, marginTop: 5 },

  // Card
  card: { flexDirection: 'row', backgroundColor: '#1E1E1E', marginBottom: 15, borderRadius: 8, overflow: 'hidden', borderWidth: 0.5, borderColor: '#333' },
  thumb: { width: 80, height: 80 },
  textContainer: { padding: 10, justifyContent: 'center' },
  name: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  origin: { color: '#aaa' },

  // Empty State
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyIcon: { marginBottom: 20 },
  emptyEmoji: { fontSize: 50 },
  emptyTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
  emptyText: { color: '#aaa', fontSize: 16, marginBottom: 10, textAlign: 'center' },
  emptySubText: { color: '#666', textAlign: 'center', fontSize: 14 },

  // List
  listContainer: { flex: 1 },
  collectionCount: { color: '#fff', fontSize: 16, marginBottom: 10, textAlign: 'center' },
  listContent: { paddingBottom: 20 }
});
