export const embedUrl = (key: string, autoplay: boolean) =>
  `https://www.youtube-nocookie.com/embed/${key}?playsinline=1&rel=0${autoplay ? '&autoplay=1' : ''}`;
export const thumbnailUrl = (key: string) => `https://i.ytimg.com/vi/${key}/hqdefault.jpg`;
