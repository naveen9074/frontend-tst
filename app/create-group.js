// (app)/groups.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, Button, StyleSheet, FlatList, Alert, ActivityIndicator, TouchableOpacity } from 'react-native';
// Import Link, and router
import { Link, router } from 'expo-router'; 
import * as SecureStore from 'expo-secure-store';
import api from '../src/api';

export default function GroupListScreen() {
  const [groups, setGroups] = useState([]); 
  const [loading, setLoading] = useState(true); 
  const [username, setUsername] = useState(''); 

  useEffect(() => {
    // Re-fetch data when the screen is focused (e.g., after creating a group)
    const unsubscribe = router.events.subscribe('focus', () => {
      fetchData();
    });

    fetchData(); // Initial fetch

    return unsubscribe; // Clean up the listener
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await api.get('/groups'); 
      setGroups(response.data.groups); 
      setUsername(response.data.username); 

    } catch (error) {
      console.error('Failed to fetch groups:', error);
      Alert.alert('Error', 'Failed to fetch your groups.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await SecureStore.deleteItemAsync('userToken');
    delete api.defaults.headers.common['Authorization'];
    router.replace('/');
  };

  // --- THIS IS THE UPDATED PART ---
  // We wrap the item in a <Link> to make it clickable
  const renderGroupItem = ({ item }) => (
    <Link href={`/group/${item._id}`} asChild>
      <TouchableOpacity style={styles.groupItem}>
        <Text style={styles.groupName}>{item.name}</Text>
      </TouchableOpacity>
    </Link>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Welcome, {username || 'User'}</Text>
        <Button title="Logout" onPress={handleLogout} color="red" />
      </View>
      
      <Text style={styles.subtitle}>Your Groups</Text>

      <FlatList
        data={groups}
        renderItem={renderGroupItem}
        keyExtractor={(item) => item._id} 
        ListEmptyComponent={<Text>You are not in any groups yet.</Text>}
        refreshing={loading} // Add pull-to-refresh
        onRefresh={fetchData} //
      />
      
      <Link href="/create-group" asChild>
        <Button title="Create a New Group" />
      </Link>
    </View>
  );
}

// (Styles are the same as before)
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: 'white',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 10,
  },
  groupItem: {
    backgroundColor: '#f5f5f5',
    padding: 20,
    borderRadius: 8,
    marginBottom: 10,
  },
  groupName: {
    fontSize: 18,
  },
});