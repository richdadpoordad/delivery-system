import { Request, Response } from 'express';
import * as ImageSearchService from '../../services/image-search.service';

/**
 * Search for food images
 * GET /api/catalog/images/search?q=pizza&page=1&per_page=20
 */
export async function searchImages(req: Request, res: Response) {
  try {
    const { q, page = '1', per_page = '20' } = req.query;
    
    if (!q || typeof q !== 'string') {
      return res.status(400).json({ error: 'Search query is required' });
    }
    
    const pageNum = parseInt(page as string);
    const perPageNum = parseInt(per_page as string);
    
    const images = await ImageSearchService.searchFoodImages(q, pageNum, perPageNum);
    
    res.json({ 
      success: true,
      images,
      query: q,
      page: pageNum,
      per_page: perPageNum,
    });
  } catch (error: any) {
    console.error('Image search error:', error);
    res.status(500).json({ 
      error: error.message || 'Failed to search images',
      success: false,
    });
  }
}

/**
 * Search images by category
 * GET /api/catalog/images/category/:category
 */
export async function searchByCategory(req: Request, res: Response) {
  try {
    const { category } = req.params;
    const { page = '1' } = req.query;
    
    if (!category) {
      return res.status(400).json({ error: 'Category is required' });
    }
    
    const pageNum = parseInt(page as string);
    const images = await ImageSearchService.searchByCategory(category, pageNum);
    
    res.json({ 
      success: true,
      images,
      category,
      page: pageNum,
    });
  } catch (error: any) {
    console.error('Category search error:', error);
    res.status(500).json({ 
      error: error.message || 'Failed to search images',
      success: false,
    });
  }
}

/**
 * Get general food images
 * GET /api/catalog/images/browse?page=1
 */
export async function browseImages(req: Request, res: Response) {
  try {
    const { page = '1', per_page = '20' } = req.query;
    
    const pageNum = parseInt(page as string);
    const perPageNum = parseInt(per_page as string);
    
    const images = await ImageSearchService.searchGeneralFoodImages(pageNum, perPageNum);
    
    res.json({ 
      success: true,
      images,
      page: pageNum,
      per_page: perPageNum,
    });
  } catch (error: any) {
    console.error('Browse images error:', error);
    res.status(500).json({ 
      error: error.message || 'Failed to browse images',
      success: false,
    });
  }
}
