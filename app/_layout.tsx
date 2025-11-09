// (app)/_layout.tsx
import { Stack } from 'expo-router';
import React from 'react';

export default function RootLayout() {
  return (
    // This Stack component is now the "map" for our entire app
    <Stack>
      {/* 1. The Auth screens */}
      <Stack.Screen 
        name="index" // This is (app)/index.tsx
        options={{ title: 'Login', headerShown: false }} 
      />
      <Stack.Screen 
        name="register" // This is (app)/register.tsx
        options={{ title: 'Create Account', headerBackTitle: 'Login' }} 
      />

      {/* 2. The Main App screens */}
      <Stack.Screen 
        name="groups" // This is (app)/groups.tsx
        options={{ title: 'My Groups', headerShown: false }} 
      />
      <Stack.Screen 
        name="create-group" // This is (app)/create-group.tsx
        options={{ title: 'Create New Group' }} 
      />
      <Stack.Screen 
        name="profile" // This is (app)/profile.tsx
        options={{ title: 'Your Profile' }} 
      />
      <Stack.Screen 
        name="add-members" // This is (app)/add-members.tsx
        options={{ title: 'Add Members' }} 
      />

      {/* 3. The Dynamic screens */}
      <Stack.Screen 
        name="group/[id]" // This is (app)/group/[id].tsx
        options={{ title: 'Group Details' }} 
      />
      <Stack.Screen 
        name="add-expense" // This is (app)/add-expense.tsx
        options={{ title: 'Add Expense' }} 
      />
      <Stack.Screen 
        name="settle-payment" // This is (app)/settle-payment.tsx
        options={{ title: 'Settle Payment' }} 
      />
      <Stack.Screen 
        name="verify-payment/[settlementId]" // This is (app)/verify-payment/[settlementId].tsx
        options={{ title: 'Verify Payment' }} 
      />
    </Stack>
  );
}