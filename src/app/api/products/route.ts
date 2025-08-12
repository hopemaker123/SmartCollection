import { NextRequest } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

const productsQuerySchema = z.object({
  page: z.string().optional().default('1').transform(Number),
  limit: z.string().optional().default('24').transform(Number),
  search: z.string().optional(),
  category: z.string().optional(),
  brand: z.string().optional(),
  minPrice: z.string().optional().transform(val => val ? Number(val) : undefined),
  maxPrice: z.string().optional().transform(val => val ? Number(val) : undefined),
  color: z.string().optional(),
  size: z.string().optional(),
  material: z.string().optional(),
  rating: z.string().optional().transform(val => val ? Number(val) : undefined),
  inStock: z.string().optional().transform(val => val === 'true'),
  sortBy: z.enum(['price-asc', 'price-desc', 'newest', 'rating', 'name']).optional().default('newest'),
  featured: z.string().optional().transform(val => val === 'true'),
  isNew: z.string().optional().transform(val => val === 'true'),
  onSale: z.string().optional().transform(val => val === 'true'),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = productsQuerySchema.parse(Object.fromEntries(searchParams));

    const page = Math.max(1, query.page);
    const limit = Math.min(100, Math.max(1, query.limit));
    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {
      isActive: true,
    };

    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
        { brand: { name: { contains: query.search, mode: 'insensitive' } } },
      ];
    }

    if (query.category) {
      where.category = {
        slug: query.category,
      };
    }

    if (query.brand) {
      where.brand = {
        slug: query.brand,
      };
    }

    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      where.basePrice = {};
      if (query.minPrice !== undefined) {
        where.basePrice.gte = query.minPrice;
      }
      if (query.maxPrice !== undefined) {
        where.basePrice.lte = query.maxPrice;
      }
    }

    if (query.material) {
      where.material = { contains: query.material, mode: 'insensitive' };
    }

    if (query.featured) {
      where.isFeatured = query.featured;
    }

    if (query.isNew) {
      where.isNew = query.isNew;
    }

    if (query.onSale) {
      where.salePrice = { not: null };
    }

    // Handle color and size filters through variants
    if (query.color || query.size || query.inStock) {
      where.variants = {
        some: {
          isActive: true,
          ...(query.color && {
            color: { name: { equals: query.color, mode: 'insensitive' } }
          }),
          ...(query.size && {
            size: { name: query.size }
          }),
          ...(query.inStock && {
            stock: { gt: 0 }
          }),
        }
      };
    }

    // Handle rating filter
    if (query.rating) {
      where.reviews = {
        some: {
          rating: { gte: query.rating }
        }
      };
    }

    // Build orderBy clause
    let orderBy: any = { createdAt: 'desc' };

    switch (query.sortBy) {
      case 'price-asc':
        orderBy = { basePrice: 'asc' };
        break;
      case 'price-desc':
        orderBy = { basePrice: 'desc' };
        break;
      case 'newest':
        orderBy = { createdAt: 'desc' };
        break;
      case 'name':
        orderBy = { name: 'asc' };
        break;
      case 'rating':
        orderBy = { reviews: { _count: 'desc' } };
        break;
    }

    // Execute queries
    const [products, totalCount] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          brand: {
            select: { id: true, name: true, slug: true }
          },
          category: {
            select: { id: true, name: true, slug: true }
          },
          images: {
            where: { isPrimary: true },
            select: { id: true, url: true, altText: true }
          },
          variants: {
            where: { isActive: true },
            include: {
              color: { select: { id: true, name: true, hexCode: true } },
              size: { select: { id: true, name: true, category: true } }
            }
          },
          reviews: {
            select: { rating: true }
          },
          _count: {
            select: { reviews: true }
          }
        }
      }),
      prisma.product.count({ where })
    ]);

    // Calculate average ratings and format response
    const productsWithRatings = products.map(product => {
      const avgRating = product.reviews.length > 0
        ? product.reviews.reduce((sum, review) => sum + review.rating, 0) / product.reviews.length
        : 0;

      const availableSizes = [...new Set(product.variants.map(v => v.size.name))];
      const availableColors = product.variants.reduce((acc, variant) => {
        const existing = acc.find(c => c.id === variant.color.id);
        if (!existing) {
          acc.push(variant.color);
        }
        return acc;
      }, [] as any[]);

      const totalStock = product.variants.reduce((sum, variant) => sum + variant.stock, 0);
      const currentPrice = product.salePrice || product.basePrice;
      const originalPrice = product.salePrice ? product.basePrice : null;
      const discountPercentage = originalPrice
        ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100)
        : 0;

      return {
        id: product.id,
        name: product.name,
        slug: product.slug,
        shortDesc: product.shortDesc,
        sku: product.sku,
        brand: product.brand,
        category: product.category,
        basePrice: product.basePrice,
        salePrice: product.salePrice,
        currentPrice,
        originalPrice,
        discountPercentage,
        isFeatured: product.isFeatured,
        isNew: product.isNew,
        material: product.material,
        technology: product.technology,
        sustainabilityInfo: product.sustainabilityInfo,
        image: product.images[0] || null,
        availableSizes,
        availableColors,
        totalStock,
        avgRating: Math.round(avgRating * 10) / 10,
        reviewCount: product._count.reviews,
        createdAt: product.createdAt,
      };
    });

    const totalPages = Math.ceil(totalCount / limit);

    return Response.json({
      products: productsWithRatings,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
      filters: {
        search: query.search,
        category: query.category,
        brand: query.brand,
        minPrice: query.minPrice,
        maxPrice: query.maxPrice,
        color: query.color,
        size: query.size,
        material: query.material,
        rating: query.rating,
        inStock: query.inStock,
        sortBy: query.sortBy,
      }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return Response.json({ error: 'Invalid query parameters', details: error.issues }, { status: 400 });
    }

    console.error('Products API error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
