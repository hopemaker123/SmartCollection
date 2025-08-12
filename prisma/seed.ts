import { PrismaClient, Role, BannerType, BannerPriority, BannerStatus, SizeCategory } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@stepstyle.com' },
    update: {},
    create: {
      email: 'admin@stepstyle.com',
      password: hashedPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: Role.ADMIN,
      isVerified: true,
    },
  });

  // Create demo customer
  const customerPassword = await bcrypt.hash('customer123', 10);
  const customerUser = await prisma.user.upsert({
    where: { email: 'john.doe@example.com' },
    update: {},
    create: {
      email: 'john.doe@example.com',
      password: customerPassword,
      firstName: 'John',
      lastName: 'Doe',
      phone: '+1234567890',
      role: Role.CUSTOMER,
      isVerified: true,
      loyaltyPoints: 250,
    },
  });

  // Create categories
  const menCategory = await prisma.category.upsert({
    where: { slug: 'men' },
    update: {},
    create: {
      name: "Men's Shoes",
      slug: 'men',
      description: 'Premium footwear for men',
      isActive: true,
      sortOrder: 1,
    },
  });

  const womenCategory = await prisma.category.upsert({
    where: { slug: 'women' },
    update: {},
    create: {
      name: "Women's Shoes",
      slug: 'women',
      description: 'Stylish footwear for women',
      isActive: true,
      sortOrder: 2,
    },
  });

  const kidsCategory = await prisma.category.upsert({
    where: { slug: 'kids' },
    update: {},
    create: {
      name: "Kids' Shoes",
      slug: 'kids',
      description: 'Comfortable shoes for children',
      isActive: true,
      sortOrder: 3,
    },
  });

  // Create subcategories for men
  const menSneakers = await prisma.category.upsert({
    where: { slug: 'men-sneakers' },
    update: {},
    create: {
      name: 'Sneakers',
      slug: 'men-sneakers',
      description: 'Casual and athletic sneakers for men',
      parentId: menCategory.id,
      isActive: true,
      sortOrder: 1,
    },
  });

  const menDress = await prisma.category.upsert({
    where: { slug: 'men-dress' },
    update: {},
    create: {
      name: 'Dress Shoes',
      slug: 'men-dress',
      description: 'Formal footwear for men',
      parentId: menCategory.id,
      isActive: true,
      sortOrder: 2,
    },
  });

  const menBoots = await prisma.category.upsert({
    where: { slug: 'men-boots' },
    update: {},
    create: {
      name: 'Boots',
      slug: 'men-boots',
      description: 'Durable boots for men',
      parentId: menCategory.id,
      isActive: true,
      sortOrder: 3,
    },
  });

  // Create subcategories for women
  const womenHeels = await prisma.category.upsert({
    where: { slug: 'women-heels' },
    update: {},
    create: {
      name: 'Heels',
      slug: 'women-heels',
      description: 'Elegant heels for women',
      parentId: womenCategory.id,
      isActive: true,
      sortOrder: 1,
    },
  });

  const womenFlats = await prisma.category.upsert({
    where: { slug: 'women-flats' },
    update: {},
    create: {
      name: 'Flats',
      slug: 'women-flats',
      description: 'Comfortable flats for women',
      parentId: womenCategory.id,
      isActive: true,
      sortOrder: 2,
    },
  });

  const womenSneakers = await prisma.category.upsert({
    where: { slug: 'women-sneakers' },
    update: {},
    create: {
      name: 'Sneakers',
      slug: 'women-sneakers',
      description: 'Stylish sneakers for women',
      parentId: womenCategory.id,
      isActive: true,
      sortOrder: 3,
    },
  });

  // Create brands
  const nike = await prisma.brand.upsert({
    where: { slug: 'nike' },
    update: {},
    create: {
      name: 'Nike',
      slug: 'nike',
      description: 'Just Do It',
      isActive: true,
      isFeatured: true,
    },
  });

  const adidas = await prisma.brand.upsert({
    where: { slug: 'adidas' },
    update: {},
    create: {
      name: 'Adidas',
      slug: 'adidas',
      description: 'Impossible is Nothing',
      isActive: true,
      isFeatured: true,
    },
  });

  const coleHaan = await prisma.brand.upsert({
    where: { slug: 'cole-haan' },
    update: {},
    create: {
      name: 'Cole Haan',
      slug: 'cole-haan',
      description: 'Premium leather footwear',
      isActive: true,
      isFeatured: true,
    },
  });

  const allbirds = await prisma.brand.upsert({
    where: { slug: 'allbirds' },
    update: {},
    create: {
      name: 'Allbirds',
      slug: 'allbirds',
      description: 'Sustainable and comfortable shoes',
      isActive: true,
      isFeatured: false,
    },
  });

  // Create sizes
  const menSizes = ['7', '7.5', '8', '8.5', '9', '9.5', '10', '10.5', '11', '11.5', '12', '12.5', '13'];
  const womenSizes = ['5', '5.5', '6', '6.5', '7', '7.5', '8', '8.5', '9', '9.5', '10', '10.5', '11'];
  const kidsSizes = ['1', '1.5', '2', '2.5', '3', '3.5', '4', '4.5', '5', '5.5', '6', '6.5', '7'];

  for (const [index, size] of menSizes.entries()) {
    await prisma.size.upsert({
      where: { name_category: { name: size, category: SizeCategory.MENS } },
      update: {},
      create: {
        name: size,
        category: SizeCategory.MENS,
        sortOrder: index,
        isActive: true,
      },
    });
  }

  for (const [index, size] of womenSizes.entries()) {
    await prisma.size.upsert({
      where: { name_category: { name: size, category: SizeCategory.WOMENS } },
      update: {},
      create: {
        name: size,
        category: SizeCategory.WOMENS,
        sortOrder: index,
        isActive: true,
      },
    });
  }

  for (const [index, size] of kidsSizes.entries()) {
    await prisma.size.upsert({
      where: { name_category: { name: size, category: SizeCategory.KIDS } },
      update: {},
      create: {
        name: size,
        category: SizeCategory.KIDS,
        sortOrder: index,
        isActive: true,
      },
    });
  }

  // Create colors
  const colors = [
    { name: 'Black', hexCode: '#000000' },
    { name: 'White', hexCode: '#FFFFFF' },
    { name: 'Brown', hexCode: '#8B4513' },
    { name: 'Navy', hexCode: '#000080' },
    { name: 'Red', hexCode: '#FF0000' },
    { name: 'Blue', hexCode: '#0000FF' },
    { name: 'Green', hexCode: '#008000' },
    { name: 'Gray', hexCode: '#808080' },
    { name: 'Tan', hexCode: '#D2B48C' },
    { name: 'Pink', hexCode: '#FFC0CB' },
  ];

  for (const color of colors) {
    await prisma.color.upsert({
      where: { name: color.name },
      update: {},
      create: {
        name: color.name,
        hexCode: color.hexCode,
        isActive: true,
      },
    });
  }

  // Get created colors and sizes for product variants
  const blackColor = await prisma.color.findUnique({ where: { name: 'Black' } });
  const whiteColor = await prisma.color.findUnique({ where: { name: 'White' } });
  const navyColor = await prisma.color.findUnique({ where: { name: 'Navy' } });
  const redColor = await prisma.color.findUnique({ where: { name: 'Red' } });

  const menSize9 = await prisma.size.findUnique({ where: { name_category: { name: '9', category: SizeCategory.MENS } } });
  const menSize10 = await prisma.size.findUnique({ where: { name_category: { name: '10', category: SizeCategory.MENS } } });
  const menSize11 = await prisma.size.findUnique({ where: { name_category: { name: '11', category: SizeCategory.MENS } } });

  const womenSize7 = await prisma.size.findUnique({ where: { name_category: { name: '7', category: SizeCategory.WOMENS } } });
  const womenSize8 = await prisma.size.findUnique({ where: { name_category: { name: '8', category: SizeCategory.WOMENS } } });
  const womenSize9 = await prisma.size.findUnique({ where: { name_category: { name: '9', category: SizeCategory.WOMENS } } });

  // Create sample products
  const airMax90 = await prisma.product.upsert({
    where: { slug: 'nike-air-max-90' },
    update: {},
    create: {
      name: 'Nike Air Max 90',
      slug: 'nike-air-max-90',
      description: 'The Nike Air Max 90 stays true to its OG running roots with the iconic Waffle outsole, stitched overlays and classic TPU details.',
      shortDesc: 'Classic Nike Air Max with iconic design',
      sku: 'NIKE-AM90-001',
      brandId: nike.id,
      categoryId: menSneakers.id,
      basePrice: 120.00,
      isActive: true,
      isFeatured: true,
      isNew: false,
      weight: 1.2,
      material: 'Leather and synthetic',
      careInstructions: 'Clean with damp cloth',
      technology: 'Air Max cushioning',
    },
  });

  const ultraBoost = await prisma.product.upsert({
    where: { slug: 'adidas-ultraboost-22' },
    update: {},
    create: {
      name: 'Adidas Ultraboost 22',
      slug: 'adidas-ultraboost-22',
      description: 'These running shoes return energy with every step thanks to responsive BOOST midsole cushioning.',
      shortDesc: 'Energy-returning running shoes',
      sku: 'ADIDAS-UB22-001',
      brandId: adidas.id,
      categoryId: menSneakers.id,
      basePrice: 180.00,
      salePrice: 144.00,
      isActive: true,
      isFeatured: true,
      isNew: true,
      weight: 1.1,
      material: 'Primeknit upper',
      careInstructions: 'Machine washable',
      technology: 'BOOST midsole',
    },
  });

  const grandCourt = await prisma.product.upsert({
    where: { slug: 'cole-haan-grand-court' },
    update: {},
    create: {
      name: 'Cole Haan Grand Court Sneaker',
      slug: 'cole-haan-grand-court',
      description: 'A sophisticated take on the classic court shoe with premium leather and modern comfort technology.',
      shortDesc: 'Premium leather court sneaker',
      sku: 'CH-GC-001',
      brandId: coleHaan.id,
      categoryId: menSneakers.id,
      basePrice: 150.00,
      isActive: true,
      isFeatured: false,
      isNew: false,
      weight: 1.3,
      material: 'Premium leather',
      careInstructions: 'Use leather conditioner',
      technology: 'Grand.OS technology',
    },
  });

  const womenAirMax = await prisma.product.upsert({
    where: { slug: 'nike-air-max-97-women' },
    update: {},
    create: {
      name: "Nike Air Max 97 Women's",
      slug: 'nike-air-max-97-women',
      description: "The Nike Air Max 97 brings the design language of innovation to the world of footwear.",
      shortDesc: 'Innovative design meets comfort',
      sku: 'NIKE-AM97W-001',
      brandId: nike.id,
      categoryId: womenSneakers.id,
      basePrice: 170.00,
      isActive: true,
      isFeatured: true,
      isNew: false,
      weight: 1.0,
      material: 'Synthetic and textile',
      careInstructions: 'Clean with damp cloth',
      technology: 'Max Air units',
    },
  });

  // Create product variants
  if (blackColor && whiteColor && navyColor && redColor && menSize9 && menSize10 && menSize11 && womenSize7 && womenSize8 && womenSize9) {
    // Air Max 90 variants
    await prisma.productVariant.createMany({
      data: [
        { productId: airMax90.id, colorId: blackColor.id, sizeId: menSize9.id, sku: 'NIKE-AM90-001-BLK-9', stock: 15 },
        { productId: airMax90.id, colorId: blackColor.id, sizeId: menSize10.id, sku: 'NIKE-AM90-001-BLK-10', stock: 20 },
        { productId: airMax90.id, colorId: blackColor.id, sizeId: menSize11.id, sku: 'NIKE-AM90-001-BLK-11', stock: 12 },
        { productId: airMax90.id, colorId: whiteColor.id, sizeId: menSize9.id, sku: 'NIKE-AM90-001-WHT-9', stock: 18 },
        { productId: airMax90.id, colorId: whiteColor.id, sizeId: menSize10.id, sku: 'NIKE-AM90-001-WHT-10', stock: 25 },
        { productId: airMax90.id, colorId: whiteColor.id, sizeId: menSize11.id, sku: 'NIKE-AM90-001-WHT-11', stock: 10 },
      ]
    });

    // Ultraboost variants
    await prisma.productVariant.createMany({
      data: [
        { productId: ultraBoost.id, colorId: blackColor.id, sizeId: menSize9.id, sku: 'ADIDAS-UB22-001-BLK-9', stock: 12 },
        { productId: ultraBoost.id, colorId: blackColor.id, sizeId: menSize10.id, sku: 'ADIDAS-UB22-001-BLK-10', stock: 16 },
        { productId: ultraBoost.id, colorId: navyColor.id, sizeId: menSize9.id, sku: 'ADIDAS-UB22-001-NAV-9', stock: 8 },
        { productId: ultraBoost.id, colorId: navyColor.id, sizeId: menSize10.id, sku: 'ADIDAS-UB22-001-NAV-10', stock: 14 },
      ]
    });

    // Women's Air Max 97 variants
    await prisma.productVariant.createMany({
      data: [
        { productId: womenAirMax.id, colorId: whiteColor.id, sizeId: womenSize7.id, sku: 'NIKE-AM97W-001-WHT-7', stock: 20 },
        { productId: womenAirMax.id, colorId: whiteColor.id, sizeId: womenSize8.id, sku: 'NIKE-AM97W-001-WHT-8', stock: 18 },
        { productId: womenAirMax.id, colorId: redColor.id, sizeId: womenSize7.id, sku: 'NIKE-AM97W-001-RED-7', stock: 12 },
        { productId: womenAirMax.id, colorId: redColor.id, sizeId: womenSize8.id, sku: 'NIKE-AM97W-001-RED-8', stock: 15 },
      ]
    });
  }

  // Create product images
  await prisma.productImage.createMany({
    data: [
      { productId: airMax90.id, url: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600', altText: 'Nike Air Max 90 Black', isPrimary: true, sortOrder: 0 },
      { productId: airMax90.id, url: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=600', altText: 'Nike Air Max 90 Side View', isPrimary: false, sortOrder: 1 },

      { productId: ultraBoost.id, url: 'https://images.unsplash.com/photo-1584464491033-06628f3a6b7b?w=600', altText: 'Adidas Ultraboost 22', isPrimary: true, sortOrder: 0 },
      { productId: ultraBoost.id, url: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600', altText: 'Adidas Ultraboost Side', isPrimary: false, sortOrder: 1 },

      { productId: grandCourt.id, url: 'https://images.unsplash.com/photo-1605408499391-6368c628ef42?w=600', altText: 'Cole Haan Grand Court', isPrimary: true, sortOrder: 0 },

      { productId: womenAirMax.id, url: 'https://images.unsplash.com/photo-1595341888016-a392ef81b7de?w=600', altText: "Nike Air Max 97 Women's", isPrimary: true, sortOrder: 0 },
    ]
  });

  // Create sample reviews
  await prisma.review.createMany({
    data: [
      {
        productId: airMax90.id,
        userId: customerUser.id,
        rating: 5,
        title: 'Amazing comfort!',
        content: 'These shoes are incredibly comfortable and look great. Perfect for daily wear.',
        isVerified: true,
        isHelpful: 12,
      },
      {
        productId: ultraBoost.id,
        userId: customerUser.id,
        rating: 4,
        title: 'Great for running',
        content: 'The energy return is noticeable when running. Highly recommend for athletes.',
        isVerified: true,
        isHelpful: 8,
      },
    ]
  });

  // Create notification banners
  await prisma.notificationBanner.createMany({
    data: [
      {
        title: 'Welcome to StepStyle!',
        content: 'Get 15% off your first order with code WELCOME15',
        type: BannerType.PROMOTIONAL,
        priority: BannerPriority.HIGH,
        status: BannerStatus.ACTIVE,
        backgroundColor: '#3B82F6',
        textColor: '#FFFFFF',
        linkUrl: '/products',
        ctaText: 'Shop Now',
        startDate: new Date(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      },
      {
        title: 'Free Shipping',
        content: 'Free shipping on orders over $75',
        type: BannerType.INFORMATIONAL,
        priority: BannerPriority.MEDIUM,
        status: BannerStatus.ACTIVE,
        backgroundColor: '#10B981',
        textColor: '#FFFFFF',
      },
      {
        title: 'New Spring Collection',
        content: 'Discover the latest styles for spring',
        type: BannerType.INFORMATIONAL,
        priority: BannerPriority.MEDIUM,
        status: BannerStatus.ACTIVE,
        backgroundColor: '#F59E0B',
        textColor: '#000000',
        linkUrl: '/collections/spring',
        ctaText: 'Shop Spring',
      },
    ]
  });

  console.log('Database seeded successfully!');
  console.log(`Admin user: admin@stepstyle.com / admin123`);
  console.log(`Customer user: john.doe@example.com / customer123`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
