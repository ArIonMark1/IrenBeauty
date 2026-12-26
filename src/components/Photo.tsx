import type { ComponentProps } from 'react'
import { photos, type PhotoName } from '../photos'

type Props = Omit<ComponentProps<'img'>, 'src' | 'srcSet' | 'width' | 'height' | 'sizes'> & {
  name: PhotoName
  alt: string
  /* Width of the photo as drawn on the page (before object-fit crops it): the browser picks the file by it */
  sizes: string
}

/* A content photo: the browser loads the smallest file that is sharp on this screen */
export default function Photo({ name, sizes, loading = 'lazy', ...rest }: Props) {
  const { src, srcSet, width, height } = photos[name]
  /* sizes and srcSet go before src, otherwise Safari may start loading src first */
  return <img {...rest} loading={loading} sizes={sizes} srcSet={srcSet} src={src} width={width} height={height} />
}
