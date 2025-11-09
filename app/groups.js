// (app)/groups.tsx
import { Link, router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Button, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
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
      
      // Make the API call to your Node.js backend
      // (Assuming your route is GET /api/groups)
      const response = await api.get('/groups'); 
      
      setGroups(response.data.groups); // Assuming backend sends { groups: [...] }
      setUsername(response.data.username); // Assuming backend sends { username: "Naveen", ... }

    } catch (error) {
      console.error('Failed to fetch groups:', error);
      Alert.alert('Error', 'Failed to fetch your groups.');
    } finally {
      // Hide the loading spinner
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    // 1. Clear the token
    await SecureStore.deleteItemAsync('userToken');
    // 2. Clear the default header
    delete api.defaults.headers.common['Authorization'];
    // 3. Navigate back to login
    router.replace('/');
  };

  // This is the UI for a single item in our list
  // We wrap the item in a <Link> to make it clickable
  const renderGroupItem = ({ item }) => (
    <Link href={`/group/${item._id}`} asChild>
      <TouchableOpacity style={styles.groupItem}>
        <Text style={styles.groupName}>{item.name}</Text>
      </TouchableOpacity>
    </Link>
  );

  // Show loading spinner while fetching data
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // This is the main screen UI
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Welcome, {username || 'User'}</Text>
        <View style={styles.headerButtons}>
          <Link href="/profile" asChild>
            <Button title="Profile" />
          </Link>
          <Button title="Logout" onPress={handleLogout} color="red" />
        </View>
      </View>
      
      <Text style={styles.subtitle}>Your Groups</Text>

      <FlatList
        data={groups}
        renderItem={renderGroupItem}
        keyExtractor={(item) => item._id} // Assuming MongoDB ID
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
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10, // Adds spacing between buttons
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

