export type FlavorId = 'hibiscus' | 'lemon' | 'orange' | 'ginger';

export interface KombuchaProduct {
  id: FlavorId;
  shortName: string;
  titleLines: [string, string];
  subtitleLeft: string;
  subtitleRight: string;
  description: string;
  tastingNotes: string[];
  fermentDays: string;
  abv: string;
  volume: string;
  price: number;
  labelBg: string;
  labelAccent: string;
  labelTextColor: string;
  liquidColor: string;
  glassTint: string;
  cardBg: string;
  cardHoverBg: string;
  galleryCaption: string;
  gallerySubcaption: string;
}

export const KOMBUCHA_PRODUCTS: KombuchaProduct[] = [
  {
    id: 'lemon',
    shortName: 'LEMON',
    titleLines: ['LEMON AND', 'HONEY'],
    subtitleLeft: 'Raw Living\nKombucha',
    subtitleRight: 'Brewed in Lisbon –\nPortugal',
    description:
      'Sun-ripened lemons pressed by hand meet raw wildflower honey in a slow ferment that awakens bright citrus zest with gentle floral warmth.',
    tastingNotes: ['Pressed Algarve Lemon', 'Raw Wildflower Honey', 'Crisp Botanical Fizz'],
    fermentDays: '21-Day Oak Vat Ferment',
    abv: '< 0.5% ABV',
    volume: '330 ml',
    price: 4.8,
    labelBg: '#F6E78C',
    labelAccent: '#D99E1E',
    labelTextColor: '#1E1A16',
    liquidColor: '#D68922',
    glassTint: '#F2C166',
    cardBg: '#FBF3D5',
    cardHoverBg: '#F7E58E',
    galleryCaption: 'Sunlit Orchard Press',
    gallerySubcaption: 'Hand-pressed Algarve citrus infused into our living green tea culture.',
  },
  {
    id: 'hibiscus',
    shortName: 'HIBISCUS',
    titleLines: ['HIBISCUS', 'BLOOM'],
    subtitleLeft: 'Raw Living\nKombucha',
    subtitleRight: 'Brewed in Lisbon –\nPortugal',
    description:
      'Whole crimson hibiscus calyces steeped slowly at dusk, releasing tart berry vibrancy and jewel-toned effervescence over a delicate oolong base.',
    tastingNotes: ['Dried Crimson Hibiscus', 'Wild Rosehip Petal', 'Velvet Tart Finish'],
    fermentDays: '18-Day Slow Steep',
    abv: '< 0.5% ABV',
    volume: '330 ml',
    price: 4.9,
    labelBg: '#F3C7CD',
    labelAccent: '#BD1E2E',
    labelTextColor: '#1E1617',
    liquidColor: '#B81628',
    glassTint: '#F8D6DC',
    cardBg: '#FCECEE',
    cardHoverBg: '#F4B6BE',
    galleryCaption: 'Crimson Botanical Steep',
    gallerySubcaption: 'Whole dried petals steeped in small batches under Lisbon summer light.',
  },
  {
    id: 'orange',
    shortName: 'ORANGE',
    titleLines: ['SUNSET', 'ORANGE'],
    subtitleLeft: 'Raw Living\nKombucha',
    subtitleRight: 'Brewed in Lisbon –\nPortugal',
    description:
      'Sweet Valencia peel, fragrant orange blossom water, and live heirloom cultures fermented to capture late-afternoon Atlantic warmth in every pour.',
    tastingNotes: ['Sweet Citrus Peel', 'Neroli Blossom', 'Caramelized Amber Tea'],
    fermentDays: '21-Day Ceramic Ferment',
    abv: '< 0.5% ABV',
    volume: '330 ml',
    price: 4.8,
    labelBg: '#F4BE7C',
    labelAccent: '#D65A16',
    labelTextColor: '#1E1714',
    liquidColor: '#C95A19',
    glassTint: '#EEA358',
    cardBg: '#FBE8D6',
    cardHoverBg: '#F6C690',
    galleryCaption: 'Blossom & Zest',
    gallerySubcaption: 'Sun-warmed citrus orchards balanced by aromatic blossom infusion.',
  },
  {
    id: 'ginger',
    shortName: 'GINGER',
    titleLines: ['SPICED', 'GINGER'],
    subtitleLeft: 'Raw Living\nKombucha',
    subtitleRight: 'Brewed in Lisbon –\nPortugal',
    description:
      'Cold-pressed organic ginger rhizome and cracked golden turmeric root awaken an invigorating, briskly sparkling ferment with lingering warmth.',
    tastingNotes: ['Cold-Pressed Ginger', 'Golden Turmeric Root', 'Dry Sparkling Spice'],
    fermentDays: '24-Day Deep Culture',
    abv: '< 0.5% ABV',
    volume: '330 ml',
    price: 4.9,
    labelBg: '#EEE19E',
    labelAccent: '#B7811A',
    labelTextColor: '#1D1A15',
    liquidColor: '#C9962B',
    glassTint: '#E9C972',
    cardBg: '#F9F2D4',
    cardHoverBg: '#EFE092',
    galleryCaption: 'Cold-Pressed Spice',
    gallerySubcaption: 'Raw rhizomes pressed fresh each morning for unmistakable warmth.',
  },
];

export const HERO_CAROUSEL_ORDER: FlavorId[] = ['lemon', 'hibiscus', 'orange', 'ginger'];

export function getProductById(id: FlavorId): KombuchaProduct {
  return KOMBUCHA_PRODUCTS.find((p) => p.id === id) ?? KOMBUCHA_PRODUCTS[0];
}
