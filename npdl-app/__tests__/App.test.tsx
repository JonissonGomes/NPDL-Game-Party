import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import { LOADING_CYCLE_MS, LoadingScreen } from '../src/components/feedback/LoadingScreen';
import { useSettingsStore } from '../src/store/useSettingsStore';

jest.mock('../src/navigation/AppNavigator', () => ({
  AppNavigator: () => null,
}));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: ({ children }: { children: React.ReactNode }) => children,
}));

test('shows the loading faces before opening the game', async () => {
  jest.useFakeTimers();
  useSettingsStore.setState({ userReducedMotion: false });
  let tree!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(<App />);
  });
  expect(tree.root.findAllByType(LoadingScreen)).toHaveLength(1);
  await ReactTestRenderer.act(async () => {
    jest.advanceTimersByTime(LOADING_CYCLE_MS);
  });
  expect(tree.root.findAllByType(LoadingScreen)).toHaveLength(0);
  await ReactTestRenderer.act(async () => tree.unmount());
  jest.useRealTimers();
});
