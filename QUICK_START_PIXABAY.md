# Quick Start: Pixabay Food Image Search

## 🚀 Get Your API Key in 3 Minutes

### Step 1: Create Pixabay Account
1. Go to https://pixabay.com/
2. Click "Sign up" (top right)
3. Register with email or Google

### Step 2: Get Your API Key
1. After logging in, go to https://pixabay.com/api/docs/
2. Your API key will be displayed at the top of the page
3. Copy the key (looks like: `12345678-abc123def456...`)

### Step 3: Add to .env File
```bash
# Add this line to your .env file
PIXABAY_API_KEY="12345678-abc123def456..."
```

### Step 4: Restart Backend
```bash
cd backend
npm run dev
```

That's it! The image search is now active. 🎉

---

## 🧪 Test It

### From Command Line (cURL)
```bash
# First, login to get authentication cookie
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"your@email.com","password":"yourpassword"}' \
  -c cookies.txt

# Then search for food images
curl "http://localhost:4000/api/catalog/products/images/search?q=pizza" \
  -b cookies.txt
```

### From Browser (Once Frontend UI is Built)
1. Login as a vendor
2. Go to "Add Product" page
3. Click "Search Images" button
4. Type "pizza" and press Enter
5. See results from Pixabay!

---

## 📊 API Rate Limits

**Pixabay Free Tier:**
- ✅ 100 requests per 60 seconds
- ✅ Unlimited searches per day
- ✅ No credit card required
- ✅ No monthly fees

**What counts as a request:**
- Each search query = 1 request
- Pagination doesn't count as extra (same query, different page)

---

## 🔍 Example Searches

Try these keywords for best results:

**General:**
- `pizza`
- `burger`
- `pasta`
- `salad`
- `dessert`

**Specific:**
- `margherita pizza`
- `cheeseburger`
- `spaghetti carbonara`
- `chocolate cake`
- `caesar salad`

**By Cuisine:**
- `italian food`
- `mexican tacos`
- `indian curry`
- `japanese sushi`
- `chinese noodles`

---

## 📸 Image Sizes Available

Each search result includes multiple URLs:

| Size | URL Field | Dimensions | Use Case |
|------|-----------|------------|----------|
| Preview | `previewUrl` | 150px | Thumbnails |
| Web Format | `fullUrl` | 640px | Display on website |
| Large | `largeImageUrl` | 1280px | High quality (requires approval) |

**Default:** We use `fullUrl` (640px) which works great for product listings.

---

## ⚠️ Important Notes

1. **Cache Images:** Pixabay requires caching responses for 24 hours
2. **Attribution:** Show "Image from Pixabay" (appreciated but not required)
3. **Don't Hotlink:** Download images to your server (don't link directly to Pixabay CDN forever)
4. **Food Category:** Our API automatically filters to `category=food`
5. **Safe Search:** Enabled by default (family-friendly content only)

---

## 🛠️ Troubleshooting

### "API key not configured"
**Solution:** Make sure `PIXABAY_API_KEY` is in your `.env` file and restart backend

### "API rate limit exceeded"
**Solution:** Wait 60 seconds. Free tier allows 100 requests/minute

### No results for search
**Solution:** Try broader terms (e.g., "food" instead of "ethiopian injera")

### Images not loading
**Check:**
1. ✅ CORS is configured
2. ✅ HTTPS URLs are allowed
3. ✅ Internet connection is active

---

## 🎯 Next Steps

### For Developers
1. ✅ API is working (backend)
2. ⏳ Build frontend UI (vendor product form)
3. ⏳ Add image selection modal
4. ⏳ Implement image preview
5. ⏳ Save selected image URL to product

### For Testing
```bash
# Test endpoint directly
curl "http://localhost:4000/api/catalog/products/images/search?q=burger" \
  -H "Cookie: access_token=YOUR_TOKEN"
```

Expected response:
```json
{
  "success": true,
  "images": [
    {
      "id": 123456,
      "previewUrl": "https://cdn.pixabay.com/.../photo_150.jpg",
      "fullUrl": "https://cdn.pixabay.com/.../photo_640.jpg",
      "tags": "burger, food, meal",
      "photographer": "john_doe",
      "source": "Pixabay"
    }
  ],
  "query": "burger",
  "page": 1,
  "per_page": 20
}
```

---

## 📚 More Information

- **Full Guide:** See `FOOD_IMAGE_SEARCH_GUIDE.md`
- **API Docs:** https://pixabay.com/api/docs/
- **Support:** https://pixabay.com/service/contact/

---

**You're all set! 🎉 Real food images are now searchable in your system.**
