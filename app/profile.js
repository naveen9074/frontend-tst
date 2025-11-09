// (app)/profile.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';
import api from '../src/api';

export default function ProfileScreen() {
  const [upiId, setUpiId] = useState('');
  const [loading, setLoading] = useState(false);

  // 1. Fetch the user's current profile data (including their saved UPI ID)
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        // Assuming you have a '/api/users/me' route that gets the logged-in user
        const response = await api.get('/users/me'); 
        if (response.data.user.upiId) {
          setUpiId(response.data.user.upiId);
        }
      } catch (error) {
        console.error('Failed to fetch profile', error);
      }
    };
    fetchProfile();
  }, []);

  // 2. Save the new UPI ID
  const handleSave = async () => {
    setLoading(true);
    try {
      // Assuming you create a '/api/users/profile' route
      await api.patch('/users/profile', { upiId: upiId });
      Alert.alert('Success', 'Your UPI ID has been saved.');
    } catch (error) {
      Alert.alert('Error', 'Failed to save UPI ID.');
      console.error('Save profile error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your Profile</Text>
      
      <Text style={styles.label}>Your UPI ID</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g., yourname@okaxis"
        value={upiId}
        onChangeText={setUpiId}
        autoCapitalize="none"
      />
      <Text style={styles.info}>Other users will use this ID to pay you.</Text>
      
      <Button 
        title={loading ? 'Saving...' : 'Save'} 
        onPress={handleSave} 
        disabled={loading} 
      />
    </View>
  );
}

// (Add your own styles)
const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: 'white' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  label: { fontSize: 16, marginBottom: 5 },
  input: {
    height: 40, borderColor: 'gray', borderWidth: 1, borderRadius: 5,
    paddingHorizontal: 10, marginBottom: 10,
  },
  info: { color: 'gray', fontStyle: 'italic', marginBottom: 20 }
});