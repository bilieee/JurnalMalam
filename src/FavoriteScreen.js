import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, StyleSheet } from 'react-native';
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
    <View style={styles.container}>
      {favorites.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>Belum ada koleksi hantu.</Text>
          <Text style={styles.emptySubText}>Simpan halaman dengan menekan tombol ❤️ di detail hantu.</Text>
        </View>
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', padding: 20 },
  card: { flexDirection: 'row', backgroundColor: '#1E1E1E', marginBottom: 15, borderRadius: 8, overflow: 'hidden', borderWidth: 0.5, borderColor: '#333' },
  thumb: { width: 80, height: 80 },
  textContainer: { padding: 10, justifyContent: 'center' },
  name: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  origin: { color: '#aaa' },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { color: '#fff', fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
  emptySubText: { color: '#666', textAlign: 'center' }
});