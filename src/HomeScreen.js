import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, ActivityIndicator, StyleSheet, TextInput, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export default function HomeScreen({ navigation }) {
  const [allData, setAllData] = useState([]); // Data Asli
  const [filteredData, setFilteredData] = useState([]); // Data hasil filter
  const [loading, setLoading] = useState(true);
  
  // State untuk Fitur Interaktif
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');

  // URL GIST KAMU (GANTI DENGAN PUNYAMU)
  const API_URL = 'https://gist.githubusercontent.com/qyraa19/872d310427495560c58c94bdb9f7abd0/raw/e9a7e2f6e6cadbf94e2bc3198c265d86fa7595d4/hantu_data.json'; 

  const categories = ['Semua', 'Jawa', 'Sumatera', 'Kalimantan', 'Sulawesi']; // Sesuaikan dengan data JSON kamu

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    filterData();
  }, [searchText, selectedCategory, allData]);

  const fetchData = async () => {
    try {
      const response = await fetch(API_URL);
      const json = await response.json();
      setAllData(json);
      setFilteredData(json);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Logika Pencarian & Kategori
  const filterData = () => {
    let result = allData;

    // 1. Filter Kategori
    if (selectedCategory !== 'Semua') {
      result = result.filter(item => item.asal === selectedCategory);
    }

    // 2. Filter Search
    if (searchText) {
      result = result.filter(item => 
        item.nama.toLowerCase().includes(searchText.toLowerCase())
      );
    }

    setFilteredData(result);
  };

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
      {/* HEADER DASHBOARD */}
      <LinearGradient colors={['#2a2a2a', '#1a1a1a']} style={styles.headerContainer}>
        <Text style={styles.headerTitle}>📖 Arsip Jurnal Malam</Text>
        <Text style={styles.headerSubtitle}>Koleksi Entitas Paranormal</Text>
      </LinearGradient>

      {/* Tombol Menuju Halaman Favorit */}
      <TouchableOpacity
        style={styles.favButton}
        onPress={() => navigation.navigate('Favorite')}
      >
        <LinearGradient colors={['#4a4a4a', '#2a2a2a']} style={styles.favGradient}>
          <Text style={styles.favText}>🎒 Koleksi Saya</Text>
        </LinearGradient>
      </TouchableOpacity>

      {/* SEARCH BAR (Fitur Interaktif 1) */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchBar}
          placeholder="🔍 Cari entitas paranormal..."
          placeholderTextColor="#666"
          value={searchText}
          onChangeText={setSearchText}
        />
      </View>

      {/* KATEGORI TAB (Fitur Utama 4) */}
      <View style={styles.categoryWrapper}>
        <Text style={styles.categoryLabel}>Kategori Wilayah:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryContainer}>
          {categories.map((cat, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.catButton, selectedCategory === cat && styles.catButtonActive]}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text style={[styles.catText, selectedCategory === cat && styles.catTextActive]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* TOMBOL RADAR */}
      <TouchableOpacity
        style={styles.radarButton}
        onPress={() => navigation.navigate('Radar', { listHantu: allData })}
      >
        <LinearGradient colors={['#330000', '#660000', '#330000']} style={styles.radarGradient}>
          <Text style={styles.radarText}>📡 SCAN LOKASI HANTU</Text>
          <Text style={styles.radarSubtext}>Deteksi aktivitas paranormal terdekat</Text>
        </LinearGradient>
      </TouchableOpacity>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#ff4444" />
          <Text style={styles.loadingText}>Memuat arsip paranormal...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredData}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyEmoji}>👻</Text>
              <Text style={styles.emptyText}>Tidak ada entitas ditemukan</Text>
              <Text style={styles.emptySubtext}>Coba ubah kata kunci pencarian</Text>
            </View>
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerContainer: {
    padding: 20,
    borderRadius: 15,
    marginBottom: 15,
    marginHorizontal: 10,
    borderWidth: 1,
    borderColor: '#333',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 26,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 5,
    fontFamily: 'serif'
  },
  headerSubtitle: {
    color: '#ff6b6b',
    fontSize: 14,
    textAlign: 'center',
    fontStyle: 'italic'
  },
  favButton: {
    borderRadius: 12,
    marginBottom: 15,
    marginHorizontal: 10,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  favGradient: {
    padding: 12,
    alignItems: 'center',
  },
  favText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16
  },
  searchContainer: {
    marginBottom: 15,
  },
  searchBar: {
    backgroundColor: '#2a2a2a',
    color: '#fff',
    padding: 15,
    borderRadius: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#444',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
    marginHorizontal: 10,
  },
  categoryWrapper: {
    marginBottom: 15,
    marginHorizontal: 10,
  },
  categoryLabel: {
    color: '#ccc',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    marginLeft: 5,
  },
  categoryContainer: {
    flexDirection: 'row',
  },
  catButton: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    backgroundColor: '#2a2a2a',
    borderRadius: 25,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#444',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  catButtonActive: {
    backgroundColor: '#cc0000',
    borderColor: '#ff4444',
    shadowColor: '#ff0000',
    shadowOpacity: 0.4,
  },
  catText: {
    color: '#888',
    fontWeight: '500'
  },
  catTextActive: {
    color: '#fff',
    fontWeight: 'bold'
  },
  radarButton: {
    borderRadius: 15,
    marginBottom: 20,
    marginHorizontal: 10,
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#ff0000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
  },
  radarGradient: {
    padding: 18,
    alignItems: 'center',
  },
  radarText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    letterSpacing: 1,
    marginBottom: 2,
  },
  radarSubtext: {
    color: '#ffcccc',
    fontSize: 12,
    fontStyle: 'italic',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#ff6b6b',
    fontSize: 16,
    marginTop: 15,
    fontStyle: 'italic',
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#2a2a2a',
    marginBottom: 12,
    marginHorizontal: 10,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#444',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  thumb: {
    width: 90,
    height: 90,
    borderTopRightRadius: 12,
    borderBottomRightRadius: 12,
  },
  textContainer: {
    padding: 12,
    justifyContent: 'center',
    flex: 1,
  },
  name: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  origin: {
    color: '#bbb',
    fontSize: 14,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 15,
  },
  emptyText: {
    color: '#888',
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtext: {
    color: '#666',
    fontSize: 14,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});
