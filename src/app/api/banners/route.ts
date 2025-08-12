import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthUser } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    const now = new Date();

    // Build where clause for active banners
    const where: any = {
      status: 'ACTIVE',
      OR: [
        { startDate: null },
        { startDate: { lte: now } }
      ],
      AND: [
        {
          OR: [
            { endDate: null },
            { endDate: { gte: now } }
          ]
        }
      ]
    };

    // Get all active banners
    const banners = await prisma.notificationBanner.findMany({
      where,
      orderBy: [
        { priority: 'desc' },
        { createdAt: 'desc' }
      ],
      include: {
        userNotifications: user ? {
          where: { userId: user.id }
        } : false
      }
    });

    // Filter banners based on targeting and user interaction
    const filteredBanners = banners.filter(banner => {
      // Check if user has dismissed this banner
      if (user && banner.userNotifications) {
        const userNotification = banner.userNotifications[0];
        if (userNotification?.dismissed) {
          return false;
        }
      }

      // Check role targeting
      if (banner.targetRoles) {
        try {
          const targetRoles = JSON.parse(banner.targetRoles);
          if (targetRoles.length > 0) {
            if (!user || !targetRoles.includes(user.role)) {
              return false;
            }
          }
        } catch (e) {
          // Invalid JSON, skip role filtering
        }
      }

      // Check time-based display rules
      if (banner.displayHours) {
        try {
          const displayHours = JSON.parse(banner.displayHours);
          const currentHour = now.getHours();
          if (displayHours.length > 0 && !displayHours.includes(currentHour)) {
            return false;
          }
        } catch (e) {
          // Invalid JSON, skip time filtering
        }
      }

      return true;
    });

    // Apply display rules (max 2 banners, priority order)
    const displayBanners = filteredBanners
      .sort((a, b) => {
        // Priority order: CRITICAL > HIGH > MEDIUM > LOW
        const priorityOrder = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1 };
        const aPriority = priorityOrder[a.priority as keyof typeof priorityOrder] || 0;
        const bPriority = priorityOrder[b.priority as keyof typeof priorityOrder] || 0;
        return bPriority - aPriority;
      })
      .slice(0, 2);

    // Track impressions for displayed banners
    if (displayBanners.length > 0) {
      await prisma.notificationBanner.updateMany({
        where: {
          id: { in: displayBanners.map(b => b.id) }
        },
        data: {
          impressions: { increment: 1 }
        }
      });

      // Create or update user notifications if user is logged in
      if (user) {
        for (const banner of displayBanners) {
          await prisma.userNotification.upsert({
            where: {
              userId_bannerId: {
                userId: user.id,
                bannerId: banner.id
              }
            },
            update: {
              viewed: true
            },
            create: {
              userId: user.id,
              bannerId: banner.id,
              viewed: true
            }
          });
        }
      }
    }

    // Format response
    const formattedBanners = displayBanners.map(banner => ({
      id: banner.id,
      title: banner.title,
      content: banner.content,
      type: banner.type,
      priority: banner.priority,
      backgroundColor: banner.backgroundColor,
      textColor: banner.textColor,
      linkUrl: banner.linkUrl,
      ctaText: banner.ctaText,
      impressions: banner.impressions,
      clicks: banner.clicks,
      dismissals: banner.dismissals,
    }));

    return Response.json({
      banners: formattedBanners,
      maxDisplayed: 2,
      totalActive: banners.length,
    });
  } catch (error) {
    console.error('Banners API error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Handle banner interactions (click, dismiss)
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    const body = await request.json();
    const { bannerId, action } = body;

    if (!bannerId || !action || !['click', 'dismiss'].includes(action)) {
      return Response.json({ error: 'Invalid request' }, { status: 400 });
    }

    // Update banner analytics
    const updateData: any = {};
    if (action === 'click') {
      updateData.clicks = { increment: 1 };
    } else if (action === 'dismiss') {
      updateData.dismissals = { increment: 1 };
    }

    await prisma.notificationBanner.update({
      where: { id: bannerId },
      data: updateData
    });

    // Update user notification if user is logged in
    if (user) {
      const updateUserNotification: any = {};
      if (action === 'click') {
        updateUserNotification.clicked = true;
      } else if (action === 'dismiss') {
        updateUserNotification.dismissed = true;
        updateUserNotification.dismissedAt = new Date();
      }

      await prisma.userNotification.upsert({
        where: {
          userId_bannerId: {
            userId: user.id,
            bannerId: bannerId
          }
        },
        update: updateUserNotification,
        create: {
          userId: user.id,
          bannerId: bannerId,
          ...updateUserNotification
        }
      });
    }

    return Response.json({ success: true });
  } catch (error) {
    console.error('Banner interaction error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
