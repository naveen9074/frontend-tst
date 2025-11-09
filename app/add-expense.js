// (app)/add-expense.tsx
import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, Image, ScrollView, Platform } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import api from '../src/api';

export default function AddExpenseScreen() {
  // Get the groupId passed from the previous screen
  const { groupId } = useLocalSearchParams(); 
  
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [image, setImage] = useState(null); // To store the selected image URI
  const [loading, setLoading] = useState(false);

  // --- Image Picker Logic ---
  const pickImage = async () => {
    // Request permission
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Sorry', 'We need camera roll permissions to upload a bill.');
      return;
    }

    // Launch the image library
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5, // Lower quality to make uploads faster
    });

    if (!result.canceled) {
      setImage(result.assets[0]); // Save the selected image's info
    }
  };

  // --- Form Submission Logic ---
  const handleAddExpense = async () => {
    if (!description || !amount || !groupId) {
      Alert.alert('Error', 'Please fill in all fields.');
      return;
    }

    setLoading(true);

    // 1. Create a FormData object
    const formData = new FormData();

    // 2. Append all the text data
    formData.append('description', description);
    formData.append('amount', amount);
    formData.append('groupId', String(groupId));
    // (Later, you'll add split data, 'paidBy', etc.)

    // 3. Append the image file (if one was selected)
    if (image) {
      // 'uri' is the path to the file on the phone
      const uri = image.uri;
      const fileType = image.mimeType || 'image/jpeg';
      const fileName = image.fileName || uri.split('/').pop();

      // This is the standard way to append a file for React Native
      formData.append('billImage', {
        uri: Platform.OS === 'android' ? uri : uri.replace('file://', ''),
        type: fileType,
        name: fileName,
      });
    }

    try {
      // 4. Send the FormData to the backend
      await api.post('/expenses', formData, {
        headers: {
          'Content-Type': 'multipart/form-data', // This header is crucial
        },
      });

      Alert.alert('Success', 'Expense added!');
      router.back(); // Go back to the group details

    } catch (error) {
      console.error('Failed to add expense:', error);
      Alert.alert('Error', 'Failed to add expense.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Add New Expense</Text>

      <TextInput
        style={styles.input}
        placeholder="Description (e.g., 'Dinner at Hotel')"
        value={description}
        onChangeText={setDescription}
      />
      <TextInput
        style={styles.input}
        placeholder="Amount (e.g., '480')"
        value={amount}
        onChangeText={setAmount}
        keyboardType="numeric"
      />

      <Button title="Attach Bill / Proof" onPress={pickImage} />

      {/* Show a preview of the selected image */}
      {image && (
        <Image source={{ uri: image.uri }} style={styles.imagePreview} />
      )}

      <View style={{ marginTop: 20 }}>
        <Button 
          title={loading ? 'Adding...' : 'Add Expense'}
          onPress={handleAddExpense} 
          disabled={loading}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: 'white',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  input: {
    height: 40,
    borderColor: 'gray',
    borderWidth: 1,
    borderRadius: 5,
    marginBottom: 20,
    paddingHorizontal: 10,
    backgroundColor: '#f5f5f5',
  },
  imagePreview: {
    width: '100%',
    height: 200,
    borderRadius: 5,
    marginTop: 20,
    resizeMode: 'cover',
  },
});