import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const { slug } = params;

    const product = await prisma.product.findUnique({
      where: {
        slug,
        isActive: true,
      },
      include: {
        brand: {
          select: {
            id: true,
            name: true,
            slug: true,
            description: true,
            logoUrl: true
          }
        },
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
            parent: {
              select: { name: true, slug: true }
            }
          }
        },
        images: {
          orderBy: { sortOrder: 'asc' },
          select: {
            id: true,
            url: true,
            altText: true,
            isPrimary: true,
            sortOrder: true
          }
        },
        variants: {
          where: { isActive: true },
          include: {
            color: {
              select: { id: true, name: true, hexCode: true }
            },
            size: {
              select: { id: true, name: true, category: true, sortOrder: true }
            }
          },
          orderBy: [
            { size: { sortOrder: 'asc' } },
            { color: { name: 'asc' } }
          ]
        },
        reviews: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true
              }
            },
            images: {
              select: { url: true, altText: true }
            }
          },
          orderBy: { createdAt: 'desc' }
        },
        _count: {
          select: { reviews: true, wishlistItems: true }
        }
      }
    });

    if (!product) {
      return Response.json({ error: 'Product not found' }, { status: 404 });
    }

    // Calculate average rating
    const avgRating = product.reviews.length > 0
      ? product.reviews.reduce((sum, review) => sum + review.rating, 0) / product.reviews.length
      : 0;

    // Group variants by color for easier frontend handling
    const colorVariants = product.variants.reduce((acc, variant) => {
      const colorKey = variant.color.id;
      if (!acc[colorKey]) {
        acc[colorKey] = {
          color: variant.color,
          sizes: []
        };
      }
      acc[colorKey].sizes.push({
        id: variant.size.id,
        name: variant.size.name,
        category: variant.size.category,
        variantId: variant.id,
        sku: variant.sku,
        stock: variant.stock,
        price: variant.price || product.basePrice,
        isAvailable: variant.stock > 0
      });
      return acc;
    }, {} as any);

    // Get available sizes and colors
    const availableSizes = [...new Set(product.variants.map(v => ({
      id: v.size.id,
      name: v.size.name,
      category: v.size.category,
      sortOrder: v.size.sortOrder
    })))].sort((a, b) => a.sortOrder - b.sortOrder);

    const availableColors = Object.values(colorVariants).map((cv: any) => cv.color);

    // Calculate total stock
    const totalStock = product.variants.reduce((sum, variant) => sum + variant.stock, 0);

    // Current price calculation
    const currentPrice = product.salePrice || product.basePrice;
    const originalPrice = product.salePrice ? product.basePrice : null;
    const discountPercentage = originalPrice
      ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100)
      : 0;

    // Rating distribution
    const ratingDistribution = [1, 2, 3, 4, 5].map(rating => ({
      rating,
      count: product.reviews.filter(r => r.rating === rating).length,
      percentage: product.reviews.length > 0
        ? Math.round((product.reviews.filter(r => r.rating === rating).length / product.reviews.length) * 100)
        : 0
    }));

    // Get related products (same category, different product)
    const relatedProducts = await prisma.product.findMany({
      where: {
        categoryId: product.categoryId,
        id: { not: product.id },
        isActive: true,
      },
      take: 6,
      include: {
        brand: { select: { name: true, slug: true } },
        images: {
          where: { isPrimary: true },
          select: { url: true, altText: true }
        },
        variants: {
          where: { isActive: true },
          select: { stock: true }
        }
      }
    });

    const relatedProductsFormatted = relatedProducts.map(rp => ({
      id: rp.id,
      name: rp.name,
      slug: rp.slug,
      brand: rp.brand,
      basePrice: rp.basePrice,
      salePrice: rp.salePrice,
      currentPrice: rp.salePrice || rp.basePrice,
      image: rp.images[0] || null,
      totalStock: rp.variants.reduce((sum, v) => sum + v.stock, 0)
    }));

    return Response.json({
      id: product.id,
      name: product.name,
      slug: product.slug,
      description: product.description,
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
      weight: product.weight,
      material: product.material,
      careInstructions: product.careInstructions,
      technology: product.technology,
      sustainabilityInfo: product.sustainabilityInfo,
      images: product.images,
      colorVariants,
      availableSizes,
      availableColors,
      totalStock,
      avgRating: Math.round(avgRating * 10) / 10,
      reviewCount: product._count.reviews,
      wishlistCount: product._count.wishlistItems,
      ratingDistribution,
      reviews: product.reviews.map(review => ({
        id: review.id,
        rating: review.rating,
        title: review.title,
        content: review.content,
        isVerified: review.isVerified,
        isHelpful: review.isHelpful,
        createdAt: review.createdAt,
        user: review.user,
        images: review.images
      })),
      relatedProducts: relatedProductsFormatted,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    });
  } catch (error) {
    console.error('Product detail API error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
