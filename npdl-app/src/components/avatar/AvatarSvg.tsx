import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import type { AvatarConfig } from '../../engine/types';

interface AvatarSvgProps {
  config: AvatarConfig;
  size?: number;
  ringColor?: string;
}

export function AvatarSvg({ config, size = 56, ringColor }: AvatarSvgProps) {
  const { bg, skin, hair, clothes, hairStyle, hasMustache, hasGlasses } = config;

  return (
    <View
      style={[
        styles.wrapper,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: ringColor ? 4 : 0,
          borderColor: ringColor ?? 'transparent',
        },
      ]}>
      <Svg width="100%" height="100%" viewBox="0 0 100 100">
        <Rect width="100" height="100" fill={bg} />
        {hairStyle === 1 ? (
          <Path
            d="M24 40Q26 10 52 12Q80 14 78 48Q90 66 80 92H62V40Z"
            fill={hair}
          />
        ) : null}
        {hairStyle === 2 ? <Circle cx="66" cy="15" r="11" fill={hair} /> : null}

        <Path d="M18 100L38 72H64L84 100Z" fill={clothes} />
        <Path d="M42 60h18v20l-9 9-9-9z" fill={skin} />
        <Rect x="30" y="20" width="42" height="52" rx="19" fill={skin} />
        <Path
          d="M51 20h2a19 19 0 0 1 19 19v14a19 19 0 0 1-19 19h-2zM51 80v9l9-9V70z"
          fill="#e0453c"
          opacity={0.2}
        />

        {hairStyle === 0 ? (
          <Path
            d="M30 42v-8h5v14zM72 42v-8h-5v14zM45 20q4-9 15-5l-4 7z"
            fill={hair}
          />
        ) : hairStyle === 3 ? (
          <Path
            d="M29 40V26Q34 10 62 12L74 8V40h-6V30H29z"
            fill={hair}
          />
        ) : (
          <Path
            d="M29 46V32Q33 17 51 17T73 34V46h-6V33H36v13z"
            fill={hair}
          />
        )}

        <Path d="M36 36h11v3H36zM56 36h11v3H56z" fill="#1f1233" />
        <Circle cx="42" cy="44" r="2" fill="#1f1233" />
        <Circle cx="61" cy="44" r="2" fill="#1f1233" />
        <Circle cx="38" cy="54" r="4" fill="#ff7b80" opacity={0.4} />
        <Circle cx="65" cy="54" r="4" fill="#ff7b80" opacity={0.4} />
        <Rect x="48" y="38" width="7" height="19" rx="3" fill="#f27c6f" />

        {hasMustache ? (
          <Path
            d="M51 58Q42 56 37 66Q46 68 51 62Q56 68 66 66Q60 56 51 58Z"
            fill={hair}
          />
        ) : (
          <Path d="M45 62q6-3 12 0q-6 6-12 0z" fill="#d94b5c" />
        )}

        {hasGlasses ? (
          <G fill="none" stroke="#1f1233" strokeWidth={2}>
            <Circle cx="42" cy="44" r="7" />
            <Circle cx="61" cy="44" r="7" />
            <Path d="M49 44h5" />
          </G>
        ) : null}

        {hasMustache ? (
          <Path d="M39 77l12 6 12-6v12l-12-6-12 6z" fill="#9a83d6" />
        ) : null}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    overflow: 'hidden',
  },
});

