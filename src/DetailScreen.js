import React, { useState, useEffect } from 'react';
import { View, Text, Image, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function DetailScreen({ route }) {
  const { hantu } = route.params;
  
  // State Interaktif
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState([]); // Simulasi daftar komentar
  const [modalVisible, setModalVisible] = useState(false); // Untuk Render Pop Up

  useEffect(() => {
    checkBookmark();
  }, []);

  // --- LOGIKA BOOKMARK (SIMPAN HALAMAN) ---
  const checkBookmark = async () => {
    try {
      const savedList = await AsyncStorage.getItem('favorites');
      if (savedList) {
        const parsed = JSON.parse(savedList);
        // Cek apakah ID hantu ini ada di daftar favorit
        const found = parsed.find(item => item.id === hantu.id);
        setIsBookmarked(!!found);
      }
    } catch (e) { console.error(e); }
  };

  const toggleBookmark = async () => {
    try {
      let list = [];
      const savedList = await AsyncStorage.getItem('favorites');
      if (savedList) list = JSON.parse(savedList);

      if (isBookmarked) {
        // Hapus dari favorit
        list = list.filter(item => item.id !== hantu.id);
        Alert.alert("Dihapus", "Hantu dihapus dari koleksi.");
      } else {
        // Tambah ke favorit
        list.push(hantu);
        Alert.alert("Tersimpan", "Halaman berhasil disimpan!");
      }

      await AsyncStorage.setItem('favorites', JSON.stringify(list));
      setIsBookmarked(!isBookmarked);
    } catch (e) { console.error(e); }
  };

  // --- LOGIKA KOMENTAR (SIMULASI) ---
  const handlePostComment = () => {
    if (commentText.trim() === "") return;
    const newComment = {
      id: Date.now(),
      user: "Pengguna Misterius",
      text: commentText,
      date: new Date().toLocaleDateString()
    };
    setComments([newComment, ...comments]);
    setCommentText("");
  };

  return (
    <View style={styles.container}>
      <ScrollView>
        {/* GAMBAR (Klik untuk Pop Up) */}
        <TouchableOpacity onPress={() => setModalVisible(true)}>
           <Image source={{ uri: hantu.gambar_url }} style={styles.image} />
           <Text style={styles.hintText}>[Ketuk gambar untuk memperbesar]</Text>
        </TouchableOpacity>

        <View style={styles.content}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{hantu.nama}</Text>
            {/* TOMBOL SIMPAN (BOOKMARK) */}
            <TouchableOpacity onPress={toggleBookmark}>
              <Text style={{fontSize: 30}}>{isBookmarked ? "❤️" : "🤍"}</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.meta}>Asal: {hantu.asal}</Text>
          <View style={styles.divider} />
          <Text style={styles.desc}>{hantu.deskripsi}</Text>

          {/* FITUR KOMENTAR */}
          <View style={styles.commentSection}>
            <Text style={styles.sectionTitle}>Diskusi Paranormal</Text>
            <View style={styles.inputRow}>
              <TextInput 
                style={styles.input} 
                placeholder="Tulis pengalamanmu..." 
                placeholderTextColor="#666"
                value={commentText}
                onChangeText={setCommentText}
              />
              <TouchableOpacity style={styles.sendBtn} onPress={handlePostComment}>
                <Text style={styles.sendText}>Kirim</Text>
              </TouchableOpacity>
            </View>

            {comments.map(c => (
              <View key={c.id} style={styles.commentItem}>
                <Text style={styles.commentUser}>{c.user} <Text style={styles.commentDate}>• {c.date}</Text></Text>
                <Text style={styles.commentText}>{c.text}</Text>
              </View>
            ))}
            {comments.length === 0 && <Text style={styles.emptyComment}>Belum ada kesaksian.</Text>}
          </View>
        </View>
      </ScrollView>

      {/* RENDER POP UP (MODAL) */}
      <Modal visible={modalVisible} transparent={true} animationType="fade">
        <View style={styles.modalContainer}>
          <TouchableOpacity style={styles.closeBtn} onPress={() => setModalVisible(false)}>
            <Text style={styles.closeText}>Tutup X</Text>
          </TouchableOpacity>
          <Image source={{ uri: hantu.gambar_url }} style={styles.fullImage} resizeMode="contain" />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  image: { width: '100%', height: 300, resizeMode: 'cover' },
  hintText: { color: '#666', textAlign: 'center', fontSize: 10, marginTop: 5 },
  content: { padding: 20 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { color: '#fff', fontSize: 28, fontWeight: 'bold', flex: 1 },
  meta: { color: 'red', fontSize: 16, marginTop: 5 },
  divider: { height: 1, backgroundColor: '#333', marginVertical: 15 },
  desc: { color: '#ccc', fontSize: 16, lineHeight: 24, textAlign: 'justify' },
  
  // Styles Komentar
  commentSection: { marginTop: 30, borderTopWidth: 1, borderTopColor: '#333', paddingTop: 20 },
  sectionTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  inputRow: { flexDirection: 'row', marginBottom: 15 },
  input: { flex: 1, backgroundColor: '#1E1E1E', color: '#fff', padding: 10, borderRadius: 5, marginRight: 10 },
  sendBtn: { backgroundColor: '#800000', justifyContent: 'center', paddingHorizontal: 15, borderRadius: 5 },
  sendText: { color: '#fff', fontWeight: 'bold' },
  commentItem: { marginBottom: 10, backgroundColor: '#111', padding: 10, borderRadius: 5 },
  commentUser: { color: '#888', fontSize: 12, marginBottom: 2 },
  commentDate: { fontSize: 10 },
  commentText: { color: '#ddd' },
  emptyComment: { color: '#444', fontStyle: 'italic' },

  // Styles Modal Pop Up
  modalContainer: { flex: 1, backgroundColor: 'rgba(0,0,0,0.95)', justifyContent: 'center', alignItems: 'center' },
  fullImage: { width: '90%', height: '70%' },
  closeBtn: { position: 'absolute', top: 50, right: 20, padding: 10 },
  closeText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});