import type { BlindBox, Brand, Category, Rarity } from '@/types';

export const brands: Brand[] = [
  { id: 'b1', name: 'MagicMythos' },
  { id: 'b2', name: 'CuteCritters' },
  { id: 'b3', name: 'StarryCollectibles' },
  { id: 'b4', name: 'GourmetGachapon' },
];

export const categories: Category[] = [
  { id: 'c1', name: 'Fantasy Creatures' },
  { id: 'c2', name: 'Dreamy Animals' },
  { id: 'c3', name: 'Cosmic Collection' },
  { id: 'c4', name: 'Sweet Surprises' },
];

export const rarities: Rarity[] = ['Common', 'Rare', 'Legendary'];

export const blindBoxes: BlindBox[] = [
  {
    id: 'bb1',
    name: 'Magical Bunny Dream Box',
    price: 299000,
    category: 'Dreamy Animals',
    brand: 'CuteCritters',
    rarity: 'Rare',
    image: 'bb1',
    description: 'Unbox an enchanting bunny character from a world of dreams. Each figure is crafted with pearlescent paints and fluffy tails.',
    brandInfo: 'CuteCritters is a designer toy brand from Japan, famous for their irresistibly adorable animal series. They focus on high-quality materials and heartwarming designs.',
    rarityStats: 'Common (Pastel Pals): 60%, Rare (Shimmering Dreamers): 30%, Legendary (Crystal Guardian): 10%. One secret chase figure exists.',
  },
  {
    id: 'bb2',
    name: 'Cosmic Kitten Mystery Crate',
    price: 320000,
    category: 'Cosmic Collection',
    brand: 'StarryCollectibles',
    rarity: 'Legendary',
    image: 'bb2',
    description: 'Journey through the galaxy with a cosmic kitten! These figures feature translucent bodies filled with glitter and tiny stars, representing different constellations.',
    brandInfo: 'StarryCollectibles specializes in celestial and space-themed collectibles. Their products are known for innovative use of materials that glow in the dark.',
    rarityStats: 'Common (Star Kittens): 70%, Rare (Nebula Cats): 25%, Legendary (Galaxy Guardians): 5%.',
  },
  {
    id: 'bb3',
    name: 'Forest Spirit Surprise Egg',
    price: 250000,
    category: 'Fantasy Creatures',
    brand: 'MagicMythos',
    rarity: 'Common',
    image: 'bb3',
    description: 'Hatch a mystical forest spirit from these beautifully decorated eggs. Each spirit represents an element of nature, from tiny moss sprites to majestic river guardians.',
    brandInfo: 'MagicMythos creates collectibles inspired by folklore and mythology from around the world. Their figures are hand-painted to bring out intricate details.',
    rarityStats: 'Common (Leaf Sprites): 50%, Rare (River Spirits): 35%, Legendary (Mountain Totems): 15%.',
  },
  {
    id: 'bb4',
    name: 'Starry Night Bear Capsule',
    price: 299000,
    category: 'Dreamy Animals',
    brand: 'CuteCritters',
    rarity: 'Common',
    image: 'bb4',
    description: 'A collection of sleepy bears dressed in starry pajamas. Each bear holds a different celestial object, like a crescent moon or a tiny planet.',
    brandInfo: 'CuteCritters strikes again with their signature charm. This series is designed to bring a sense of peace and wonder to your collection.',
    rarityStats: 'Common (Pajama Bears): 65%, Rare (Comet Cuddlers): 25%, Legendary (Midnight Dreamer): 10%.',
  },
  {
    id: 'bb5',
    name: 'Oceanic Wonders Treasure Chest',
    price: 350000,
    category: 'Fantasy Creatures',
    brand: 'MagicMythos',
    rarity: 'Rare',
    image: 'bb5',
    description: 'Dive deep and discover a magical sea creature. This series includes mer-bunnies, narwhal-kittens, and other whimsical fusions in aquatic-themed chests.',
    brandInfo: 'MagicMythos explores the depths of imagination with this underwater series. Each chest is a miniature diorama for the figure inside.',
    rarityStats: 'Common (Coral Critters): 55%, Rare (Deep Sea Dwellers): 30%, Legendary (Atlantis Royalty): 15%.',
  },
  {
    id: 'bb6',
    name: 'Sweet Treats Pastry Pack',
    price: 280000,
    category: 'Sweet Surprises',
    brand: 'GourmetGachapon',
    rarity: 'Common',
    image: 'bb6',
    description: 'A delicious assortment of characters disguised as pastries! From a cupcake cat to a donut dog, this series is a feast for the eyes.',
    brandInfo: 'GourmetGachapon is a fun-loving brand that combines the world of collectibles with delicious food themes. Their figures are scented to match their theme!',
    rarityStats: 'Common (Sweet Pups): 60%, Rare (Creme-filled Cats): 30%, Legendary (Royal Macaron): 10%.',
  },
];
