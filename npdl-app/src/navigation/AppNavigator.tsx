import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { CustomCardsScreen } from '../screens/CustomCardsScreen';
import { HistoryScreen } from '../screens/HistoryScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { HowToPlayScreen } from '../screens/HowToPlayScreen';
import { PlayersSetupScreen } from '../screens/PlayersSetupScreen';
import { RulesSetupScreen } from '../screens/RulesSetupScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { ShopScreen } from '../screens/ShopScreen';
import { CollectionScreen } from '../screens/CollectionScreen';
import { PartyGamesScreen } from '../screens/PartyGamesScreen';
import { ThemesSetupScreen } from '../screens/ThemesSetupScreen';
import { GameSessionScreen } from '../screens/game/GameSessionScreen';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}>
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="HowToPlay" component={HowToPlayScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
        <Stack.Screen name="Shop" component={ShopScreen} />
        <Stack.Screen name="Collection" component={CollectionScreen} />
        <Stack.Screen name="PartyGames" component={PartyGamesScreen} />
        <Stack.Screen name="History" component={HistoryScreen} />
        <Stack.Screen name="PlayersSetup" component={PlayersSetupScreen} />
        <Stack.Screen name="ThemesSetup" component={ThemesSetupScreen} />
        <Stack.Screen name="CustomCards" component={CustomCardsScreen} />
        <Stack.Screen name="RulesSetup" component={RulesSetupScreen} />
        <Stack.Screen
          name="GameSession"
          component={GameSessionScreen}
          options={{ gestureEnabled: false }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

