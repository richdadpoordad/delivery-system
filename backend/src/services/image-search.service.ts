import { env } from '../config/env';

interface PixabayImage {
  id: number;
  pageURL: string;
  previewURL: string;
  webformatURL: string;
  largeImageURL: string;
  imageWidth: number;
  imageHeight: number;
  tags: string;
  user: string;
  userImageURL: string;
}

interface PixabayResponse {
  total: number;
  totalHits: number;
  hits: PixabayImage[];
}

export interface FoodImage {
  id: number;
  previewUrl: string;
  fullUrl: string;
  tags: string;
  photographer: string;
  source: string;
}

/**
 * Search for food images using Pixabay API
 * Based on Pixabay API Documentation: https://pixabay.com/api/docs/
 */
export async function searchFoodImages(query: string, page: number = 1, perPage: number = 20): Promise<FoodImage[]> {
  try {
    const apiKey = env.PIXABAY_API_KEY;
    
    if (!apiKey) {
      throw new Error('Pixabay API key not configured');
    }

    // URL encode the search query
    const encodedQuery = encodeURIComponent(query);
    
    // Build API URL with food category filter
    const url = `https://pixabay.com/api/?key=${apiKey}&q=${encodedQuery}&category=food&image_type=photo&safesearch=true&per_page=${perPage}&page=${page}`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Pixabay API error: ${response.statusText}`);
    }
    
    const data = await response.json() as PixabayResponse;
    
    // Transform Pixabay response to our format
    const images: FoodImage[] = data.hits.map((hit) => ({
      id: hit.id,
      previewUrl: hit.previewURL,
      fullUrl: hit.webformatURL, // 640px version, good for display
      tags: hit.tags,
      photographer: hit.user,
      source: 'Pixabay',
    }));
    
    return images;
  } catch (error: any) {
    console.error('Image search failed:', error.message);
    throw new Error('Failed to search images: ' + error.message);
  }
}

/**
 * Search for general food images (broader search)
 */
export async function searchGeneralFoodImages(page: number = 1, perPage: number = 20): Promise<FoodImage[]> {
  return searchFoodImages('food', page, perPage);
}

/**
 * Get image URL by specific category
 */
export async function searchByCategory(category: string, page: number = 1): Promise<FoodImage[]> {
  const categoryQueries: Record<string, string> = {
    pizza: 'pizza',
    burger: 'burger hamburger',
    pasta: 'pasta spaghetti',
    salad: 'salad vegetables',
    dessert: 'dessert cake',
    beverages: 'drink beverage juice coffee',
    breakfast: 'breakfast eggs pancake',
    chicken: 'chicken meat',
    seafood: 'seafood fish shrimp',
    vegetarian: 'vegetarian vegan',
    asian: 'asian chinese japanese',
    mexican: 'mexican tacos burrito',
    indian: 'indian curry biryani',
    italian: 'italian pizza pasta',
  };
  
  const query = categoryQueries[category.toLowerCase()] || category;
  return searchFoodImages(query, page, 12);
}

/**
 * Download image from URL and return as buffer
 * This allows vendors to save the image to their own storage
 */
export async function downloadImage(url: string): Promise<Buffer> {
  try {
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Failed to download image: ${response.statusText}`);
    }
    
    const arrayBuffer = await response.arrayBuffer();
    return Buffer.from(arrayBuffer);
  } catch (error: any) {
    console.error('Image download failed:', error.message);
    throw new Error('Failed to download image: ' + error.message);
  }
}
