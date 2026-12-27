/* eslint-env jest */
jest.mock('@op-engineering/op-sqlite', () => {
  const mockDb = {
    execute: jest.fn(async () => ({ rows: [] })),
    transaction: jest.fn(async (fn) => {
      await fn({ execute: jest.fn(async () => ({ rows: [] })) });
    }),
  };
  return {
    open: jest.fn(() => mockDb),
  };
});

jest.mock('react-native-sound', () => {
  class MockSound {
    static MAIN_BUNDLE = 'MAIN_BUNDLE';
    static setCategory = jest.fn();
    play = jest.fn();
    stop = jest.fn((cb) => cb && cb());
    release = jest.fn();
  }
  return MockSound;
});

jest.mock('react-native-haptic-feedback', () => ({
  trigger: jest.fn(),
}));

jest.mock('@sayem314/react-native-keep-awake', () => () => null);

jest.mock('react-native-screens', () => ({
  enableScreens: jest.fn(),
  ScreenContainer: ({ children }) => children,
  Screen: ({ children }) => children,
  NativeScreen: ({ children }) => children,
  NativeScreenContainer: ({ children }) => children,
  ScreenStack: ({ children }) => children,
  ScreenStackHeaderConfig: () => null,
}));

jest.mock('react-native-svg', () => {
  const React = require('react');
  const { View } = require('react-native');
  const Mock = (props) => React.createElement(View, props, props.children);
  return {
    __esModule: true,
    default: Mock,
    Svg: Mock,
    Circle: Mock,
    Defs: Mock,
    G: Mock,
    Path: Mock,
    Pattern: Mock,
    Rect: Mock,
  };
});

