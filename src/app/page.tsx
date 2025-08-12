import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, Truck, Shield, Heart } from 'lucide-react';

export default function HomePage() {
  // Mock data - replace with actual API calls
  const featuredCategories = [
    {
      name: "Men's Sneakers",
      href: '/products?category=men-sneakers',
      image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400&h=300&fit=crop',
      description: 'Premium athletic and casual sneakers'
    },
    {
      name: "Women's Heels",
      href: '/products?category=women-heels',
      image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=400&h=300&fit=crop',
      description: 'Elegant heels for every occasion'
    },
    {
      name: "Kids' Collection",
      href: '/products?category=kids',
      image: 'https://images.unsplash.com/photo-1514989940723-e8e51635b782?w=400&h=300&fit=crop',
      description: 'Comfortable shoes for growing feet'
    }
  ];

  const featuredProducts = [
    {
      id: '1',
      name: 'Nike Air Max 90',
      brand: 'Nike',
      price: 120.00,
      salePrice: null,
      image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=300&h=300&fit=crop',
      rating: 4.8,
      reviewCount: 127,
      isNew: false,
      href: '/products/nike-air-max-90'
    },
    {
      id: '2',
      name: 'Adidas Ultraboost 22',
      brand: 'Adidas',
      price: 180.00,
      salePrice: 144.00,
      image: 'https://images.unsplash.com/photo-1584464491033-06628f3a6b7b?w=300&h=300&fit=crop',
      rating: 4.9,
      reviewCount: 89,
      isNew: true,
      href: '/products/adidas-ultraboost-22'
    },
    {
      id: '3',
      name: "Nike Air Max 97 Women's",
      brand: 'Nike',
      price: 170.00,
      salePrice: null,
      image: 'https://images.unsplash.com/photo-1595341888016-a392ef81b7de?w=300&h=300&fit=crop',
      rating: 4.7,
      reviewCount: 203,
      isNew: false,
      href: '/products/nike-air-max-97-women'
    },
    {
      id: '4',
      name: 'Cole Haan Grand Court',
      brand: 'Cole Haan',
      price: 150.00,
      salePrice: null,
      image: 'https://images.unsplash.com/photo-1605408499391-6368c628ef42?w=300&h=300&fit=crop',
      rating: 4.6,
      reviewCount: 54,
      isNew: false,
      href: '/products/cole-haan-grand-court'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-gray-900 to-gray-700 text-white">
        <div className="container py-20 lg:py-32">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Step Into Style,<br />
              Walk With Confidence
            </h1>
            <p className="text-xl mb-8 text-gray-300">
              Discover premium footwear that combines style, comfort, and sustainability.
              From athletic performance to formal elegance, find your perfect pair.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button size="lg" asChild>
                <Link href="/products">Shop Now</Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link href="/brands">Explore Brands</Link>
              </Button>
            </div>
          </div>
        </div>
        <div className="absolute inset-0 bg-black/20" />
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1549298916-b41d501d3772?w=1200&h=800&fit=crop)'
          }}
        />
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex items-center space-x-4">
              <div className="flex-shrink-0 w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                <Truck className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="font-semibold">Free Shipping</h3>
                <p className="text-gray-600">On orders over $75</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex-shrink-0 w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                <Shield className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="font-semibold">30-Day Returns</h3>
                <p className="text-gray-600">Hassle-free exchanges</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex-shrink-0 w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                <Heart className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="font-semibold">Expert Fitting</h3>
                <p className="text-gray-600">Size guidance & support</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="py-16">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Shop by Category</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Explore our curated collections of premium footwear for every style and occasion.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredCategories.map((category) => (
              <Link key={category.name} href={category.href}>
                <Card className="group overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="relative h-48 overflow-hidden">
                    <Image
                      src={category.image}
                      alt={category.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <CardContent className="p-6">
                    <h3 className="font-semibold text-lg mb-2">{category.name}</h3>
                    <p className="text-gray-600">{category.description}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-gray-50">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Featured Products</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Discover our most popular shoes, loved by customers worldwide.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <Link key={product.id} href={product.href}>
                <Card className="group h-full hover:shadow-lg transition-shadow">
                  <div className="relative">
                    <div className="relative h-48 overflow-hidden rounded-t-lg">
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="absolute top-2 left-2 flex flex-col gap-1">
                      {product.isNew && (
                        <Badge variant="default" className="bg-green-600">New</Badge>
                      )}
                      {product.salePrice && (
                        <Badge variant="destructive">
                          -{Math.round(((product.price - product.salePrice) / product.price) * 100)}%
                        </Badge>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute top-2 right-2 bg-white/80 hover:bg-white"
                    >
                      <Heart className="h-4 w-4" />
                    </Button>
                  </div>
                  <CardContent className="p-4">
                    <div className="space-y-2">
                      <div className="text-sm text-gray-600">{product.brand}</div>
                      <h3 className="font-medium line-clamp-2">{product.name}</h3>
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm font-medium">{product.rating}</span>
                        <span className="text-sm text-gray-500">({product.reviewCount})</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        {product.salePrice ? (
                          <>
                            <span className="font-bold">${product.salePrice.toFixed(2)}</span>
                            <span className="text-sm text-gray-500 line-through">
                              ${product.price.toFixed(2)}
                            </span>
                          </>
                        ) : (
                          <span className="font-bold">${product.price.toFixed(2)}</span>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
          <div className="text-center mt-8">
            <Button asChild>
              <Link href="/products">View All Products</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-16 bg-primary text-white">
        <div className="container text-center">
          <h2 className="text-3xl font-bold mb-4">Stay Connected</h2>
          <p className="text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
            Subscribe to our newsletter for exclusive offers, new arrivals, and style tips.
          </p>
          <div className="flex max-w-md mx-auto">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-2 rounded-l-lg text-gray-900"
            />
            <Button variant="secondary" className="rounded-l-none">
              Subscribe
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
