import type { Category, Season } from '../types';

export const SEASONS: Season[] = [
  {
    id: 'season-summer',
    slug: 'summer',
    name: 'Summer Collection',
    shortName: 'Summer',
    tagline: 'Light, fresh, breathable and casual.',
    description:
      'Airy organic cottons, stone-washed linens, and effortless relaxed silhouettes engineered to stay crisp through warm Indian days.',
    themeLabel: 'BREATHABLE ESSENTIALS',
    accentHex: '#D6C2A5',
    bgTintHex: '#F7F3EC',
    heroImage: `${import.meta.env.BASE_URL}images/season-summer.jpg`,
    cardImage: `${import.meta.env.BASE_URL}images/season-summer.jpg`,
    highlights: ['100% Organic Cotton & Linen', 'Moisture-Wicking Weaves', 'Relaxed All-Day Fits'],
    fabricFocus: 'Linen · Supima Cotton · Poplin',
  },
  {
    id: 'season-winter',
    slug: 'winter',
    name: 'Winter Collection',
    shortName: 'Winter',
    tagline: 'Warm, cozy, layered and fashionable.',
    description:
      'Heavyweight brushed fleece, structured wool blends, and refined streetwear layering designed for crisp mornings and city nights.',
    themeLabel: 'LAYERED WARMTH',
    accentHex: '#8C7A65',
    bgTintHex: '#F0ECE6',
    heroImage: `${import.meta.env.BASE_URL}images/season-winter.jpg`,
    cardImage: `${import.meta.env.BASE_URL}images/season-winter.jpg`,
    highlights: ['380+ GSM Brushed Fleece', 'Merino & Wool Blends', 'Modular Layering Cuts'],
    fabricFocus: 'Heavy Fleece · Merino · Melton Wool',
  },
  {
    id: 'season-rainy',
    slug: 'rainy',
    name: 'Rainy Collection',
    shortName: 'Rainy',
    tagline: 'Waterproof, practical, protective and stylish.',
    description:
      'Seam-sealed matte shells, quick-dry technical bottoms, and minimalist waterproof footwear crafted for monsoon commutes.',
    themeLabel: 'ALL-WEATHER PROTECTION',
    accentHex: '#4A5550',
    bgTintHex: '#EBEEEC',
    heroImage: `${import.meta.env.BASE_URL}images/season-rainy.jpg`,
    cardImage: `${import.meta.env.BASE_URL}images/season-rainy.jpg`,
    highlights: ['10,000mm Waterproof Rating', 'Taped Seams & Storm Flaps', 'Quick-Dry Breathable Lining'],
    fabricFocus: '3L PU Shell · Ripstop Nylon · Vulcanized Rubber',
  },
];

export const INITIAL_CATEGORIES: Category[] = [
  // Summer (5)
  {
    id: 'cat-sum-tshirts',
    seasonSlug: 'summer',
    slug: 't-shirts',
    name: 'T-Shirts',
    description: 'Supima and organic cotton tees built for effortless breathability and everyday drape.',
    image: `${import.meta.env.BASE_URL}images/prod-summer-tshirt.jpg`,
  },
  {
    id: 'cat-sum-shirts',
    seasonSlug: 'summer',
    slug: 'shirts',
    name: 'Shirts',
    description: 'Relaxed linen, resort-collar, and crisp poplin shirts crafted for warm weather.',
    image: `${import.meta.env.BASE_URL}images/prod-summer-shirt.jpg`,
  },
  {
    id: 'cat-sum-shorts',
    seasonSlug: 'summer',
    slug: 'shorts',
    name: 'Shorts',
    description: 'Tailored chino and airy drawstring linen shorts for weekend comfort.',
    image: `${import.meta.env.BASE_URL}images/prod-summer-shorts.jpg`,
  },
  {
    id: 'cat-sum-trousers',
    seasonSlug: 'summer',
    slug: 'summer-trousers',
    name: 'Summer Trousers',
    description: 'Lightweight wide-leg and pleated trousers that move cleanly through humidity.',
    image: `${import.meta.env.BASE_URL}images/prod-summer-trousers.jpg`,
  },
  {
    id: 'cat-sum-cotton',
    seasonSlug: 'summer',
    slug: 'cotton-wear',
    name: 'Cotton Wear',
    description: 'Minimalist co-ords, kurtas, and breezy lounge silhouettes in pure combed cotton.',
    image: `${import.meta.env.BASE_URL}images/prod-summer-cotton.jpg`,
  },

  // Winter (5)
  {
    id: 'cat-win-hoodies',
    seasonSlug: 'winter',
    slug: 'hoodies',
    name: 'Hoodies',
    description: 'Heavyweight 420 GSM boxy and zip hoodies in warm neutral palettes.',
    image: `${import.meta.env.BASE_URL}images/prod-winter-hoodie.jpg`,
  },
  {
    id: 'cat-win-jackets',
    seasonSlug: 'winter',
    slug: 'jackets',
    name: 'Jackets',
    description: 'Architectural wool overcoats, insulated puffers, and minimalist bombers.',
    image: `${import.meta.env.BASE_URL}images/prod-winter-jacket.jpg`,
  },
  {
    id: 'cat-win-sweatshirts',
    seasonSlug: 'winter',
    slug: 'sweatshirts',
    name: 'Sweatshirts',
    description: 'Structured French terry and fleece crewnecks refined for everyday layering.',
    image: `${import.meta.env.BASE_URL}images/prod-winter-sweatshirt.jpg`,
  },
  {
    id: 'cat-win-trousers',
    seasonSlug: 'winter',
    slug: 'winter-trousers',
    name: 'Winter Trousers',
    description: 'Brushed wool-blend, heavyweight twill, and lined cargo trousers for cold days.',
    image: `${import.meta.env.BASE_URL}images/prod-winter-trousers.jpg`,
  },
  {
    id: 'cat-win-sweaters',
    seasonSlug: 'winter',
    slug: 'sweaters',
    name: 'Sweaters',
    description: 'Soft merino turtlenecks, ribbed crewnecks, and textured knitwear essentials.',
    image: `${import.meta.env.BASE_URL}images/prod-winter-sweater.jpg`,
  },

  // Rainy (5)
  {
    id: 'cat-rai-jackets',
    seasonSlug: 'rainy',
    slug: 'rain-jackets',
    name: 'Rain Jackets',
    description: 'Packable hooded shells and technical parkas with taped seams and matte finishes.',
    image: `${import.meta.env.BASE_URL}images/prod-rainy-jacket.jpg`,
  },
  {
    id: 'cat-rai-raincoats',
    seasonSlug: 'rainy',
    slug: 'raincoats',
    name: 'Raincoats',
    description: 'Longline architectural rain trenches and storm coats built for heavy monsoons.',
    image: `${import.meta.env.BASE_URL}images/prod-rainy-raincoat.jpg`,
  },
  {
    id: 'cat-rai-pants',
    seasonSlug: 'rainy',
    slug: 'waterproof-pants',
    name: 'Waterproof Pants',
    description: 'DWR-coated commuter joggers and seam-sealed over-trousers for wet streets.',
    image: `${import.meta.env.BASE_URL}images/prod-rainy-pants.jpg`,
  },
  {
    id: 'cat-rai-shoes',
    seasonSlug: 'rainy',
    slug: 'waterproof-shoes',
    name: 'Waterproof Shoes',
    description: 'Minimalist matte Chelsea boots, weatherproof sneakers, and high-grip soles.',
    image: `${import.meta.env.BASE_URL}images/prod-rainy-shoes.jpg`,
  },
  {
    id: 'cat-rai-quickdry',
    seasonSlug: 'rainy',
    slug: 'quick-dry-wear',
    name: 'Quick-Dry Wear',
    description: 'Ultra-light moisture-shedding tees, shirts, and utility sets that dry in minutes.',
    image: `${import.meta.env.BASE_URL}images/prod-rainy-quickdry.jpg`,
  },
];

export function getSeasonBySlug(slug: string | undefined): Season | undefined {
  return SEASONS.find((s) => s.slug === slug);
}

export function getCategoriesBySeason(categories: Category[], seasonSlug: string): Category[] {
  return categories.filter((c) => c.seasonSlug === seasonSlug);
}
