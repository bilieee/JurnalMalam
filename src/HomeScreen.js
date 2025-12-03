import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, ActivityIndicator, StyleSheet, TextInput, ScrollView } from 'react-native';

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
    <View style={styles.container}>
      {/* HEADER DASHBOARD */}
      <Text style={styles.headerTitle}>Arsip Jurnal Malam</Text>
      {/* Tombol Menuju Halaman Favorit */}
      
      <TouchableOpacity 
        style={styles.favButton}
        onPress={() => navigation.navigate('Favorite')}
    >
        <Text style={styles.favText}>🎒 Buka Koleksi Saya</Text>
        </TouchableOpacity>

      {/* SEARCH BAR (Fitur Interaktif 1) */}
      <TextInput 
        style={styles.searchBar}
        placeholder="Cari entitas..."
        placeholderTextColor="#888"
        value={searchText}
        onChangeText={setSearchText}
      />

      {/* KATEGORI TAB (Fitur Utama 4) */}
      <View style={{ height: 50 }}>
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
        <Text style={styles.radarText}>📡 SCAN LOKASI HANTU TERDEKAT</Text>
      </TouchableOpacity>

      {loading ? (
        <ActivityIndicator size="large" color="red" style={{marginTop: 50}} />
      ) : (
        <FlatList
          data={filteredData}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          ListEmptyComponent={<Text style={styles.emptyText}>Tidak ada data ditemukan.</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#000' }, // Night Mode Forever
  headerTitle: { color: '#fff', fontSize: 24, fontWeight: 'bold', marginBottom: 15, fontFamily: 'serif' },
  searchBar: { backgroundColor: '#1E1E1E', color: '#fff', padding: 12, borderRadius: 8, marginBottom: 15, borderWidth: 1, borderColor: '#333' },
  categoryContainer: { flexDirection: 'row', marginBottom: 15 },
  catButton: { paddingHorizontal: 20, paddingVertical: 8, backgroundColor: '#1E1E1E', borderRadius: 20, marginRight: 10, borderWidth: 1, borderColor: '#333' },
  catButtonActive: { backgroundColor: '#800000', borderColor: 'red' },
  catText: { color: '#888' },
  catTextActive: { color: '#fff', fontWeight: 'bold' },
  radarButton: { backgroundColor: '#1a0000', padding: 15, borderRadius: 10, borderWidth: 1, borderColor: 'red', alignItems: 'center', marginBottom: 20 },
  radarText: { color: 'red', fontWeight: 'bold', letterSpacing: 1 },
  card: { flexDirection: 'row', backgroundColor: '#1E1E1E', marginBottom: 15, borderRadius: 8, overflow: 'hidden', borderWidth: 0.5, borderColor: '#333' },
  thumb: { width: 80, height: 80 },
  textContainer: { padding: 10, justifyContent: 'center' },
  name: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  origin: { color: '#aaa', marginTop: 4 },
  emptyText: { color: '#555', textAlign: 'center', marginTop: 20, fontStyle: 'italic' },
  favButton: { 
    backgroundColor: '#333', 
    padding: 10, 
    borderRadius: 8, 
    marginBottom: 15, 
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#555'
  },
  favText: { color: '#fff', fontWeight: 'bold' },
});