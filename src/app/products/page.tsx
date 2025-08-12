'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Search, Filter, Grid3X3, List, Heart, Star, ChevronDown, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface Product {
  id: string;
  name: string;
  slug: string;
  brand: { name: string; slug: string };
  currentPrice: number;
  originalPrice?: number;
  discountPercentage: number;
  image: { url: string; altText: string } | null;
  avgRating: number;
  reviewCount: number;
  isNew: boolean;
  isFeatured: boolean;
  totalStock: number;
  availableSizes: string[];
  availableColors: { name: string; hexCode: string }[];
}

interface Filters {
  search?: string;
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  color?: string;
  size?: string;
  material?: string;
  rating?: number;
  inStock?: boolean;
  sortBy: string;
  featured?: boolean;
  isNew?: boolean;
  onSale?: boolean;
}

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [filters, setFilters] = useState<Filters>({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    brand: searchParams.get('brand') || '',
    sortBy: searchParams.get('sortBy') || 'newest',
  });

  // Mock filter options - replace with API calls
  const filterOptions = {
    brands: ['Nike', 'Adidas', 'Cole Haan', 'Allbirds', 'New Balance', 'Puma'],
    colors: [
      { name: 'Black', hexCode: '#000000' },
      { name: 'White', hexCode: '#FFFFFF' },
      { name: 'Brown', hexCode: '#8B4513' },
      { name: 'Navy', hexCode: '#000080' },
      { name: 'Red', hexCode: '#FF0000' },
      { name: 'Blue', hexCode: '#0000FF' },
      { name: 'Green', hexCode: '#008000' },
      { name: 'Gray', hexCode: '#808080' },
    ],
    sizes: ['6', '6.5', '7', '7.5', '8', '8.5', '9', '9.5', '10', '10.5', '11', '11.5', '12'],
    materials: ['Leather', 'Canvas', 'Synthetic', 'Mesh', 'Suede'],
    categories: [
      { name: "Men's Sneakers", value: 'men-sneakers' },
      { name: "Men's Dress", value: 'men-dress' },
      { name: "Men's Boots", value: 'men-boots' },
      { name: "Women's Heels", value: 'women-heels' },
      { name: "Women's Flats", value: 'women-flats' },
      { name: "Women's Sneakers", value: 'women-sneakers' },
      { name: "Kids' Collection", value: 'kids' },
    ],
  };

  useEffect(() => {
    fetchProducts();
  }, [filters, currentPage]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          params.append(key, value.toString());
        }
      });
      params.append('page', currentPage.toString());
      params.append('limit', '24');

      const response = await fetch(`/api/products?${params}`);
      if (response.ok) {
        const data = await response.json();
        setProducts(data.products || []);
        setTotalPages(data.pagination?.totalPages || 1);
        setTotalCount(data.pagination?.totalCount || 0);
      }
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateFilter = (key: keyof Filters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      category: '',
      brand: '',
      sortBy: 'newest',
    });
    setCurrentPage(1);
  };

  const activeFiltersCount = Object.entries(filters).filter(([key, value]) =>
    key !== 'sortBy' && value !== undefined && value !== ''
  ).length;

  const FiltersPanel = () => (
    <div className="space-y-6">
      {/* Search */}
      <div>
        <label className="text-sm font-medium mb-2 block">Search</label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search products..."
            value={filters.search || ''}
            onChange={(e) => updateFilter('search', e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Category */}
      <div>
        <label className="text-sm font-medium mb-2 block">Category</label>
        <Select value={filters.category || ''} onValueChange={(value) => updateFilter('category', value)}>
          <SelectTrigger>
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Categories</SelectItem>
            {filterOptions.categories.map((category) => (
              <SelectItem key={category.value} value={category.value}>
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Brand */}
      <div>
        <label className="text-sm font-medium mb-2 block">Brand</label>
        <Select value={filters.brand || ''} onValueChange={(value) => updateFilter('brand', value)}>
          <SelectTrigger>
            <SelectValue placeholder="All Brands" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Brands</SelectItem>
            {filterOptions.brands.map((brand) => (
              <SelectItem key={brand} value={brand.toLowerCase()}>
                {brand}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Price Range */}
      <div>
        <label className="text-sm font-medium mb-2 block">Price Range</label>
        <div className="flex space-x-2">
          <Input
            type="number"
            placeholder="Min"
            value={filters.minPrice || ''}
            onChange={(e) => updateFilter('minPrice', e.target.value ? Number(e.target.value) : undefined)}
          />
          <Input
            type="number"
            placeholder="Max"
            value={filters.maxPrice || ''}
            onChange={(e) => updateFilter('maxPrice', e.target.value ? Number(e.target.value) : undefined)}
          />
        </div>
      </div>

      {/* Color */}
      <div>
        <label className="text-sm font-medium mb-2 block">Color</label>
        <div className="grid grid-cols-4 gap-2">
          {filterOptions.colors.map((color) => (
            <button
              key={color.name}
              onClick={() => updateFilter('color', filters.color === color.name ? '' : color.name)}
              className={`w-8 h-8 rounded-full border-2 ${
                filters.color === color.name ? 'border-primary ring-2 ring-primary/20' : 'border-gray-300'
              }`}
              style={{ backgroundColor: color.hexCode }}
              title={color.name}
            />
          ))}
        </div>
      </div>

      {/* Size */}
      <div>
        <label className="text-sm font-medium mb-2 block">Size</label>
        <div className="grid grid-cols-3 gap-2">
          {filterOptions.sizes.map((size) => (
            <Button
              key={size}
              variant={filters.size === size ? 'default' : 'outline'}
              size="sm"
              onClick={() => updateFilter('size', filters.size === size ? '' : size)}
            >
              {size}
            </Button>
          ))}
        </div>
      </div>

      {/* Rating */}
      <div>
        <label className="text-sm font-medium mb-2 block">Minimum Rating</label>
        <div className="space-y-2">
          {[4, 3, 2, 1].map((rating) => (
            <button
              key={rating}
              onClick={() => updateFilter('rating', filters.rating === rating ? undefined : rating)}
              className={`flex items-center space-x-2 w-full p-2 rounded ${
                filters.rating === rating ? 'bg-primary text-white' : 'hover:bg-gray-100'
              }`}
            >
              <div className="flex">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm">& Up</span>
            </button>
          ))}
        </div>
      </div>

      {/* Additional Filters */}
      <div className="space-y-3">
        <label className="text-sm font-medium block">Additional Filters</label>
        <div className="space-y-2">
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={filters.inStock || false}
              onChange={(e) => updateFilter('inStock', e.target.checked)}
              className="rounded"
            />
            <span className="text-sm">In Stock Only</span>
          </label>
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={filters.onSale || false}
              onChange={(e) => updateFilter('onSale', e.target.checked)}
              className="rounded"
            />
            <span className="text-sm">On Sale</span>
          </label>
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={filters.isNew || false}
              onChange={(e) => updateFilter('isNew', e.target.checked)}
              className="rounded"
            />
            <span className="text-sm">New Arrivals</span>
          </label>
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={filters.featured || false}
              onChange={(e) => updateFilter('featured', e.target.checked)}
              className="rounded"
            />
            <span className="text-sm">Featured</span>
          </label>
        </div>
      </div>

      {/* Clear Filters */}
      {activeFiltersCount > 0 && (
        <Button variant="outline" onClick={clearFilters} className="w-full">
          Clear All Filters ({activeFiltersCount})
        </Button>
      )}
    </div>
  );

  const ProductCard = ({ product }: { product: Product }) => (
    <Link href={`/products/${product.slug}`}>
      <Card className="group h-full hover:shadow-lg transition-all duration-300">
        <div className="relative">
          <div className={`relative ${viewMode === 'grid' ? 'h-48' : 'h-32'} overflow-hidden rounded-t-lg`}>
            {product.image ? (
              <Image
                src={product.image.url}
                alt={product.image.altText || product.name}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
              />
            ) : (
              <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                <span className="text-gray-400">No Image</span>
              </div>
            )}
          </div>

          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {product.isNew && (
              <Badge className="bg-green-600">New</Badge>
            )}
            {product.discountPercentage > 0 && (
              <Badge variant="destructive">
                -{product.discountPercentage}%
              </Badge>
            )}
            {product.isFeatured && (
              <Badge variant="secondary">Featured</Badge>
            )}
          </div>

          {/* Wishlist Button */}
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-2 right-2 bg-white/80 hover:bg-white"
            onClick={(e) => {
              e.preventDefault();
              // Add to wishlist functionality
            }}
          >
            <Heart className="h-4 w-4" />
          </Button>
        </div>

        <CardContent className="p-4">
          <div className={`space-y-2 ${viewMode === 'list' ? 'flex-1' : ''}`}>
            <div className="text-sm text-gray-600">{product.brand.name}</div>
            <h3 className="font-medium line-clamp-2">{product.name}</h3>

            {/* Rating */}
            <div className="flex items-center space-x-1">
              <div className="flex">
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
              </div>
              <span className="text-sm font-medium">{product.avgRating}</span>
              <span className="text-sm text-gray-500">({product.reviewCount})</span>
            </div>

            {/* Price */}
            <div className="flex items-center space-x-2">
              <span className="font-bold text-lg">${product.currentPrice.toFixed(2)}</span>
              {product.originalPrice && product.originalPrice > product.currentPrice && (
                <span className="text-sm text-gray-500 line-through">
                  ${product.originalPrice.toFixed(2)}
                </span>
              )}
            </div>

            {/* Stock Status */}
            <div className="text-sm">
              {product.totalStock > 0 ? (
                <span className="text-green-600">In Stock ({product.totalStock})</span>
              ) : (
                <span className="text-red-600">Out of Stock</span>
              )}
            </div>

            {/* Available Sizes Preview */}
            <div className="flex items-center space-x-1">
              <span className="text-xs text-gray-500">Sizes:</span>
              <div className="flex space-x-1">
                {product.availableSizes.slice(0, 4).map((size) => (
                  <span key={size} className="text-xs bg-gray-100 px-1 rounded">
                    {size}
                  </span>
                ))}
                {product.availableSizes.length > 4 && (
                  <span className="text-xs text-gray-500">+{product.availableSizes.length - 4}</span>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );

  return (
    <div className="container py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">
            {filters.category
              ? filterOptions.categories.find(c => c.value === filters.category)?.name || 'Products'
              : 'All Products'
            }
          </h1>
          <p className="text-gray-600">
            {loading ? 'Loading...' : `${totalCount} products found`}
          </p>
        </div>

        <div className="flex items-center space-x-4 mt-4 md:mt-0">
          {/* Sort */}
          <Select value={filters.sortBy} onValueChange={(value) => updateFilter('sortBy', value)}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="price-asc">Price: Low to High</SelectItem>
              <SelectItem value="price-desc">Price: High to Low</SelectItem>
              <SelectItem value="rating">Best Rated</SelectItem>
              <SelectItem value="name">Name A-Z</SelectItem>
            </SelectContent>
          </Select>

          {/* View Mode */}
          <div className="flex rounded-md border">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('grid')}
            >
              <Grid3X3 className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('list')}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="flex gap-8">
        {/* Desktop Filters Sidebar */}
        <div className="hidden lg:block w-64 shrink-0">
          <div className="sticky top-24">
            <div className="border rounded-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-semibold">Filters</h2>
                {activeFiltersCount > 0 && (
                  <Badge variant="secondary">{activeFiltersCount}</Badge>
                )}
              </div>
              <FiltersPanel />
            </div>
          </div>
        </div>

        {/* Mobile Filters */}
        <div className="lg:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" className="mb-4">
                <Filter className="h-4 w-4 mr-2" />
                Filters
                {activeFiltersCount > 0 && (
                  <Badge variant="secondary" className="ml-2">
                    {activeFiltersCount}
                  </Badge>
                )}
              </Button>
            </SheetTrigger>
            <SheetContent side="left">
              <SheetHeader>
                <SheetTitle>Filters</SheetTitle>
              </SheetHeader>
              <div className="mt-6">
                <FiltersPanel />
              </div>
            </SheetContent>
          </Sheet>
        </div>

        {/* Products Grid */}
        <div className="flex-1">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array.from({ length: 12 }).map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <div className="h-48 bg-gray-200 rounded-t-lg" />
                  <CardContent className="p-4 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-1/2" />
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-4 bg-gray-200 rounded w-1/3" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : products.length > 0 ? (
            <>
              <div className={
                viewMode === 'grid'
                  ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'
                  : 'space-y-4'
              }>
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center items-center space-x-2 mt-8">
                  <Button
                    variant="outline"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  >
                    Previous
                  </Button>

                  {Array.from({ length: Math.min(5, totalPages) }).map((_, i) => {
                    const page = i + 1;
                    return (
                      <Button
                        key={page}
                        variant={currentPage === page ? 'default' : 'outline'}
                        onClick={() => setCurrentPage(page)}
                      >
                        {page}
                      </Button>
                    );
                  })}

                  <Button
                    variant="outline"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <Search className="h-12 w-12 mx-auto" />
              </div>
              <h3 className="text-lg font-medium mb-2">No products found</h3>
              <p className="text-gray-600 mb-4">
                Try adjusting your filters or search terms
              </p>
              <Button onClick={clearFilters}>Clear all filters</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
