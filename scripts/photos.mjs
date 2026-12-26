/*
  Builds the site's WebP photos from the JPEG sources: `npm run photos`.
  Every photo gets up to three widths; src/photos.ts picks the files up by name.
  Encoding runs in the Chromium that Playwright already uses, so no image library is needed.
  After adding or replacing a JPEG, run it and commit src/assets/photos/.
*/
import { chromium } from '@playwright/test'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'

const OUT = 'src/assets/photos'
const WIDTHS = [480, 800, 1200]
const QUALITY = 0.8
/* small print must stay readable */
const TEXT_QUALITY = 0.88

const SOURCES = {
  hero: 'src/assets/hero_portrait.jpg',
  about: 'src/assets/master2.jpg',
  'about-detail': 'img_beauty/master_at_work.jpg',
  reviews: 'src/assets/reviews_portrait.jpg',
  skincare: 'img_beauty/skin_care.jpg',
  pmu: 'img_beauty/pmu_at_work.jpg',
  'microneedling-device': 'img_beauty/microneedling_device.jpg',
  'microneedling-result': 'img_beauty/microneedling_result.jpg',
  acne: 'img_beauty/acne_result.jpg',
  body: 'img_beauty/body_result.jpg',
  remover: 'img_beauty/pm_remover.jpg',
  'removal-result': 'img_beauty/pm_removal_result.jpg',
  'cert-pmu': 'src/assets/certificates/pmu.jpg',
  'cert-brow-artist': 'src/assets/certificates/brow-artist.jpg',
  'cert-microneedling': 'src/assets/certificates/microneedling.jpg',
  'cert-diamond': 'src/assets/certificates/diamond.jpg',
  'cert-study-space': 'src/assets/certificates/study-space.jpg',
}

const browser = await chromium.launch()
const page = await browser.newPage()
rmSync(OUT, { recursive: true, force: true })
mkdirSync(OUT, { recursive: true })

/* name -> size of the largest file */
const sizes = {}
for (const [name, file] of Object.entries(SOURCES)) {
  const source = readFileSync(file)
  const result = await page.evaluate(async ({ url, widths, quality }) => {
    const img = new Image()
    img.src = url
    await img.decode()
    const top = Math.min(img.naturalWidth, widths.at(-1))
    /* never enlarge, and skip a step that is almost the same as the largest one */
    const steps = [...widths.filter((w) => w < top * 0.9), top]
    return steps.map((width) => {
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = Math.round((img.naturalHeight * width) / img.naturalWidth)
      const ctx = canvas.getContext('2d')
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      return { width, height: canvas.height, data: canvas.toDataURL('image/webp', quality).split(',')[1] }
    })
  }, { url: `data:image/jpeg;base64,${source.toString('base64')}`, widths: WIDTHS, quality: name.startsWith('cert-') ? TEXT_QUALITY : QUALITY })

  const log = result.map(({ width, data }) => {
    const bytes = Buffer.from(data, 'base64')
    writeFileSync(`${OUT}/${name}-${width}.webp`, bytes)
    return `${width}: ${Math.round(bytes.length / 1024)} KB`
  })
  const { width, height } = result.at(-1)
  sizes[name] = { width, height }
  console.log(`${name.padEnd(22)} JPEG ${Math.round(source.length / 1024)} KB -> ${log.join(', ')}`)
}
writeFileSync(`${OUT}/sizes.json`, `${JSON.stringify(sizes, null, 2)}\n`)
await browser.close()
