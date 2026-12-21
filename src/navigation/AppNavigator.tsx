import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

const Tab = createBottomTabNavigator();

function Screen({ title }: { title: string }) {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>{title}</Text>
    </View>
  );
}

function Touchpad() {
  return <Screen title="Touchpad" />;
}

function Remote() {
  return <Screen title="Remote" />;
}

function Devices() {
  return <Screen title="Devices" />;
}

export function AppNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
          tabBarStyle: { backgroundColor: colors.surface },
          tabBarActiveTintColor: colors.accent,
          tabBarInactiveTintColor: colors.textMuted,
        }}>
        <Tab.Screen name="Touchpad" component={Touchpad} />
        <Tab.Screen name="Remote" component={Remote} />
        <Tab.Screen name="Devices" component={Devices} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  title: {
    color: colors.text,
    fontSize: 20,
  },
});
