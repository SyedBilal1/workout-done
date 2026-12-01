import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/types';
import { BOOK_CATEGORIES, CURATED_BOOKS, type BookCategory } from '@/data/books';
import { NUTRIENT_DEFINITIONS } from '@/data/rda';
import { useAppTheme } from '@/theme/ThemeProvider';
import { RADII, TYPOGRAPHY } from '@/theme/tokens';
import { ScreenContainer } from '@/components/ScreenContainer';
import {
  Badge,
  GlassPanel,
  NeumorphicButton,
  NeumorphicCard,
  NeumorphicInset,
} from '@/components/NeumorphicUI';
import { BookCover } from '@/components/BookCover';
import { hapticSelection, openSafeExternalUrl } from '@/utils/feedback';

export function BooksScreen(): React.JSX.Element {
  const { theme } = useAppTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [selectedCategory, setSelectedCategory] = useState<'All' | BookCategory>('All');

  const books = useMemo(() => {
    if (selectedCategory === 'All') return CURATED_BOOKS;
    return CURATED_BOOKS.filter((b) => b.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <ScreenContainer>
      <View style={{ gap: 2 }}>
        <Text style={[TYPOGRAPHY.caption, { color: theme.accent }]}>
          VERIFIED OPEN LIBRARY EDITIONS & PUBLIC DOMAIN
        </Text>
        <Text style={[TYPOGRAPHY.h1, { color: theme.textPrimary }]}>
          Books & Evidence Library
        </Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 0 }}
        contentContainerStyle={styles.catRow}
      >
        {(['All', ...BOOK_CATEGORIES] as const).map((cat) => {
          const active = cat === selectedCategory;
          return (
            <Pressable
              key={cat}
              onPress={() => {
                void hapticSelection();
                setSelectedCategory(cat);
              }}
              style={[
                styles.catChip,
                {
                  backgroundColor: active ? theme.accent : theme.card,
                  borderColor: active ? theme.accent : theme.divider,
                },
              ]}
            >
              <Text
                style={[
                  TYPOGRAPHY.caption,
                  { color: active ? '#04130E' : theme.textSecondary, fontWeight: active ? '800' : '600' },
                ]}
              >
                {cat}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={{ gap: 12 }}>
        {books.map((book) => (
          <Pressable
            key={book.id}
            onPress={() => {
              void hapticSelection();
              navigation.navigate('BookDetail', { bookId: book.id });
            }}
          >
            <NeumorphicCard depth="sm">
              <View style={styles.bookRow}>
                <BookCover book={book} width={82} height={122} />
                <View style={styles.bookMeta}>
                  <View style={styles.badgeWrap}>
                    <Badge label={book.category} tone="cyan" />
                    {book.isPublicDomain ? <Badge label="Free Full Text" tone="emerald" /> : null}
                  </View>
                  <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary }]} numberOfLines={2}>
                    {book.title}
                  </Text>
                  <Text style={[TYPOGRAPHY.caption, { color: theme.accent }]}>
                    {book.author}
                  </Text>
                  <Text style={[TYPOGRAPHY.micro, { color: theme.textMuted }]}>
                    {book.pages} pages • ~{book.estimatedReadingHours}h read
                  </Text>
                  <Text
                    numberOfLines={2}
                    style={[TYPOGRAPHY.caption, { color: theme.textSecondary, marginTop: 2 }]}
                  >
                    {book.summary}
                  </Text>
                </View>
              </View>
            </NeumorphicCard>
          </Pressable>
        ))}
      </View>

      {/* Quick Micronutrient Science Guides */}
      <NeumorphicCard>
        <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary, marginBottom: 8 }]}>
          Learn: Micronutrient & Recovery Guides
        </Text>
        <View style={styles.nutrientGrid}>
          {NUTRIENT_DEFINITIONS.map((n) => (
            <Pressable
              key={n.key}
              onPress={() => {
                void hapticSelection();
                navigation.navigate('NutrientGuide', { nutrientKey: n.key });
              }}
              style={[styles.nutrientTile, { backgroundColor: theme.inset, borderColor: theme.divider }]}
            >
              <Text style={[TYPOGRAPHY.body, { color: theme.textPrimary, fontWeight: '700' }]}>
                {n.shortName}
              </Text>
              <Text style={[TYPOGRAPHY.micro, { color: theme.cyan }]}>Guide →</Text>
            </Pressable>
          ))}
        </View>
      </NeumorphicCard>
    </ScreenContainer>
  );
}

export function BookDetailScreen({
  route,
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'BookDetail'>): React.JSX.Element {
  const { theme } = useAppTheme();
  const book = CURATED_BOOKS.find((b) => b.id === route.params.bookId);

  if (!book) {
    return (
      <ScreenContainer padBottomForTabBar={false}>
        <NeumorphicButton label="← Back" onPress={() => navigation.goBack()} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer padBottomForTabBar={false}>
      <View style={styles.topBar}>
        <NeumorphicButton
          label="← Library"
          variant="secondary"
          compact
          onPress={() => navigation.goBack()}
        />
        <Badge label={book.category} tone="cyan" />
      </View>

      <GlassPanel>
        <View style={styles.bookRow}>
          <BookCover book={book} width={104} height={154} />
          <View style={styles.bookMeta}>
            {book.isPublicDomain ? <Badge label="Public Domain Edition" tone="emerald" /> : null}
            <Text style={[TYPOGRAPHY.h2, { color: theme.textPrimary }]}>{book.title}</Text>
            <Text style={[TYPOGRAPHY.body, { color: theme.accent, fontWeight: '700' }]}>
              {book.author}
            </Text>
            <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
              {book.pages} pages • ~{book.estimatedReadingHours} hours reading time
            </Text>
            {book.isbn13 ? (
              <Text style={[TYPOGRAPHY.micro, { color: theme.textMuted }]}>
                ISBN-13: {book.isbn13}
              </Text>
            ) : null}
          </View>
        </View>

        <Text style={[TYPOGRAPHY.body, { color: theme.textSecondary, marginTop: 12 }]}>
          {book.summary}
        </Text>

        <NeumorphicButton
          label={book.externalActionLabel}
          onPress={() => {
            void openSafeExternalUrl(book.externalUrl);
          }}
          style={{ marginTop: 14 }}
        />
      </GlassPanel>

      <NeumorphicCard>
        <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary, marginBottom: 8 }]}>
          Evidence-Based Key Takeaways
        </Text>
        <View style={{ gap: 8 }}>
          {book.keyTakeaways.map((pt, i) => (
            <NeumorphicInset key={i}>
              <Text style={[TYPOGRAPHY.body, { color: theme.textPrimary }]}>
                <Text style={{ color: theme.accent, fontWeight: '800' }}>{i + 1}. </Text>
                {pt}
              </Text>
            </NeumorphicInset>
          ))}
        </View>
      </NeumorphicCard>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  catRow: {
    gap: 8,
    paddingVertical: 4,
  },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  bookRow: {
    flexDirection: 'row',
    gap: 12,
  },
  bookMeta: {
    flex: 1,
    gap: 4,
  },
  badgeWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  nutrientGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  nutrientTile: {
    width: '48%',
    flexGrow: 1,
    padding: 12,
    borderRadius: RADII.md,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
