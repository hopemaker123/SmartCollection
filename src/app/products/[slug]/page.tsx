'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Star, Heart, ShoppingCart, Truck, Shield, RotateCcw, Share2, Plus, Minus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface ProductDetail {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDesc?: string;
  sku: string;
  brand: { name: string; slug: string; logoUrl?: string };
  category: { name: string; slug: string };
  basePrice: number;
  salePrice?: number;
  currentPrice: number;
  originalPrice?: number;
  discountPercentage: number;
  isNew: boolean;
  isFeatured: boolean;
  material?: string;
  careInstructions?: string;
  technology?: string;
  sustainabilityInfo?: string;
  images: { id: string; url: string; altText?: string; isPrimary: boolean }[];
  colorVariants: Record<string, {
    color: { id: string; name: string; hexCode: string };
    sizes: {
      id: string;
      name: string;
      variantId: string;
      stock: number;
      isAvailable: boolean;
    }[];
  }>;
  availableSizes: { id: string; name: string; sortOrder: number }[];
  availableColors: { id: string; name: string; hexCode: string }[];
  totalStock: number;
  avgRating: number;
  reviewCount: number;
  reviews: {
    id: string;
    rating: number;
    title?: string;
    content: string;
    user: { firstName?: string; lastName?: string };
    createdAt: string;
    isVerified: boolean;
  }[];
  relatedProducts: {
    id: string;
    name: string;
    slug: string;
    brand: { name: string };
    currentPrice: number;
    image?: { url: string; altText?: string };
  }[];
}

export default function ProductDetailPage() {
  const params = useParams();
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);

  useEffect(() => {
    if (params.slug) {
      fetchProduct(params.slug as string);
    }
  }, [params.slug]);

  const fetchProduct = async (slug: string) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/products/${slug}`);
      if (response.ok) {
        const data = await response.json();
        setProduct(data);

        // Set default selections
        if (data.availableColors.length > 0) {
          setSelectedColor(data.availableColors[0].id);
        }
      }
    } catch (error) {
      console.error('Failed to fetch product:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSelectedVariant = () => {
    if (!product || !selectedColor || !selectedSize) return null;

    const colorVariant = product.colorVariants[selectedColor];
    if (!colorVariant) return null;

    return colorVariant.sizes.find(size => size.id === selectedSize);
  };

  const isAddToCartDisabled = () => {
    if (!selectedColor || !selectedSize) return true;
    const variant = getSelectedVariant();
    return !variant || !variant.isAvailable || quantity > variant.stock;
  };

  const handleAddToCart = () => {
    if (isAddToCartDisabled()) return;

    // Add to cart logic
    console.log('Adding to cart:', {
      productId: product?.id,
      colorId: selectedColor,
      sizeId: selectedSize,
      quantity,
    });
  };

  if (loading) {
    return (
      <div className="container py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="animate-pulse">
            <div className="aspect-square bg-gray-200 rounded-lg mb-4" />
            <div className="grid grid-cols-4 gap-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="aspect-square bg-gray-200 rounded" />
              ))}
            </div>
          </div>
          <div className="space-y-4">
            <div className="h-8 bg-gray-200 rounded w-3/4" />
            <div className="h-6 bg-gray-200 rounded w-1/2" />
            <div className="h-12 bg-gray-200 rounded" />
            <div className="h-24 bg-gray-200 rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container py-8 text-center">
        <h1 className="text-2xl font-bold mb-4">Product Not Found</h1>
        <Link href="/products">
          <Button>Browse Products</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-8">
      {/* Breadcrumb */}
      <nav className="mb-8 text-sm">
        <ol className="flex items-center space-x-2">
          <li><Link href="/" className="text-gray-600 hover:text-primary">Home</Link></li>
          <li className="text-gray-400">/</li>
          <li><Link href="/products" className="text-gray-600 hover:text-primary">Products</Link></li>
          <li className="text-gray-400">/</li>
          <li><Link href={`/products?category=${product.category.slug}`} className="text-gray-600 hover:text-primary">{product.category.name}</Link></li>
          <li className="text-gray-400">/</li>
          <li className="text-gray-900 font-medium">{product.name}</li>
        </ol>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Product Images */}
        <div>
          {/* Main Image */}
          <div className="aspect-square mb-4 overflow-hidden rounded-lg border">
            {product.images.length > 0 ? (
              <Image
                src={product.images[selectedImage]?.url || ''}
                alt={product.images[selectedImage]?.altText || product.name}
                width={600}
                height={600}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                <span className="text-gray-400">No Image Available</span>
              </div>
            )}
          </div>

          {/* Thumbnail Images */}
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {product.images.map((image, index) => (
                <button
                  key={image.id}
                  onClick={() => setSelectedImage(index)}
                  className={`aspect-square overflow-hidden rounded border-2 ${
                    selectedImage === index ? 'border-primary' : 'border-gray-200'
                  }`}
                >
                  <Image
                    src={image.url}
                    alt={image.altText || `${product.name} ${index + 1}`}
                    width={120}
                    height={120}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          {/* Header */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <Link href={`/brands/${product.brand.slug}`} className="text-sm text-gray-600 hover:text-primary">
                {product.brand.name}
              </Link>
              <Button variant="ghost" size="icon" onClick={() => setIsWishlisted(!isWishlisted)}>
                <Heart className={`h-5 w-5 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`} />
              </Button>
            </div>
            <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
            <div className="flex items-center space-x-3 mb-4">
              <div className="flex items-center space-x-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < Math.floor(product.avgRating)
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-gray-300'
                    }`}
                  />
                ))}
                <span className="text-sm font-medium ml-1">{product.avgRating}</span>
                <span className="text-sm text-gray-500">({product.reviewCount} reviews)</span>
              </div>
            </div>
          </div>

          {/* Badges */}
          <div className="flex flex-wrap gap-2">
            {product.isNew && <Badge className="bg-green-600">New</Badge>}
            {product.isFeatured && <Badge variant="secondary">Featured</Badge>}
            {product.discountPercentage > 0 && (
              <Badge variant="destructive">-{product.discountPercentage}% Off</Badge>
            )}
          </div>

          {/* Price */}
          <div className="space-y-2">
            <div className="flex items-center space-x-3">
              <span className="text-3xl font-bold">${product.currentPrice.toFixed(2)}</span>
              {product.originalPrice && product.originalPrice > product.currentPrice && (
                <span className="text-xl text-gray-500 line-through">
                  ${product.originalPrice.toFixed(2)}
                </span>
              )}
            </div>
            {product.salePrice && (
              <p className="text-green-600 font-medium">
                You save ${(product.originalPrice! - product.currentPrice).toFixed(2)}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <p className="text-gray-700">{product.shortDesc || product.description}</p>
          </div>

          {/* Color Selection */}
          {product.availableColors.length > 0 && (
            <div>
              <label className="text-sm font-medium mb-3 block">
                Color: {product.availableColors.find(c => c.id === selectedColor)?.name}
              </label>
              <div className="flex space-x-2">
                {product.availableColors.map((color) => (
                  <button
                    key={color.id}
                    onClick={() => {
                      setSelectedColor(color.id);
                      setSelectedSize(''); // Reset size when color changes
                    }}
                    className={`w-8 h-8 rounded-full border-2 ${
                      selectedColor === color.id
                        ? 'border-primary ring-2 ring-primary/20'
                        : 'border-gray-300'
                    }`}
                    style={{ backgroundColor: color.hexCode }}
                    title={color.name}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Size Selection */}
          {selectedColor && product.colorVariants[selectedColor] && (
            <div>
              <label className="text-sm font-medium mb-3 block">
                Size: {product.availableSizes.find(s => s.id === selectedSize)?.name || 'Please select'}
              </label>
              <div className="grid grid-cols-4 gap-2">
                {product.colorVariants[selectedColor].sizes.map((size) => (
                  <Button
                    key={size.id}
                    variant={selectedSize === size.id ? 'default' : 'outline'}
                    disabled={!size.isAvailable}
                    onClick={() => setSelectedSize(size.id)}
                    className="relative"
                  >
                    {size.name}
                    {!size.isAvailable && (
                      <div className="absolute inset-0 bg-gray-100/50 flex items-center justify-center">
                        <span className="text-xs text-gray-500">Out</span>
                      </div>
                    )}
                  </Button>
                ))}
              </div>
              <p className="text-sm text-gray-600 mt-2">
                <Link href="/help/size-guide" className="hover:text-primary">Size guide</Link>
              </p>
            </div>
          )}

          {/* Quantity */}
          <div>
            <label className="text-sm font-medium mb-3 block">Quantity</label>
            <div className="flex items-center space-x-3">
              <div className="flex items-center border rounded">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="px-4 py-2 min-w-[60px] text-center">{quantity}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    const variant = getSelectedVariant();
                    if (variant && quantity < variant.stock) {
                      setQuantity(quantity + 1);
                    }
                  }}
                  disabled={(() => {
                    const variant = getSelectedVariant();
                    return !variant || quantity >= variant.stock;
                  })()}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {(() => {
                const variant = getSelectedVariant();
                return variant && (
                  <span className="text-sm text-gray-600">
                    {variant.stock} available
                  </span>
                );
              })()}
            </div>
          </div>

          {/* Add to Cart */}
          <div className="space-y-3">
            <Button
              size="lg"
              className="w-full"
              disabled={isAddToCartDisabled()}
              onClick={handleAddToCart}
            >
              <ShoppingCart className="h-5 w-5 mr-2" />
              Add to Cart
            </Button>

            {(!selectedColor || !selectedSize) && (
              <p className="text-sm text-gray-600 text-center">
                Please select color and size
              </p>
            )}
          </div>

          {/* Features */}
          <div className="grid grid-cols-3 gap-4 py-4">
            <div className="text-center">
              <Truck className="h-6 w-6 mx-auto mb-2 text-gray-600" />
              <p className="text-sm font-medium">Free Shipping</p>
              <p className="text-xs text-gray-600">On orders $75+</p>
            </div>
            <div className="text-center">
              <RotateCcw className="h-6 w-6 mx-auto mb-2 text-gray-600" />
              <p className="text-sm font-medium">Easy Returns</p>
              <p className="text-xs text-gray-600">30-day policy</p>
            </div>
            <div className="text-center">
              <Shield className="h-6 w-6 mx-auto mb-2 text-gray-600" />
              <p className="text-sm font-medium">Warranty</p>
              <p className="text-xs text-gray-600">Quality guarantee</p>
            </div>
          </div>
        </div>
      </div>

      {/* Product Details Tabs */}
      <div className="mt-16">
        <Tabs defaultValue="description" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="description">Description</TabsTrigger>
            <TabsTrigger value="specifications">Specifications</TabsTrigger>
            <TabsTrigger value="reviews">Reviews ({product.reviewCount})</TabsTrigger>
            <TabsTrigger value="size-fit">Size & Fit</TabsTrigger>
          </TabsList>

          <TabsContent value="description" className="mt-6">
            <Card>
              <CardContent className="p-6">
                <div className="prose max-w-none">
                  <p>{product.description}</p>
                  {product.technology && (
                    <div className="mt-4">
                      <h4 className="font-semibold mb-2">Technology</h4>
                      <p>{product.technology}</p>
                    </div>
                  )}
                  {product.sustainabilityInfo && (
                    <div className="mt-4">
                      <h4 className="font-semibold mb-2">Sustainability</h4>
                      <p>{product.sustainabilityInfo}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="specifications" className="mt-6">
            <Card>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold mb-2">Product Details</h4>
                    <dl className="space-y-2">
                      <div className="flex justify-between">
                        <dt className="text-gray-600">SKU:</dt>
                        <dd>{product.sku}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-gray-600">Brand:</dt>
                        <dd>{product.brand.name}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-gray-600">Category:</dt>
                        <dd>{product.category.name}</dd>
                      </div>
                      {product.material && (
                        <div className="flex justify-between">
                          <dt className="text-gray-600">Material:</dt>
                          <dd>{product.material}</dd>
                        </div>
                      )}
                    </dl>
                  </div>
                  {product.careInstructions && (
                    <div>
                      <h4 className="font-semibold mb-2">Care Instructions</h4>
                      <p className="text-gray-700">{product.careInstructions}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reviews" className="mt-6">
            <Card>
              <CardContent className="p-6">
                {product.reviews.length > 0 ? (
                  <div className="space-y-6">
                    {product.reviews.map((review) => (
                      <div key={review.id} className="border-b pb-6 last:border-b-0">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <div className="flex items-center space-x-2 mb-1">
                              <div className="flex">
                                {Array.from({ length: 5 }).map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`h-4 w-4 ${
                                      i < review.rating
                                        ? 'fill-yellow-400 text-yellow-400'
                                        : 'text-gray-300'
                                    }`}
                                  />
                                ))}
                              </div>
                              {review.isVerified && (
                                <Badge variant="secondary" className="text-xs">Verified Purchase</Badge>
                              )}
                            </div>
                            <p className="font-medium">
                              {review.user.firstName} {review.user.lastName?.[0]}.
                            </p>
                          </div>
                          <span className="text-sm text-gray-500">
                            {new Date(review.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        {review.title && (
                          <h5 className="font-medium mb-2">{review.title}</h5>
                        )}
                        <p className="text-gray-700">{review.content}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-gray-600">No reviews yet. Be the first to review this product!</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="size-fit" className="mt-6">
            <Card>
              <CardContent className="p-6">
                <div className="space-y-4">
                  <h4 className="font-semibold">Size Guide</h4>
                  <p className="text-gray-700">
                    This product runs true to size. We recommend ordering your regular size.
                  </p>
                  <div className="mt-4">
                    <Link href="/help/size-guide" className="text-primary hover:underline">
                      View complete size guide →
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Related Products */}
      {product.relatedProducts.length > 0 && (
        <div className="mt-16">
          <h2 className="text-2xl font-bold mb-8">You May Also Like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {product.relatedProducts.map((relatedProduct) => (
              <Link key={relatedProduct.id} href={`/products/${relatedProduct.slug}`}>
                <Card className="group hover:shadow-lg transition-shadow">
                  <div className="relative h-48 overflow-hidden rounded-t-lg">
                    {relatedProduct.image ? (
                      <Image
                        src={relatedProduct.image.url}
                        alt={relatedProduct.image.altText || relatedProduct.name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                        <span className="text-gray-400">No Image</span>
                      </div>
                    )}
                  </div>
                  <CardContent className="p-4">
                    <div className="space-y-2">
                      <div className="text-sm text-gray-600">{relatedProduct.brand.name}</div>
                      <h3 className="font-medium line-clamp-2">{relatedProduct.name}</h3>
                      <div className="font-bold">${relatedProduct.currentPrice.toFixed(2)}</div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
