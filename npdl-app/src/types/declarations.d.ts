declare module 'react-native-sound' {
  export default class Sound {
    static MAIN_BUNDLE: string;
    static setCategory(value: string, mixWithOthers?: boolean): void;
    constructor(
      filename: string,
      basePath?: string,
      onError?: (error: unknown) => void,
    );
    play(onEnd?: (success: boolean) => void): this;
    stop(callback?: () => void): this;
    release(): this;
    setVolume(value: number): this;
  }
}

