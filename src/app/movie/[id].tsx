import { Image } from 'expo-image';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ListToggles } from '../../components/ListToggles';
import { Poster } from '../../components/Poster';
import { TrailerCard } from '../../components/TrailerCard';
import { colors, fonts } from '../../theme';
import { getMovie, imageUrl, type MovieDetails, pickTrailer, toMovie } from '../../tmdb';

export default function MovieScreen() {
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const [details, setDetails] = useState<MovieDetails | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    getMovie(id).then(setDetails, () => setError(true));
  }, [id]);

  if (error) return <Text style={styles.message}>Impossible de charger ce film.</Text>;
  if (!details) return <ActivityIndicator style={styles.message} color={colors.red} />;

  const movie = toMovie(details);
  const meta = [movie.year, details.runtime ? `${details.runtime} min` : null, ...details.genres.map((g) => g.name)];

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: movie.title }} />
      {details.backdrop_path && (
        <Image source={imageUrl(details.backdrop_path, 'w780')} style={styles.backdrop} contentFit="cover" />
      )}
      <View style={styles.head}>
        <Poster path={movie.poster} title={movie.title} width={110} />
        <View style={styles.headText}>
          <Text style={styles.title}>{movie.title}</Text>
          <Text style={styles.meta}>{meta.filter(Boolean).join(' · ')}</Text>
        </View>
      </View>
      <ListToggles movie={movie} />
      {!!details.overview && <Text style={styles.overview}>{details.overview}</Text>}
      <TrailerCard movie={movie} videoKey={pickTrailer(details.videos.results)} showTitle={false} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 18, maxWidth: 800, width: '100%', alignSelf: 'center' },
  backdrop: { width: '100%', aspectRatio: 16 / 9, borderWidth: 2, borderColor: colors.ink },
  head: { flexDirection: 'row', gap: 16, alignItems: 'flex-end' },
  headText: { flex: 1, gap: 6 },
  title: { fontFamily: fonts.title, fontSize: 38, lineHeight: 40, color: colors.ink },
  meta: { fontFamily: fonts.body, fontSize: 13, color: colors.muted },
  overview: { fontFamily: fonts.body, fontSize: 15, lineHeight: 23, color: colors.ink },
  message: { margin: 32, fontFamily: fonts.body, color: colors.muted, textAlign: 'center' },
});
