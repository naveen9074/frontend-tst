// (app)/verify-payment/[settlementId].tsx
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Alert, ActivityIndicator, Button, Image } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import api from '../../src/api'; // Go up two directories

export default function VerifyPaymentScreen() {
  const { settlementId } = useLocalSearchParams();
  const [settlement, setSettlement] = useState(null);
  const [loading, setLoading] = useState(true);

  // 1. Fetch the settlement details (which includes the proof URL)
  useEffect(() => {
    const fetchSettlement = async () => {
      try {
        setLoading(true);
        // You'll need a new backend route for this
        const response = await api.get(`/settlements/${settlementId}`);
        setSettlement(response.data.settlement);
      } catch (error) {
        console.error('Failed to fetch settlement:', error);
        Alert.alert('Error', 'Could not load payment details.');
      } finally {
        setLoading(false);
      }
    };
    if (settlementId) {
      fetchSettlement();
    }
  }, [settlementId]);

  // 2. Function to handle the "Approve" or "Reject" action
  const handleVerification = async (status) => {
    try {
      // You'll need a new backend route for this
      await api.patch(`/settlements/${settlementId}/verify`, {
        status: status, // 'verified' or 'rejected'
      });

      Alert.alert('Success', `Payment has been marked as ${status}.`);
      router.back(); // Go back to the group detail screen

    } catch (error) {
      console.error('Verification failed:', error);
      Alert.alert('Error', 'Could not update status.');
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!settlement) {
    return (
      <View style={styles.container}>
        <Text>Loading payment details...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Verify Payment</Text>
      
      <Text style={styles.infoText}>
        <Text style={{fontWeight: 'bold'}}>{settlement.debtorName}</Text> claims they paid you:
      </Text>
      <Text style={styles.amount}>₹{settlement.amount_paid}</Text>
      
      <Text style={styles.subtitle}>Payment Proof Screenshot:</Text>
      <Image
        source={{ uri: settlement.payment_proof_url }} // <-- From your backend
        style={styles.proofImage}
      />
      
      <View style={styles.buttonContainer}>
        <Button 
          title="Approve" 
          onPress={() => handleVerification('verified')} 
          color="green" 
        />
        <Button 
          title="Reject" 
          onPress={() => handleVerification('rejected')} 
          color="red" 
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: 'white' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 10 },
  infoText: { fontSize: 18, marginBottom: 5 },
  amount: { fontSize: 32, fontWeight: 'bold', marginBottom: 20, color: 'black' },
  subtitle: { fontSize: 20, fontWeight: '600', marginBottom: 10 },
  proofImage: {
    width: '100%',
    height: 300,
    borderRadius: 5,
    resizeMode: 'contain', // 'contain' lets you see the whole image
    borderColor: 'gray',
    borderWidth: 1,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 30,
  },
});