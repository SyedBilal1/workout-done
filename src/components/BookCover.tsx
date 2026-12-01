import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import type { CuratedBook } from '@/data/books';
import { RADII, TYPOGRAPHY } from '@/theme/tokens';

export function BookCover({
  book,
  width = 86,
  height = 126,
}: {
  book: CuratedBook;
  width?: number;
  height?: number;
}): React.JSX.Element {
  const [failed, setFailed] = useState(!book.coverUrl);

  if (!failed && book.coverUrl) {
    return (
      <View style={[styles.frame, { width, height }]}>
        <Image
          source={{ uri: book.coverUrl }}
          style={{ width, height }}
          contentFit="cover"
          cachePolicy="disk"
          transition={180}
          onError={() => setFailed(true)}
        />
      </View>
    );
  }

  return (
    <View style={[styles.frame, { width, height }]}>
      <Svg width={width} height={height} viewBox="0 0 100 146">
        <Defs>
          <LinearGradient id={`grad-${book.id}`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor="#1E293B" />
            <Stop offset="100%" stopColor="#0B0F19" />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100" height="146" rx="10" fill={`url(#grad-${book.id})`} />
        <Rect x="0" y="0" width="9" height="146" fill={book.accentColor} opacity={0.9} />
        <Path
          d="M 24 30 H 84 M 24 38 H 64"
          stroke={book.accentColor}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <Rect
          x="22"
          y="108"
          width="62"
          height="20"
          rx="5"
          fill="none"
          stroke={book.accentColor}
          strokeWidth="1.2"
          opacity={0.7}
        />
      </Svg>
      <View style={styles.fallbackTextOverlay} pointerEvents="none">
        <Text numberOfLines={3} style={styles.fallbackTitle}>
          {book.title}
        </Text>
        <Text numberOfLines={1} style={[styles.fallbackAuthor, { color: book.accentColor }]}>
          {book.author}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    borderRadius: RADII.sm,
    overflow: 'hidden',
    backgroundColor: '#141B2D',
  },
  fallbackTextOverlay: {
    ...StyleSheet.absoluteFill,
    paddingLeft: 14,
    paddingRight: 8,
    paddingTop: 34,
    paddingBottom: 10,
    justifyContent: 'space-between',
  },
  fallbackTitle: {
    ...TYPOGRAPHY.micro,
    fontSize: 10,
    lineHeight: 13,
    color: '#F8FAFC',
    fontWeight: '800',
  },
  fallbackAuthor: {
    fontSize: 8.5,
    fontWeight: '700',
  },
});
