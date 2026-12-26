import sizes from './assets/photos/sizes.json'

/*
  Content photos: WebP files named <photo>-<width>.webp, built from the JPEG sources by `npm run photos`.
  sizes.json holds the size of the largest file of each photo.
*/
export type PhotoName = keyof typeof sizes
export type PhotoFiles = { src: string; small: string; srcSet: string; width: number; height: number }

const urls = import.meta.glob<string>('./assets/photos/*.webp', { eager: true, query: '?url', import: 'default' })

const variants = new Map<string, { url: string; width: number }[]>()
for (const [path, url] of Object.entries(urls)) {
  const [, name, width] = /([^/]+)-(\d+)\.webp$/.exec(path)!
  variants.set(name, [...(variants.get(name) ?? []), { url, width: Number(width) }])
}

/* src: the largest file (zoom), small: the smallest one (blurred backgrounds) */
export const photos = Object.fromEntries(
  Object.entries(sizes).map(([name, size]) => {
    const files = variants.get(name)!.sort((a, b) => a.width - b.width)
    return [name, {
      ...size,
      src: files.at(-1)!.url,
      small: files[0].url,
      srcSet: files.map((f) => `${f.url} ${f.width}w`).join(', '),
    }]
  }),
) as Record<PhotoName, PhotoFiles>
