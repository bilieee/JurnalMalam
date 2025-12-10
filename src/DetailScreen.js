import React, { useState, useEffect } from 'react';
import { View, Text, Image, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Audio } from 'expo-av';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function DetailScreen({ route }) {
  const { hantu } = route.params;
  
  // State Interaktif
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState([]); // Simulasi daftar komentar
  const [modalVisible, setModalVisible] = useState(false); // Untuk Render Pop Up
  const [sound, setSound] = useState(null); // Untuk audio jumpscare

  useEffect(() => {
    checkBookmark();
  }, []);

  // --- AUDIO JUMPSCARE ---
  useEffect(() => {
    if (modalVisible) {
      playJumpscareSound();
    } else {
      stopJumpscareSound();
    }
  }, [modalVisible]);

  useEffect(() => {
    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, [sound]);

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

  // --- AUDIO FUNCTIONS ---
  const playJumpscareSound = async () => {
    try {
      const { sound } = await Audio.Sound.createAsync(
        require('../assets/audio/jumpscare/jumpscare-94984.mp3')
      );
      setSound(sound);
      await sound.playAsync();
    } catch (error) {
      console.error('Error playing sound:', error);
    }
  };

  const stopJumpscareSound = async () => {
    if (sound) {
      await sound.stopAsync();
      await sound.unloadAsync();
      setSound(null);
    }
  };

  return (
    <LinearGradient colors={['#0a0a0a', '#1a1a1a', '#0a0a0a']} style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* GAMBAR (Klik untuk Pop Up) */}
        <View style={styles.imageContainer}>
          <TouchableOpacity onPress={() => setModalVisible(true)}>
            <Image source={{ uri: hantu.gambar_url }} style={styles.image} />
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.7)']}
              style={styles.imageOverlay}
            >
              <Text style={styles.hintText}>👁️ Ketuk untuk memperbesar</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          {/* HEADER CARD */}
          <LinearGradient colors={['#2a2a2a', '#1a1a1a']} style={styles.headerCard}>
            <View style={styles.titleRow}>
              <View style={styles.titleContainer}>
                <Text style={styles.title}>{hantu.nama}</Text>
                <Text style={styles.subtitle}>Entitas Paranormal</Text>
              </View>
              {/* TOMBOL SIMPAN (BOOKMARK) */}
              <TouchableOpacity style={styles.bookmarkButton} onPress={toggleBookmark}>
                <Text style={styles.bookmarkIcon}>{isBookmarked ? "❤️" : "🤍"}</Text>
                <Text style={styles.bookmarkText}>{isBookmarked ? "Tersimpan" : "Simpan"}</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.metaContainer}>
              <Text style={styles.metaLabel}>📍 Asal:</Text>
              <Text style={styles.metaValue}>{hantu.asal}</Text>
            </View>
          </LinearGradient>

          {/* DESCRIPTION CARD */}
          <View style={styles.descriptionCard}>
            <Text style={styles.desc}>{hantu.deskripsi}</Text>
          </View>

          {/* FITUR KOMENTAR */}
          <View style={styles.commentSection}>
            <Text style={styles.sectionTitle}>💬 Diskusi Paranormal</Text>

            <View style={styles.commentInputCard}>
              <TextInput
                style={styles.input}
                placeholder="📝 Bagikan pengalamanmu dengan entitas ini..."
                placeholderTextColor="#888"
                value={commentText}
                onChangeText={setCommentText}
                multiline
                numberOfLines={3}
              />
              <TouchableOpacity style={styles.sendBtn} onPress={handlePostComment}>
                <LinearGradient colors={['#cc0000', '#990000']} style={styles.sendGradient}>
                  <Text style={styles.sendText}>Kirim</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            <View style={styles.commentsList}>
              {comments.map(c => (
                <View key={c.id} style={styles.commentItem}>
                  <View style={styles.commentHeader}>
                    <Text style={styles.commentUser}>{c.user}</Text>
                    <Text style={styles.commentDate}>{c.date}</Text>
                  </View>
                  <Text style={styles.commentText}>{c.text}</Text>
                </View>
              ))}
              {comments.length === 0 && (
                <View style={styles.emptyCommentContainer}>
                  <Text style={styles.emptyCommentEmoji}>👻</Text>
                  <Text style={styles.emptyComment}>Belum ada kesaksian</Text>
                  <Text style={styles.emptyCommentSub}>Jadilah yang pertama membagikan pengalaman</Text>
                </View>
              )}
            </View>
          </View>
        </View>
      </ScrollView>

      {/* RENDER POP UP (MODAL) */}
      <Modal visible={modalVisible} transparent={true} animationType="fade">
        <LinearGradient colors={['rgba(0,0,0,0.9)', 'rgba(0,0,0,0.95)']} style={styles.modalContainer}>
          <TouchableOpacity style={styles.closeBtn} onPress={() => setModalVisible(false)}>
            <LinearGradient colors={['#cc0000', '#990000']} style={styles.closeGradient}>
              <Text style={styles.closeText}>×</Text>
            </LinearGradient>
          </TouchableOpacity>
          <Image source={{ uri: hantu.gambar_url }} style={styles.fullImage} resizeMode="contain" />
        </LinearGradient>
      </Modal>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  imageContainer: {
    position: 'relative',
    marginBottom: 20,
  },
  image: {
    width: '100%',
    height: 280,
    resizeMode: 'cover',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  hintText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
  content: { padding: 20 },
  headerCard: {
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#444',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  titleContainer: {
    flex: 1,
    marginRight: 15,
  },
  title: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
    fontFamily: 'serif',
  },
  subtitle: {
    color: '#ff6b6b',
    fontSize: 14,
    fontStyle: 'italic',
  },
  bookmarkButton: {
    alignItems: 'center',
    padding: 8,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  bookmarkIcon: {
    fontSize: 24,
    marginBottom: 2,
  },
  bookmarkText: {
    color: '#ccc',
    fontSize: 10,
    fontWeight: '500',
  },
  metaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaLabel: {
    color: '#ff6b6b',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  metaValue: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  descriptionCard: {
    backgroundColor: '#2a2a2a',
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#444',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  divider: {
    height: 2,
    backgroundColor: '#ff4444',
    marginVertical: 15,
    borderRadius: 1,
  },
  desc: {
    color: '#ddd',
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'justify',
  },
  commentSection: {
    marginTop: 10,
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  commentInputCard: {
    backgroundColor: '#2a2a2a',
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#444',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  input: {
    backgroundColor: '#1a1a1a',
    color: '#fff',
    padding: 12,
    borderRadius: 8,
    fontSize: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#555',
    textAlignVertical: 'top',
  },
  sendBtn: {
    alignSelf: 'flex-end',
    borderRadius: 8,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#ff0000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  sendGradient: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    alignItems: 'center',
  },
  sendText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  commentsList: {
    marginTop: 10,
  },
  commentItem: {
    backgroundColor: '#2a2a2a',
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#444',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  commentUser: {
    color: '#ff6b6b',
    fontSize: 14,
    fontWeight: '600',
  },
  commentDate: {
    color: '#888',
    fontSize: 12,
  },
  commentText: {
    color: '#ddd',
    fontSize: 15,
    lineHeight: 22,
  },
  emptyCommentContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyCommentEmoji: {
    fontSize: 48,
    marginBottom: 15,
  },
  emptyComment: {
    color: '#888',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 8,
  },
  emptyCommentSub: {
    color: '#666',
    fontSize: 14,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullImage: {
    width: '90%',
    height: '70%',
    borderRadius: 15,
  },
  closeBtn: {
    position: 'absolute',
    top: 50,
    right: 20,
    borderRadius: 25,
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
  },
  closeGradient: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
