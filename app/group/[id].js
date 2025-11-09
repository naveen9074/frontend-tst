// (app)/group/[id].tsx
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Alert, ActivityIndicator, Button, TouchableOpacity } from 'react-native';
import { Link, useLocalSearchParams, Stack, router } from 'expo-router';
import api from '../../src/api'; // Go up two directories to find src

export default function GroupDetailScreen() {
  const { id } = useLocalSearchParams(); // Get the 'id' from the URL
  const [group, setGroup] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [settlements, setSettlements] = useState([]); // To store settlement data
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      // Re-fetch data when the screen is focused
      const unsubscribe = router.events.subscribe('focus', () => {
        fetchGroupDetails();
      });

      fetchGroupDetails(); // Initial fetch

      return unsubscribe; // Clean up listener
    }
  }, [id]); // Re-run if 'id' changes

  const fetchGroupDetails = async () => {
    try {
      setLoading(true);
      
      // We'll assume this endpoint now returns expenses AND settlements
      const response = await api.get(`/groups/${id}`);
      
      setGroup(response.data.group);
      setExpenses(response.data.expenses);
      setSettlements(response.data.settlements); // STORE SETTLEMENTS

    } catch (error) {
      console.error('Failed to fetch group details:', error);
      Alert.alert('Error', 'Failed to fetch group details.');
    } finally {
      setLoading(false);
    }
  };

  // Renders "You owe X" or "X paid you"
  const renderSettlementItem = ({ item }) => {
    // Case 1: The user needs to pay
    if (item.status === 'pending' && item.isCurrentUserDebtor) {
      return (
        <View style={styles.settlementItem}>
          <Text style={styles.settlementText}>
            You owe <Text style={{fontWeight: 'bold'}}>{item.creditorName}</Text> <Text style={{fontWeight: 'bold'}}>₹{item.amount}</Text>
          </Text>
          {/* This Link passes all the info to the payment screen */}
          <Link 
            href={{
              pathname: '/settle-payment',
              params: { 
                settlementId: item._id, 
                amount: item.amount, 
                creditorName: item.creditorName,
                creditorId: item.creditorId // <-- Pass creditorId for UPI lookup
              }
            }}
            asChild
          >
            <TouchableOpacity style={styles.payButton}>
              <Text style={styles.payButtonText}>Pay Now</Text>
            </TouchableOpacity>
          </Link>
        </View>
      );
    }

    // Case 2: The user needs to VERIFY a payment
    if (item.status === 'paid_pending_verification' && item.isCurrentUserCreditor) {
      return (
        <Link href={`/verify-payment/${item._id}`} asChild>
          <TouchableOpacity style={styles.verifyItem}>
            <Text style={styles.verifyText}>
              <Text style={{fontWeight: 'bold'}}>{item.debtorName}</Text> paid you <Text style={{fontWeight: 'bold'}}>₹{item.amount_paid}</Text>
            </Text>
            <Text style={styles.verifyActionText}>Tap to Verify</Text>
          </TouchableOpacity>
        </Link>
      );
    }
    // (You can add more cases here for 'verified' status)
    return null;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!group) {
    return (
      <View style={styles.container}>
        <Text>Group not found.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* ... (Stack.Screen, Settlement List, Expense List) ... */}
      
      {/* --- This is the new button --- */}
      <Link 
        href={{ 
          pathname: "/add-members", 
          params: { groupId: id, groupName: group.name } 
        }} 
        asChild
      >
        <Button title="Add / View Members" />
      </Link>

      <View style={{ marginVertical: 5 }} /> {/* Spacing */}

      <Link 
        href={{ 
          pathname: "/add-expense", 
          params: { groupId: id } 
        }} 
        asChild
      >
        <Button title="Add New Expense" />
      </Link>
    </View>
  );
}

