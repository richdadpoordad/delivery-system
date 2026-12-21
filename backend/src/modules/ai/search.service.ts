/**
 * AI Search Service
 * Semantic product search using embeddings
 */

import { prisma } from '../../config/database';
import { aiConfig, calculateAICost } from '../../config/ai';
import { getEmbeddingProvider } from './providers';
import { AppError } from '../../middlewares/errorHandler';
import crypto from 'crypto';

/**
 * Generate embedding for product and store it
 */
export async function generateProductEmbedding(productId: string) {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: {
      category: true,
      vendor: true,
    },
  });

  if (!product) {
    throw new AppError(404, 'Product not found');
  }

  // Build searchable content
  const content = buildProductContent(product);
  const contentHash = crypto.createHash('md5').update(content).digest('hex');

  // Check if embedding already exists and is up-to-date
  const existing = await prisma.productEmbedding.findUnique({
    where: { productId },
  });

  if (existing && existing.contentHash === contentHash) {
    return { productId, cached: true };
  }

  // Generate embedding
  const provider = getEmbeddingProvider();
  const response = await provider.embed({
    input: content,
  });

  const embedding = response.embeddings[0];
  const cost = calculateAICost(response.model, response.usage.totalTokens, 0);

  // Store embedding (pgvector format)
  await prisma.$executeRaw`
    INSERT INTO product_embeddings (id, "productId", embedding, "contentHash", model, "createdAt", "updatedAt")
    VALUES (gen_random_uuid(), ${productId}, ${JSON.stringify(embedding)}::vector, ${contentHash}, ${response.model}, NOW(), NOW())
    ON CONFLICT ("productId")
    DO UPDATE SET
      embedding = ${JSON.stringify(embedding)}::vector,
      "contentHash" = ${contentHash},
      model = ${response.model},
      "updatedAt" = NOW()
  `;

  // Track usage
  await prisma.aiUsage.create({
    data: {
      userId: null, // System operation
      provider: 'OPENAI',
      model: response.model,
      feature: 'embedding_generation',
      inputTokens: response.usage.totalTokens,
      outputTokens: 0,
      totalTokens: response.usage.totalTokens,
      cost,
      latencyMs: 0,
      success: true,
      metadata: { productId },
    },
  });

  return { productId, cached: false };
}

async function keywordSearchFallback(query: string, options?: { limit?: number; vendorId?: string; categoryId?: string }) {
  const limit = options?.limit ?? 20;
  const q = query.trim();
  const rows = await prisma.product.findMany({
    where: {
      isAvailable: true,
      ...(options?.vendorId ? { vendorId: options.vendorId } : {}),
      ...(options?.categoryId ? { categoryId: options.categoryId } : {}),
      ...(q ? { OR: [
        { name: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
      ] } : {}),
    },
    select: { id: true, name: true, description: true, price: true, imageUrl: true, vendorId: true },
    take: limit,
    orderBy: { createdAt: 'desc' },
  });
  return rows.map((r) => ({ ...r, similarity: 0, fallback: true as const, mode: 'keyword' as const }));
}

/**
 * Semantic search for products
 */
export async function semanticSearch(query: string, options?: { limit?: number; vendorId?: string; categoryId?: string }) {
  const limit = options?.limit ?? 20;
  const q = String(query || '').trim();
  if (!q) return [];

  try {
    // Generate embedding for search query
    const provider = getEmbeddingProvider();
    const response = await provider.embed({ input: q });
    const queryEmbedding = response.embeddings[0];
    if (!queryEmbedding) return keywordSearchFallback(q, options);

    // Parameterized raw query (safe). For filtered cases, keep query simple.
    let results: Array<{ id: string; name: string; description: string | null; price: number; imageUrl: string | null; vendorId: string; similarity: number; }> = [];
    const vec = JSON.stringify(queryEmbedding);
    if (options?.vendorId && options?.categoryId) {
      results = await prisma.$queryRaw`
        SELECT p.id, p.name, p.description, p.price, p."imageUrl", p."vendorId",
          1 - (pe.embedding <-> ${vec}::vector) as similarity
        FROM products p INNER JOIN product_embeddings pe ON pe."productId" = p.id
        WHERE p."isAvailable" = true AND p."vendorId" = ${options.vendorId} AND p."categoryId" = ${options.categoryId}
        ORDER BY pe.embedding <-> ${vec}::vector LIMIT ${limit}
      `;
    } else if (options?.vendorId) {
      results = await prisma.$queryRaw`
        SELECT p.id, p.name, p.description, p.price, p."imageUrl", p."vendorId",
          1 - (pe.embedding <-> ${vec}::vector) as similarity
        FROM products p INNER JOIN product_embeddings pe ON pe."productId" = p.id
        WHERE p."isAvailable" = true AND p."vendorId" = ${options.vendorId}
        ORDER BY pe.embedding <-> ${vec}::vector LIMIT ${limit}
      `;
    } else if (options?.categoryId) {
      results = await prisma.$queryRaw`
        SELECT p.id, p.name, p.description, p.price, p."imageUrl", p."vendorId",
          1 - (pe.embedding <-> ${vec}::vector) as similarity
        FROM products p INNER JOIN product_embeddings pe ON pe."productId" = p.id
        WHERE p."isAvailable" = true AND p."categoryId" = ${options.categoryId}
        ORDER BY pe.embedding <-> ${vec}::vector LIMIT ${limit}
      `;
    } else {
      results = await prisma.$queryRaw`
        SELECT p.id, p.name, p.description, p.price, p."imageUrl", p."vendorId",
          1 - (pe.embedding <-> ${vec}::vector) as similarity
        FROM products p INNER JOIN product_embeddings pe ON pe."productId" = p.id
        WHERE p."isAvailable" = true
        ORDER BY pe.embedding <-> ${vec}::vector LIMIT ${limit}
      `;
    }

    return results.map((r) => ({ ...r, similarity: Number(Number(r.similarity).toFixed(3)), fallback: false as const, mode: 'semantic' as const }));
  } catch (err: any) {
    // Fallback to DB keyword search when embeddings/provider unavailable or errors
    console.warn('[AI Search] semantic search fallback:', err?.message || err);
    return keywordSearchFallback(q, options);
  }
}

/**
 * Generate embeddings for all products (batch operation)
 */
export async function generateAllProductEmbeddings() {
  const products = await prisma.product.findMany({
    where: { isAvailable: true },
    select: { id: true },
  });

  let generated = 0;
  let cached = 0;

  for (const product of products) {
    try {
      const result = await generateProductEmbedding(product.id);
      if (result.cached) {
        cached++;
      } else {
        generated++;
      }
    } catch (error: any) {
      console.error(`Failed to generate embedding for product ${product.id}:`, error.message);
    }
  }

  return {
    total: products.length,
    generated,
    cached,
    failed: products.length - generated - cached,
  };
}

/**
 * Find similar products (for "You may also like")
 */
export async function findSimilarProducts(productId: string, limit: number = 5) {
  // Get product embedding
  const embedding = await prisma.productEmbedding.findUnique({
    where: { productId },
  });

  if (!embedding) {
    // Generate embedding if missing
    await generateProductEmbedding(productId);
    return findSimilarProducts(productId, limit); // Retry
  }

  // Find similar products (excluding the input product)
  const results = await prisma.$queryRaw<
    Array<{
      id: string;
      name: string;
      price: number;
      imageUrl: string | null;
      similarity: number;
    }>
  >`
    SELECT 
      p.id,
      p.name,
      p.price,
      p."imageUrl",
      1 - (pe.embedding <-> (SELECT embedding FROM product_embeddings WHERE "productId" = ${productId})) as similarity
    FROM products p
    INNER JOIN product_embeddings pe ON pe."productId" = p.id
    WHERE p.id != ${productId}
      AND p."isAvailable" = true
    ORDER BY similarity DESC
    LIMIT ${limit}
  `;

  return results;
}

// ─────────────────────────────────────────────────────────────────────────────
// HELPER FUNCTIONS
// ─────────────────────────────────────────────────────────────────────────────

function buildProductContent(product: any): string {
  const parts = [
    `Product: ${product.name}`,
    product.description ? `Description: ${product.description}` : '',
    product.category?.name ? `Category: ${product.category.name}` : '',
    product.tags && product.tags.length > 0 ? `Tags: ${product.tags.join(', ')}` : '',
    `Price: ${product.price} Birr`,
    product.vendor?.businessName ? `Vendor: ${product.vendor.businessName}` : '',
  ];

  return parts.filter(Boolean).join('. ');
}
