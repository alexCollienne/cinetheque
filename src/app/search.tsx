import { Link, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { ListToggles } from '../components/ListToggles';
import { Poster } from '../components/Poster';
import type { Movie } from '../library';
import { colors, fonts, radius } from '../theme';
import { searchMovies } from '../tmdb';

export default function SearchScreen() {
  const params = useLocalSearchParams<{ q?: string; hint?: string }>();
  const [query, setQuery] = useState(params.q ?? '');
  const [results, setResults] = useState<Movie[]>([]);
  const [error, setError] = useState(false);

  useEffect(() => {
    const q = query.trim();
    if (!q) return setResults([]);
    const timer = setTimeout(() => {
      searchMovies(q).then(
        (r) => (setResults(r), setError(false)),
        () => setError(true),
      );
    }, 350);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <View style={styles.container}>
      {params.hint && <Text style={styles.hint}>{params.hint}</Text>}
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Titre du film…"
        placeholderTextColor={colors.haze}
        autoFocus
        autoCorrect={false}
        returnKeyType="search"
        accessibilityLabel="Rechercher un film"
        style={styles.input}
      />
      {error && <Text style={styles.hint}>La recherche n'a pas abouti. Vérifie ta connexion et réessaie.</Text>}
      <FlatList
        data={results}
        keyExtractor={(m) => String(m.id)}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
        ListEmptyComponent={query.trim() && !error ? <Text style={styles.hint}>Aucun résultat.</Text> : undefined}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Link href={`/movie/${item.id}`} asChild>
              <Pressable style={styles.rowMain} accessibilityLabel={item.title}>
                <Poster path={item.poster} title={item.title} width={56} />
                <View style={styles.rowText}>
                  <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
                  {item.year && <Text style={styles.year}>{item.year}</Text>}
                </View>
              </Pressable>
            </Link>
            <ListToggles movie={item} compact />
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12, maxWidth: 760, width: '100%', alignSelf: 'center' },
  input: {
    backgroundColor: colors.deep,
    borderRadius: radius.field,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.white,
    outlineColor: colors.popcorn,
  },
  list: { paddingBottom: 32 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.line },
  rowMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14 },
  rowText: { flex: 1, gap: 2 },
  title: { fontFamily: fonts.medium, fontSize: 16, color: colors.white },
  year: { fontFamily: fonts.body, fontSize: 14, color: colors.haze },
  hint: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.haze },
});
