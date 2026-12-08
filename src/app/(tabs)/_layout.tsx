import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/constants/theme';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.cyan,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
          borderTopWidth: 1,
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '700',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: '서포트 스캔',
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="qr-code-outline"
              size={size}
              color={typeof color === 'string' ? color : COLORS.textMuted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="collection"
        options={{
          title: '6성 도감',
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="star-outline"
              size={size}
              color={typeof color === 'string' ? color : COLORS.textMuted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="matchup"
        options={{
          title: '상성 검색',
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="flash-outline"
              size={size}
              color={typeof color === 'string' ? color : COLORS.textMuted}
            />
          ),
        }}
      />
    </Tabs>
  );
}
