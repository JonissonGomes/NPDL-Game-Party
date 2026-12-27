import React from 'react';
import Svg, {
  Circle,
  Ellipse,
  G,
  Path,
  Rect,
} from 'react-native-svg';

type MascotProps = {
  variant?: number;
  width?: number;
  height?: number;
};

const PALETTES = [
  ['#FF6939', '#FFB743'],
  ['#00B781', '#69E1AD'],
  ['#FFB900', '#FFE16D'],
  ['#5286F0', '#94C5FF'],
  ['#E64D91', '#FF9DC8'],
];

// Original flat illustrations used throughout the party interface.
export function PartyMascot({ variant = 0, width = 150, height = 125 }: MascotProps) {
  const index = Math.abs(variant) % PALETTES.length;
  const [body, accent] = PALETTES[index];
  const shapes = [
    'M20 137 L20 76 C20 58 33 47 49 49 C53 28 75 20 91 35 C110 18 134 30 140 49 C159 48 170 63 170 82 L170 137 Z',
    'M14 137 L68 30 Q76 17 88 30 L166 137 Z',
    'M20 137 L20 59 Q20 31 50 31 L130 31 Q160 31 160 59 L160 137 Z',
    'M18 137 L24 74 Q29 27 87 27 Q142 27 151 71 L165 137 Z',
    'M17 137 Q12 106 35 91 Q21 57 55 48 Q67 19 96 34 Q121 23 136 50 Q164 53 158 86 Q177 106 167 137 Z',
  ];
  return (
    <Svg width={width} height={height} viewBox="0 0 180 150" accessible={false}>
      <Path d={shapes[index]} fill={body} />
      {index === 1 ? (
        <G>
          <Path d="M51 48 L111 48 L119 59 L45 59 Z" fill="#FFF1DA" />
          <Path d="M45 59 L119 59 L126 68 L40 68 Z" fill="#F66C43" />
        </G>
      ) : (
        <G>
          <Path d="M52 39 Q82 20 114 35 L108 44 Q78 33 52 47 Z" fill={accent} />
          <Path d="M65 36 L72 42 M79 31 L86 39 M94 31 L101 39" stroke="#282238" strokeWidth={2.5} />
        </G>
      )}
      <Ellipse cx={66} cy={87} rx={17} ry={20} fill="#FFF9F1" />
      <Ellipse cx={108} cy={87} rx={17} ry={20} fill="#FFF9F1" />
      <Circle cx={70} cy={90} r={9} fill="#211C2B" />
      <Circle cx={112} cy={90} r={9} fill="#211C2B" />
      {index === 3 ? (
        <G stroke="#211C2B" strokeWidth={3} fill="none">
          <Rect x={46} y={69} width={39} height={35} rx={7} />
          <Rect x={89} y={69} width={39} height={35} rx={7} />
          <Path d="M85 80 Q87 77 89 80" />
        </G>
      ) : null}
      <Path d="M76 112 Q91 133 105 112 Z" fill="#211C2B" />
      <Path d="M85 112 L96 112 L96 117 Q90 121 85 117 Z" fill="#FFF9F1" />
      <Ellipse cx={43} cy={108} rx={8} ry={4} fill={accent} />
      <Ellipse cx={131} cy={108} rx={8} ry={4} fill={accent} />
    </Svg>
  );
}
