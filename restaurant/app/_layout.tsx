import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import React, { useState, useEffect, useRef } from 'react';
import { View, Text, Image, Animated, StyleSheet } from 'react-native';

import { useColorScheme } from '@/hooks/use-color-scheme';

export const unstable_settings = {
  anchor: '(tabs)',
};

function SplashScreen({ onDone }: { onDone: () => void }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 5, useNativeDriver: true }),
    ]).start();
    const timer = setTimeout(() => {
      Animated.timing(opacity, { toValue: 0, duration: 500, useNativeDriver: true }).start(onDone);
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Animated.View style={[styles.splash, { opacity }]}>
      <Animated.Image
        source={require('../assets/images/logo.jpg')}
        style={[styles.splashLogo, { transform: [{ scale }] }]}
        resizeMode="contain"
      />
      <Animated.Text style={[styles.splashTitle, { opacity }]}>Wim Kitchen</Animated.Text>
      <Animated.Text style={[styles.splashSub, { opacity }]}>Fine Dining Experience</Animated.Text>
    </Animated.View>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [showSplash, setShowSplash] = useState(true);

  if (showSplash) return <SplashScreen onDone={() => setShowSplash(false)} />;

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1, backgroundColor: '#4A2C2A',
    alignItems: 'center', justifyContent: 'center',
  },
  splashLogo: { width: 160, height: 160, borderRadius: 80, marginBottom: 24 },
  splashTitle: { fontSize: 32, fontWeight: '800', color: '#FFFFFF', letterSpacing: 1 },
  splashSub: { fontSize: 16, color: '#F5A462', marginTop: 6 },
});
