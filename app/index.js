// (app)/index.tsx
import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';
import { Link, router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import api from '../src/api'; // Import our API service

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter both email and password.');
      return;
    }

    try {
      // 1. Make the API call to your Node.js backend
      const response = await api.post('/users/login', {
        email,
        password,
      });

      // 2. Get the token from the response
      // (Assuming your backend sends { token: "..." })
      const { token } = response.data;

      if (!token) {
        Alert.alert('Error', 'Login failed: No token received.');
        return;
      }

      // 3. Save the token securely
      await SecureStore.setItemAsync('userToken', token);

      // 4. Set the token as a default header for all future API requests
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      // 5. Navigate to the main app
      // We'll create the '/groups' route next.
      router.replace('/groups'); 

    } catch (error) {
      console.error('Login Error:', error);
      Alert.alert('Error', 'Login failed. Invalid email or password.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome Back</Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <Button title="Login" onPress={handleLogin} />

      <Link href="/register" style={styles.linkText}>
        Need an account? Register
      </Link>
    </View>
  );
}

// (You can use the same styles from register.tsx)
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: 'white',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    height: 40,
    borderColor: 'gray',
    borderWidth: 1,
    borderRadius: 5,
    marginBottom: 12,
    paddingHorizontal: 10,
    backgroundColor: '#f5f5f5',
  },
  linkText: {
    marginTop: 15,
    color: 'blue',
    textAlign: 'center',
  },
});



