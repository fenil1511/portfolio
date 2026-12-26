import wallpaperImg from '../assets/wallpaper.jpg'

export const WALLPAPER_STORAGE_KEY = 'fenil-portfolio-wallpaper'

export const WALLPAPERS = [
  {
    id: 'obsidian-waves',
    name: 'Obsidian Waves',
    description: 'Deep charcoal with subtle flowing indigo highlights',
    image: wallpaperImg,
    background:
      'radial-gradient(ellipse at 20% 20%, rgba(49, 46, 129, 0.28) 0%, #0e111a 52%, #090b10 100%)',
    overlayOpacity: '0.46',
    swatch: 'linear-gradient(135deg, #090b10 0%, #1e1b4b 58%, #0e111a 100%)',
  },
  {
    id: 'charcoal-mesh',
    name: 'Charcoal Mesh',
    description: 'Minimal dark charcoal with soft mesh gradient',
    image: null,
    background: [
      'radial-gradient(at 18% 22%, rgba(56, 189, 248, 0.11) 0px, transparent 52%)',
      'radial-gradient(at 82% 28%, rgba(99, 102, 241, 0.14) 0px, transparent 54%)',
      'radial-gradient(at 52% 84%, rgba(76, 29, 149, 0.14) 0px, transparent 58%)',
      'linear-gradient(160deg, #0e111a 0%, #090b10 55%, #07090e 100%)',
    ].join(', '),
    overlayOpacity: '0.28',
    swatch: 'linear-gradient(135deg, #0e111a 0%, #172033 52%, #090b10 100%)',
  },
  {
    id: 'midnight-peak',
    name: 'Midnight Peak',
    description: 'Dark mountain-inspired gradient with restrained violet light',
    image: null,
    background: [
      'radial-gradient(ellipse 75% 48% at 50% 18%, rgba(109, 40, 217, 0.2) 0%, transparent 65%)',
      'radial-gradient(ellipse 50% 35% at 78% 12%, rgba(56, 189, 248, 0.08) 0%, transparent 60%)',
      'linear-gradient(180deg, #0e111a 0%, #121226 42%, #0a0c14 76%, #090b10 100%)',
    ].join(', '),
    showPeaks: true,
    overlayOpacity: '0.32',
    swatch: 'linear-gradient(180deg, #1b1734 0%, #0e111a 60%, #090b10 100%)',
  },
]

export const DEFAULT_WALLPAPER_ID = WALLPAPERS[0].id

export function getWallpaperById(id) {
  return WALLPAPERS.find((wp) => wp.id === id) ?? WALLPAPERS[0]
}
