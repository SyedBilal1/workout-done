import React from 'react';
import { View, type ViewStyle } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { Canvas as NativeCanvas } from '@react-three/fiber/native';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber/native';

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
  let isFocused = true;
  try {
    // Only keep 1 active OpenGL ES context mounted at a time on Android
    // eslint-disable-next-line react-hooks/rules-of-hooks
    isFocused = useIsFocused();
  } catch {
    isFocused = true;
  }

  if (!isFocused) {
    return <View style={[{ flex: 1 }, style]} />;
  }

  return (
    <NativeCanvas
      style={style}
      camera={{ position: cameraPosition, fov, near: 0.08, far: 30 }}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
    >
      {children}
    </NativeCanvas>
  );
}

export { useFrame, useThree, type ThreeEvent };
