import type { ConfigContext, ExpoConfig } from 'expo/config';

// EXPO_BASE_URL is set by the GitHub Pages build (served under /<repo>).
export default ({ config }: ConfigContext): ExpoConfig => ({
  ...(config as ExpoConfig),
  experiments: { ...config.experiments, baseUrl: process.env.EXPO_BASE_URL },
});
