import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { FormatBadges } from '../../components/FormatBadges';
import { ListToggles } from '../../components/ListToggles';
import { Poster } from '../../components/Poster';
import { TrailerCard } from '../../components/TrailerCard';
import { formatDay, frenchPhysicalReleases } from '../../releases';
import { colors, fonts, radius } from '../../theme';
import { getMovie, imageUrl, type MovieDetails, pickTrailer, toMovie } from '../../tmdb';

const duration = (min: number) => `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')}`;

export default function MovieScreen() {
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const [details, setDetails] = useState<MovieDetails | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    getMovie(id).then(setDetails, () => setError(true));
  }, [id]);

  if (error) return <Text style={styles.message}>Ce film n'a pas pu être chargé. Vérifie ta connexion puis reviens en arrière.</Text>;
  if (!details) return <ActivityIndicator style={styles.message} color={colors.popcorn} />;

  const movie = toMovie(details);
  const videoReleases = frenchPhysicalReleases(details.release_dates);
  const facts = [movie.year, details.runtime ? duration(details.runtime) : null].filter(Boolean).join(', ');

  return (
    <ScrollView contentContainerStyle={styles.page}>
      {details.backdrop_path && (
        <Image source={imageUrl(details.backdrop_path, 'w1280')} style={styles.backdrop} contentFit="cover" />
      )}
      <View style={styles.content}>
        <View style={[styles.head, details.backdrop_path && styles.headOverlap]}>
          <Poster path={movie.poster} title={movie.title} width={112} />
          <View style={styles.headText}>
            <Text style={styles.title}>{movie.title}</Text>
            {!!facts && <Text style={styles.facts}>{facts}</Text>}
          </View>
        </View>
        <ListToggles movie={movie} />
        {details.genres.length > 0 && (
          <View style={styles.genres}>
            {details.genres.map((g) => (
              <Text key={g.id} style={styles.genre}>{g.name}</Text>
            ))}
          </View>
        )}
        {!!details.overview && <Text style={styles.overview}>{details.overview}</Text>}
        {videoReleases.length > 0 && (
          <View style={styles.releases}>
            <Text style={styles.section}>Sortie vidéo en France</Text>
            {videoReleases.map((r) => (
              <View key={r.date} style={styles.release}>
                <Text style={styles.releaseDate}>{formatDay(r.date, true)}</Text>
                <FormatBadges release={r} />
              </View>
            ))}
          </View>
        )}
        <Text style={styles.section}>Bande-annonce</Text>
        <TrailerCard movie={movie} videoKey={pickTrailer(details.videos.results)} showTitle={false} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { paddingBottom: 40 },
  backdrop: { width: '100%', maxWidth: 1100, alignSelf: 'center', aspectRatio: 16 / 9, maxHeight: 420 },
  content: { padding: 16, gap: 20, maxWidth: 760, width: '100%', alignSelf: 'center' },
  head: { flexDirection: 'row', gap: 16, alignItems: 'flex-end' },
  headOverlap: { marginTop: -64 },
  headText: { flex: 1, gap: 6, paddingBottom: 4 },
  title: { fontFamily: fonts.display, fontSize: 24, lineHeight: 30, color: colors.white },
  facts: { fontFamily: fonts.medium, fontSize: 15, color: colors.haze },
  genres: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  genre: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.haze,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  overview: { fontFamily: fonts.body, fontSize: 16, lineHeight: 25, color: colors.white },
  releases: { gap: 12 },
  release: { gap: 6 },
  releaseDate: { fontFamily: fonts.medium, fontSize: 15, color: colors.white },
  section: { fontFamily: fonts.display, fontSize: 16, color: colors.white, marginTop: 8 },
  message: { margin: 32, fontFamily: fonts.body, fontSize: 16, color: colors.haze, textAlign: 'center' },
});
