import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';

import { radius } from '../theme';
import { embedUrl } from './trailerUrl';

// YouTube refuses embeds without a referrer (error 153), so the iframe is served from an https base URL.
const html = (key: string) =>
  `<html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head>` +
  `<body style="margin:0;background:#000"><iframe src="${embedUrl(key, true)}" style="border:0;width:100vw;height:100vh" ` +
  `allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></body></html>`;

export function Trailer({ videoKey }: { videoKey: string; title: string }) {
  return (
    <View style={styles.frame}>
      <WebView
        source={{ html: html(videoKey), baseUrl: 'https://alexcollienne.github.io' }}
        allowsInlineMediaPlayback
        allowsFullscreenVideo
        mediaPlaybackRequiresUserAction={false}
        style={styles.web}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { width: '100%', aspectRatio: 16 / 9, backgroundColor: '#000', borderRadius: radius.poster, overflow: 'hidden' },
  web: { backgroundColor: '#000' },
});
