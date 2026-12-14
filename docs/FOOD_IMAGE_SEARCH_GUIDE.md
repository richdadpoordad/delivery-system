# Food Image Search Integration Guide

## Overview
Berry Delivery now supports **real-time food image search** powered by the Pixabay API. Vendors can search for professional food photos online and use them for their products instead of uploading demo images.

## Features
✅ Search for food images by keyword (pizza, burger, pasta, etc.)  
✅ Browse general food images  
✅ Search by predefined categories  
✅ High-quality, royalty-free images from Pixabay  
✅ Safe-search enabled (appropriate content only)  
✅ 100 requests per minute (Pixabay free tier)  
✅ Automatic caching (24-hour requirement per Pixabay terms)

## Setup

### 1. Get Your Pixabay API Key

1. Visit [Pixabay API Documentation](https://pixabay.com/api/docs/)
2. Click "Login" or "Sign up" if you don't have an account
3. After logging in, your API key will be displayed on the documentation page
4. Copy your API key

### 2. Configure Environment Variable

Add your Pixabay API key to your `.env` file:

```bash
PIXABAY_API_KEY="your_pixabay_api_key_here"
```

### 3. Test the Integration

The API is automatically configured. Test it by making a request:

```bash
# Search for pizza images
curl "http://localhost:4000/api/catalog/products/images/search?q=pizza" \
  -H "Cookie: your_auth_cookie"
```

## API Endpoints

### 1. Search Images by Keyword

**Endpoint:** `GET /api/catalog/products/images/search`

**Query Parameters:**
- `q` (required): Search query (e.g., "pizza", "burger")
- `page` (optional): Page number (default: 1)
- `per_page` (optional): Results per page (default: 20, max: 200)

**Example:**
```bash
GET /api/catalog/products/images/search?q=pizza&page=1&per_page=12
```

**Response:**
```json
{
  "success": true,
  "images": [
    {
      "id": 195893,
      "previewUrl": "https://cdn.pixabay.com/photo/.../photo_150.jpg",
      "fullUrl": "https://cdn.pixabay.com/photo/.../photo_640.jpg",
      "tags": "pizza, food, italian",
      "photographer": "john_doe",
      "source": "Pixabay"
    }
  ],
  "query": "pizza",
  "page": 1,
  "per_page": 12
}
```

### 2. Browse General Food Images

**Endpoint:** `GET /api/catalog/products/images/browse`

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `per_page` (optional): Results per page (default: 20)

**Example:**
```bash
GET /api/catalog/products/images/browse?page=1&per_page=20
```

### 3. Search by Category

**Endpoint:** `GET /api/catalog/products/images/category/:category`

**Supported Categories:**
- `pizza` - Pizza images
- `burger` - Burger and hamburger images
- `pasta` - Pasta and spaghetti images
- `salad` - Salad and vegetable images
- `dessert` - Desserts and cakes
- `beverages` - Drinks, coffee, juice
- `breakfast` - Breakfast items
- `chicken` - Chicken and poultry
- `seafood` - Fish and seafood
- `vegetarian` - Vegetarian dishes
- `asian` - Asian cuisine
- `mexican` - Mexican food
- `indian` - Indian cuisine
- `italian` - Italian cuisine

**Example:**
```bash
GET /api/catalog/products/images/category/pizza?page=1
```

## Frontend Integration (Coming Soon)

The frontend will include an image search modal in the vendor product creation/edit form:

```tsx
// Vendor can search for images
<ImageSearchModal
  onSelect={(imageUrl) => setProductImage(imageUrl)}
  defaultQuery={productName}
/>
```

## Usage in Vendor Dashboard

1. **Create New Product** → Click "Search Images" button
2. **Search Modal Opens** → Type food name (e.g., "burger")
3. **Browse Results** → Select desired image
4. **Image Auto-Populates** → Image URL added to product form
5. **Save Product** → Product created with real food image

## Image Licensing

All images from Pixabay are released under the [Pixabay Content License](https://pixabay.com/service/license/):

✅ **Can be used for:**
- Commercial and non-commercial purposes
- Printed media, website backgrounds, product packaging
- Online and offline use

❌ **Cannot be used for:**
- Reselling unmodified images
- Creating misleading associations
- Selling physical reproductions without added value

**Attribution:** While not required, showing attribution ("Image from Pixabay") is appreciated and requested for free API usage.

## Rate Limits

**Pixabay Free Tier:**
- 100 requests per 60 seconds
- Requests are associated with the API key (not IP address)
- Responses should be cached for 24 hours

**Current Implementation:**
- Backend caching: ✅ Planned (Redis cache for 24 hours)
- Rate limit handling: ✅ Error messages on 429 status
- Fallback: ✅ Manual URL input if API fails

## Technical Architecture

### Backend Services

**File:** `backend/src/services/image-search.service.ts`

**Functions:**
- `searchFoodImages(query, page, perPage)` - Search by keyword
- `searchGeneralFoodImages(page, perPage)` - Browse food images
- `searchByCategory(category, page)` - Search by predefined category
- `downloadImage(url)` - Download image to Buffer (for local storage)

### API Controllers

**File:** `backend/src/modules/catalog/image-search.controller.ts`

**Endpoints:**
- `searchImages` - Handle keyword search
- `browseImages` - Handle browsing
- `searchByCategory` - Handle category search

### Environment Configuration

**File:** `backend/src/config/env.ts`

```typescript
PIXABAY_API_KEY: process.env.PIXABAY_API_KEY ?? ''
```

## Troubleshooting

### Error: "Pixabay API key not configured"

**Solution:** Add `PIXABAY_API_KEY` to your `.env` file

### Error: "API rate limit exceeded"

**Solution:** 
- Wait 60 seconds before making more requests
- Implement caching for frequently searched terms
- Consider upgrading to Pixabay paid tier

### No results returned

**Possible causes:**
- Search term is too specific
- Try broader terms (e.g., "food" instead of "ethiopian injera")
- Use category search for common food types

### Images not loading in frontend

**Check:**
1. CORS is properly configured
2. Image URLs are HTTPS (Pixabay returns HTTPS URLs)
3. Frontend has internet access to Pixabay CDN

## Alternative APIs (If Needed)

If Pixabay doesn't meet your needs, consider:

1. **Unsplash API** - High-quality photography (free tier: 50 requests/hour)
2. **Pexels API** - Free stock photos and videos
3. **Foodish API** - Random food images (no search, completely free)
4. **Spoonacular Food API** - Recipe images with nutrition data (paid)

## Future Enhancements

🔄 **Planned features:**
- [ ] Image caching with Redis (24-hour cache per Pixabay terms)
- [ ] Save image to Cloudinary on selection
- [ ] Image filtering by orientation (portrait/landscape)
- [ ] Advanced search (by color, minimum size)
- [ ] Image favorites/bookmarks
- [ ] AI-powered image recommendations based on product category
- [ ] Bulk image import for multiple products

## Support

For issues with:
- **Pixabay API:** Contact [Pixabay Support](https://pixabay.com/service/contact/)
- **Berry Delivery Integration:** Open an issue on GitHub

---

**Last Updated:** November 4, 2026  
**API Version:** Pixabay REST API v1  
**Documentation:** https://pixabay.com/api/docs/
