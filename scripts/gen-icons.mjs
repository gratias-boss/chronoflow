/*
  Génère des icônes PWA depuis public/chrono-logo.svg
  Sorties:
    - public/pwa-192x192.png
    - public/pwa-512x512.png
*/
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

async function ensureSharp() {
  try {
    const sharp = (await import('sharp')).default
    return sharp
  } catch (e) {
    console.error('\n[ChronoFlow] Le module "sharp" est requis pour générer les icônes.')
    console.error('Installez-le puis relancez:\n  npm i -D sharp\n  npm run pwa:icons\n')
    process.exitCode = 1
    return null
  }
}

async function generate() {
  const sharp = await ensureSharp()
  if (!sharp) return

  const projectRoot = resolve(__dirname, '..')
  const publicDir = resolve(projectRoot, 'public')
  const srcSvg = resolve(publicDir, 'chrono-logo.svg')

  const targets = [
    { size: 192, out: resolve(publicDir, 'pwa-192x192.png') },
    { size: 512, out: resolve(publicDir, 'pwa-512x512.png') },
  ]

  // Vérifier source
  let svg
  try {
    svg = await readFile(srcSvg)
  } catch (e) {
    console.error(`[ChronoFlow] Fichier introuvable: ${srcSvg}`)
    process.exitCode = 1
    return
  }

  // S'assurer que public/ existe (au cas où)
  await mkdir(publicDir, { recursive: true })

  for (const t of targets) {
    const { size, out } = t
    // Rendu sur fond transparent avec canvas carré
    const png = await sharp(svg)
      .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png({ compressionLevel: 9 })
      .toBuffer()

    await writeFile(out, png)
    console.log(`[ChronoFlow] Généré: ${out}`)
  }

  console.log('\n[ChronoFlow] Icônes PWA générées avec succès.')
}

generate().catch((e) => {
  console.error('[ChronoFlow] Erreur génération icônes:', e)
  process.exitCode = 1
})
