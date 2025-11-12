export type Rarity = 'Common' | 'Rare' | 'Legendary';

export type BlindBox = {
  id: string;
  name: string;
  price: number;
  category: string;
  brand: string;
  rarity: Rarity;
  image: string; // Corresponds to an id in placeholder-images.json
  description: string;
  brandInfo: string;
  rarityStats: string;
};

export type Category = {
  id: string;
  name: string;
};

export type Brand = {
  id: string;
  name: string;
};
