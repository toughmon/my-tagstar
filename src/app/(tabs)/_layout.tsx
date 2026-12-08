import React from 'react';
import { Tabs } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '@/constants/theme';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.onSurfaceVariant,
        tabBarStyle: {
          backgroundColor: COLORS.surfaceContainer,
          borderTopColor: COLORS.outlineVariant,
          borderTopWidth: 1,
          height: 64,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
          letterSpacing: 0.1,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: '홈',
          tabBarIcon: ({ color, focused, size }) => (
            <MaterialCommunityIcons
              name={focused ? 'home-lightning-bolt' : 'home-lightning-bolt-outline'}
              size={size}
              color={typeof color === 'string' ? color : COLORS.onSurfaceVariant}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="scan"
        options={{
          title: '서포트 스캔',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons
              name="qrcode-scan"
              size={size - 1}
              color={typeof color === 'string' ? color : COLORS.onSurfaceVariant}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="collection"
        options={{
          title: '6성 도감',
          tabBarIcon: ({ color, focused, size }) => (
            <MaterialCommunityIcons
              name={focused ? 'cards' : 'cards-outline'}
              size={size}
              color={typeof color === 'string' ? color : COLORS.onSurfaceVariant}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="matchup"
        options={{
          title: '상성 검색',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons
              name="sword-cross"
              size={size - 1}
              color={typeof color === 'string' ? color : COLORS.onSurfaceVariant}
            />
          ),
        }}
      />
    </Tabs>
  );
}
