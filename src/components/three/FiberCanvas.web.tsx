import React from 'react';
import { Canvas as WebCanvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { StyleSheet, View, type ViewStyle } from 'react-native';

export interface UnifiedCanvasProps {
  children: React.ReactNode;
  style?: ViewStyle;
  cameraPosition?: [number, number, number];
  fov?: number;
}

export function Unified3DCanvas({
  children,
  style,
  cameraPosition = [1.8, 1.35, 2.2],
  fov = 42,
}: UnifiedCanvasProps): React.JSX.Element {
  return (
    <View style={[styles.wrap, style]}>
      <WebCanvas
        dpr={[1, 2]}
        camera={{ position: cameraPosition, fov, near: 0.08, far: 30 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        {children}
      </WebCanvas>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, overflow: 'hidden' },
});

export { useFrame, useThree, type ThreeEvent };
