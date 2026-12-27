import {
  Bookmark,
  BookOpen,
  Briefcase,
  Camera,
  Coffee,
  Compass,
  Film,
  Folder,
  Gamepad2,
  Gift,
  Heart,
  Link2,
  MapPin,
  Music,
  Star,
  UtensilsCrossed,
} from 'lucide-react';
import { CustomCategoryIcon, ItemCategory } from '../types';

export function CustomIconGlyph({
  icon,
  className = 'w-4 h-4',
}: {
  icon: CustomCategoryIcon;
  className?: string;
}) {
  switch (icon) {
    case 'music':
      return <Music className={className} strokeWidth={1.6} />;
    case 'camera':
      return <Camera className={className} strokeWidth={1.6} />;
    case 'map':
      return <MapPin className={className} strokeWidth={1.6} />;
    case 'briefcase':
      return <Briefcase className={className} strokeWidth={1.6} />;
    case 'heart':
      return <Heart className={className} strokeWidth={1.6} />;
    case 'compass':
      return <Compass className={className} strokeWidth={1.6} />;
    case 'star':
      return <Star className={className} strokeWidth={1.6} />;
    case 'coffee':
      return <Coffee className={className} strokeWidth={1.6} />;
    case 'folder':
      return <Folder className={className} strokeWidth={1.6} />;
    default:
      return <Bookmark className={className} strokeWidth={1.6} />;
  }
}

export function CategoryIcon({
  category,
  customIcon,
  className = 'w-4 h-4',
}: {
  category: string;
  customIcon?: CustomCategoryIcon;
  className?: string;
}) {
  switch (category) {
    case ItemCategory.FILM:
      return <Film className={className} strokeWidth={1.6} />;
    case ItemCategory.BOOK:
      return <BookOpen className={className} strokeWidth={1.6} />;
    case ItemCategory.GAME:
      return <Gamepad2 className={className} strokeWidth={1.6} />;
    case ItemCategory.RECIPE:
      return <UtensilsCrossed className={className} strokeWidth={1.6} />;
    case ItemCategory.GIFT:
      return <Gift className={className} strokeWidth={1.6} />;
    case ItemCategory.ARTICLE:
      return <Link2 className={className} strokeWidth={1.6} />;
    default:
      return <CustomIconGlyph icon={customIcon || 'bookmark'} className={className} />;
  }
}
