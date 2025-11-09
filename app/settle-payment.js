// (app)/settle-payment.tsx
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, Button, Image, Linking, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import api from '../src/api';
// ... other imports


export default function SettlePaymentScreen() {
  const { settlementId, amount, creditorName, creditorId } = useLocalSearchParams();
  
  const [customAmount, setCustomAmount] = useState(amount);
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [creditorUpiId, setCreditorUpiId] = useState(''); // <-- NEW STATE, no dummy value

  // --- NEW: Fetch the Creditor's UPI ID when screen loads ---
  useEffect(() => {
    const fetchCreditorUpi = async () => {
      if (!creditorId) return;
      try {
        // Use your new API endpoint
        const response = await api.get(`/users/upi/${creditorId}`); 
        if (response.data.upiId) {
          setCreditorUpiId(response.data.upiId);
        } else {
          Alert.alert('Error', `${creditorName} has not added their UPI ID yet.`);
        }
      } catch (error) {
        Alert.alert('Error', 'Could not fetch UPI ID.');
      }
    };
    fetchCreditorUpi();
  }, [creditorId]);

  // --- 2. Function to launch the UPI App ---
  const handlePayWithUPI = async () => {
    if (!creditorUpiId) { // <-- Check if we have the ID
      Alert.alert('Error', `Cannot pay: ${creditorName} has not set their UPI ID in their profile.`);
      return;
    }
    
    const upiUrl = `upi://pay?pa=${creditorUpiId}&pn=${creditorName}&am=${customAmount}&cu=INR&tn=Payment for group split`;
    
    try {
      const supported = await Linking.canOpenURL(upiUrl);
      if (supported) {
        await Linking.openURL(upiUrl);
        // After this, the user is in their UPI app.
        // They will have to manually come back to your app.
      } else {
        Alert.alert('Error', 'No UPI app is installed on your device.');
      }
    } catch (error) {
      console.error('UPI Link Error:', error);
      Alert.alert('Error', 'Could not open UPI app.');
    }
  };

  // --- 3. Function to pick the screenshot ---
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Sorry', 'We need camera roll permissions to upload proof.');
      return;
    }
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.5,
    });
    if (!result.canceled) {
      setImage(result.assets[0]);
    }
  };

  // --- 4. Function to submit the proof to the backend ---
  const handleSubmitProof = async () => {
    if (!image) {
      Alert.alert('Error', 'Please upload a screenshot as proof of payment.');
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append('amount_paid', customAmount);
    // Assuming your backend route is PATCH /api/settlements/:id/pay
    formData.append('settlementId', settlementId); 
    
    // Append the image file
    const uri = image.uri;
    const fileType = image.mimeType || 'image/jpeg';
    const fileName = image.fileName || uri.split('/').pop();

    formData.append('paymentProof', {
      uri: Platform.OS === 'android' ? uri : uri.replace('file://', ''),
      type: fileType,
      name: fileName,
    });

    try {
      // Send the FormData to the backend
      await api.patch(`/settlements/${settlementId}/pay`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      Alert.alert('Success', 'Payment proof submitted for verification!');
      router.back(); // Go back to the group details

    } catch (error) {
      console.error('Failed to submit proof:', error);
      Alert.alert('Error', 'Failed to submit proof.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Settle Payment</Text>
      <Text style={styles.subtitle}>You are paying <Text style={{fontWeight: 'bold'}}>{creditorName}</Text></Text>

      <Text style={styles.label}>Amount to Pay (₹)</Text>
      <TextInput
        style={styles.input}
        value={customAmount}
        onChangeText={setCustomAmount}
        keyboardType="numeric"
      />
      
      {/* --- Section for Paying --- */}
      <TouchableOpacity style={styles.upiButton} onPress={handlePayWithUPI}>
        <Text style={styles.upiButtonText}>Pay ₹{customAmount || 0} with UPI</Text>
      </TouchableOpacity>
      
      <Text style={styles.infoText}>After paying, upload the screenshot below.</Text>
      
      {/* --- Section for Uploading Proof --- */}
      <Button title="Upload Payment Screenshot" onPress={pickImage} />

      {image && (
        <View>
          <Image source={{ uri: image.uri }} style={styles.imagePreview} />
          <Button title="Clear Image" onPress={() => setImage(null)} color="red" />
        </View>
      )}

      <View style={{ marginTop: 20, opacity: !image ? 0.5 : 1.0 }}>
        <Button 
          title={loading ? 'Submitting...' : 'Submit Proof for Verification'}
          onPress={handleSubmitProof} 
          disabled={!image || loading} // Disable button if no image
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: 'white' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 5 },
  subtitle: { fontSize: 18, marginBottom: 20, color: 'gray' },
  label: { fontSize: 16, marginBottom: 5, color: '#333' },
  input: {
    height: 40, borderColor: 'gray', borderWidth: 1, borderRadius: 5,
    marginBottom: 20, paddingHorizontal: 10, backgroundColor: '#f5f5f5', fontSize: 16,
  },
  upiButton: {
    backgroundColor: '#007bff',
    padding: 15,
    borderRadius: 5,
    alignItems: 'center',
    marginBottom: 10,
  },
  upiButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  infoText: {
    textAlign: 'center',
    color: 'gray',
    marginBottom: 20,
    fontStyle: 'italic',
  },
  imagePreview: {
    width: '100%', height: 200, borderRadius: 5,
    marginTop: 20, marginBottom: 10, resizeMode: 'cover',
  },
});