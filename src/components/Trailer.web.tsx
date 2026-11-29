import { StyleSheet, View } from 'react-native';

import { radius } from '../theme';
import { embedUrl } from './trailerUrl';

// Safari blocks autoplay with sound when the tap happened outside the YouTube iframe,
// so on web the player shows right away and the user's tap lands on YouTube's own play button.
export function Trailer({ videoKey, title }: { videoKey: string; title: string }) {
  return (
    <View style={styles.frame}>
      <iframe
        src={embedUrl(videoKey, false)}
        loading="lazy"
        title={`Bande-annonce : ${title}`}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        style={{ border: 0, width: '100%', height: '100%' }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { width: '100%', aspectRatio: 16 / 9, backgroundColor: '#000', borderRadius: radius.poster, overflow: 'hidden' },
});
