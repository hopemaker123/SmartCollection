'use client';

import { useState, useEffect } from 'react';
import { X, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface Banner {
  id: string;
  title: string;
  content: string;
  type: 'CRITICAL' | 'PROMOTIONAL' | 'INFORMATIONAL' | 'EDUCATIONAL';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  backgroundColor?: string;
  textColor?: string;
  linkUrl?: string;
  ctaText?: string;
}

interface NotificationBannersProps {
  className?: string;
}

export function NotificationBanners({ className }: NotificationBannersProps) {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [dismissedBanners, setDismissedBanners] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    try {
      const response = await fetch('/api/banners');
      if (response.ok) {
        const data = await response.json();
        setBanners(data.banners || []);
      }
    } catch (error) {
      console.error('Failed to fetch banners:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBannerAction = async (bannerId: string, action: 'click' | 'dismiss') => {
    try {
      await fetch('/api/banners', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ bannerId, action }),
      });

      if (action === 'dismiss') {
        setDismissedBanners(prev => new Set([...prev, bannerId]));
      }
    } catch (error) {
      console.error('Failed to track banner action:', error);
    }
  };

  const handleDismiss = (bannerId: string) => {
    handleBannerAction(bannerId, 'dismiss');
  };

  const handleClick = (bannerId: string, linkUrl?: string) => {
    handleBannerAction(bannerId, 'click');
    if (linkUrl) {
      window.open(linkUrl, '_blank');
    }
  };

  const getBannerTypeStyles = (type: Banner['type']) => {
    switch (type) {
      case 'CRITICAL':
        return 'bg-red-600 text-white';
      case 'PROMOTIONAL':
        return 'bg-blue-600 text-white';
      case 'INFORMATIONAL':
        return 'bg-green-600 text-white';
      case 'EDUCATIONAL':
        return 'bg-orange-600 text-white';
      default:
        return 'bg-gray-600 text-white';
    }
  };

  const getPriorityBadgeVariant = (priority: Banner['priority']) => {
    switch (priority) {
      case 'CRITICAL':
        return 'destructive';
      case 'HIGH':
        return 'default';
      case 'MEDIUM':
        return 'secondary';
      case 'LOW':
        return 'outline';
      default:
        return 'secondary';
    }
  };

  const visibleBanners = banners.filter(banner => !dismissedBanners.has(banner.id));

  if (loading || visibleBanners.length === 0) {
    return null;
  }

  return (
    <div className={className}>
      {visibleBanners.map((banner) => (
        <div
          key={banner.id}
          className={`relative px-4 py-2 text-sm ${
            banner.backgroundColor && banner.textColor
              ? ''
              : getBannerTypeStyles(banner.type)
          }`}
          style={{
            backgroundColor: banner.backgroundColor || undefined,
            color: banner.textColor || undefined,
          }}
        >
          <div className="flex items-center justify-between max-w-7xl mx-auto">
            <div className="flex items-center space-x-3 flex-1 min-w-0">
              {/* Priority badge for critical/high priority banners */}
              {(banner.priority === 'CRITICAL' || banner.priority === 'HIGH') && (
                <Badge variant={getPriorityBadgeVariant(banner.priority)} className="shrink-0">
                  {banner.priority}
                </Badge>
              )}

              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2">
                  {banner.title && (
                    <span className="font-medium">{banner.title}</span>
                  )}
                  <span className="truncate">{banner.content}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-2 shrink-0">
              {/* CTA Button */}
              {banner.linkUrl && banner.ctaText && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleClick(banner.id, banner.linkUrl)}
                  className="h-auto py-1 px-2 text-xs font-medium hover:bg-white/20"
                  style={{ color: banner.textColor || 'white' }}
                >
                  {banner.ctaText}
                  <ExternalLink className="h-3 w-3 ml-1" />
                </Button>
              )}

              {/* Dismiss Button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDismiss(banner.id)}
                className="h-auto p-1 hover:bg-white/20"
                style={{ color: banner.textColor || 'white' }}
              >
                <X className="h-3 w-3" />
                <span className="sr-only">Dismiss</span>
              </Button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
