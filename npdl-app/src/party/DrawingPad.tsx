import React, { useMemo, useRef, useState } from 'react';
import { PanResponder, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

export function DrawingPad() {
  const [paths, setPaths] = useState<string[]>([]);
  const pathsRef = useRef<string[]>([]);
  const responder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderGrant: (event) => {
      const { locationX: x, locationY: y } = event.nativeEvent;
      pathsRef.current = [...pathsRef.current, `M ${x} ${y}`];
      setPaths([...pathsRef.current]);
    },
    onPanResponderMove: (event) => {
      const { locationX: x, locationY: y } = event.nativeEvent;
      const next = [...pathsRef.current];
      if (!next.length) return;
      next[next.length - 1] += ` L ${x} ${y}`;
      pathsRef.current = next;
      setPaths(next);
    },
  }), []);
  return (
    <View style={styles.pad} {...responder.panHandlers} collapsable={false}>
      <Svg width="100%" height="100%" pointerEvents="none">
        {paths.map((d, i) => <Path key={i} d={d} stroke="#242032" strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { height: 220, width: '100%', backgroundColor: '#fff', borderRadius: 20, overflow: 'hidden' },
});
