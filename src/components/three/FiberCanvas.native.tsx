import React from 'react';
import { Canvas as NativeCanvas } from '@react-three/fiber/native';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber/native';
import type { ViewStyle } from 'react-native';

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
    <NativeCanvas
      style={style}
      camera={{ position: cameraPosition, fov, near: 0.08, far: 30 }}
      gl={{ antialias: true }}
    >
      {children}
    </NativeCanvas>
  );
}

export { useFrame, useThree, type ThreeEvent };
