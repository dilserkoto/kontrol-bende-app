import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Tabs } from 'expo-router';
import { useEffect, useState } from 'react';

export default function TabLayout() {
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    const checkTheme = async () => {
      try {
        const storedTheme = await AsyncStorage.getItem("theme");
        setIsDarkMode(storedTheme === "dark");
      } catch (e) {
        console.warn("Tema yüklenemedi", e);
      }
    };
    
    checkTheme();
    const interval = setInterval(checkTheme, 500);
    return () => clearInterval(interval);
  }, []);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,

        tabBarActiveTintColor: '#67C3D0',
        tabBarInactiveTintColor: '#94A3B8',

        tabBarStyle: {
          height: 70,
          position: 'absolute',
          margin: 16,
          borderRadius: 30,
          backgroundColor: isDarkMode ? '#1F2937' : '#FFFFFF',
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}
    >
      {/* ANA SAYFA */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Anasayfa',
          tabBarIcon: ({ color, focused, size }) => (
            <Ionicons
              name={focused ? 'home' : 'home-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />

      {/* EKLE */}
      <Tabs.Screen
        name="Ekle"
        options={{
          title: 'Ekle',
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="add-circle"
              size={31}
              color={color}
            />
          ),
        }}
      />



      {/* PROFİL */}
      <Tabs.Screen
        name="End"
        options={{
          title: 'Profil',
          tabBarIcon: ({ color, focused, size }) => (
            <Ionicons
              name={focused ? 'person' : 'person-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />
    </Tabs>
  )
}
