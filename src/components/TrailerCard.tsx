import Feather from '@expo/vector-icons/Feather';
import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Movie } from '../library';
import { colors, fonts } from '../theme';
import { getTrailer } from '../tmdb';
import { Trailer } from './Trailer';
import { thumbnailUrl } from './trailerUrl';

/** Thumbnail that turns into the player on tap; `videoKey` skips the TMDB lookup when already known. */
export function TrailerCard({ movie, videoKey, showTitle = true }: { movie: Movie; videoKey?: string | null; showTitle?: boolean }) {
  const [key, setKey] = useState<string | null | undefined>(videoKey);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (videoKey === undefined) getTrailer(movie.id).then(setKey, () => setKey(null));
  }, [movie.id, videoKey]);

  return (
    <View style={styles.card}>
      {showTitle && (
        <Link href={`/movie/${movie.id}`} style={styles.title}>
          {movie.title}
          {movie.year ? <Text style={styles.year}>  {movie.year}</Text> : null}
        </Link>
      )}
      {key === null && <Text style={styles.none}>Pas de bande-annonce disponible.</Text>}
      {key && playing && <Trailer videoKey={key} title={movie.title} />}
      {key && !playing && (
        <Pressable onPress={() => setPlaying(true)} accessibilityLabel={`Lire la bande-annonce : ${movie.title}`}>
          <Image source={thumbnailUrl(key)} style={styles.thumb} contentFit="cover" />
          <View style={styles.play}>
            <Feather name="play" size={28} color={colors.paper} />
          </View>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: 8 },
  title: { fontFamily: fonts.title, fontSize: 26, color: colors.ink },
  year: { fontFamily: fonts.body, fontSize: 14, color: colors.muted },
  none: { fontFamily: fonts.body, fontSize: 14, color: colors.muted },
  thumb: { width: '100%', aspectRatio: 16 / 9, borderWidth: 2, borderColor: colors.ink, backgroundColor: colors.ink },
  play: {
    position: 'absolute',
    alignSelf: 'center',
    top: '50%',
    marginTop: -32,
    width: 64,
    height: 64,
    backgroundColor: colors.red,
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 4,
  },
});
