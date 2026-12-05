import React from 'react';
import {
  Briefcase,
  Building2,
  GraduationCap,
  Hammer,
  HardHat,
  Home,
  Laptop,
  Palette,
  Sparkles,
  Sprout,
  Stethoscope,
  Truck,
  UtensilsCrossed,
} from 'lucide-react';

export const CategoryIcon: React.FC<{ name: string; className?: string }> = ({
  name,
  className = 'h-5 w-5',
}) => {
  switch (name) {
    case 'Home':
      return <Home className={className} />;
    case 'HardHat':
      return <HardHat className={className} />;
    case 'GraduationCap':
      return <GraduationCap className={className} />;
    case 'Stethoscope':
      return <Stethoscope className={className} />;
    case 'Building2':
      return <Building2 className={className} />;
    case 'Truck':
      return <Truck className={className} />;
    case 'Sparkles':
      return <Sparkles className={className} />;
    case 'UtensilsCrossed':
      return <UtensilsCrossed className={className} />;
    case 'Laptop':
      return <Laptop className={className} />;
    case 'Sprout':
      return <Sprout className={className} />;
    case 'Palette':
      return <Palette className={className} />;
    case 'Hammer':
      return <Hammer className={className} />;
    case 'Briefcase':
    default:
      return <Briefcase className={className} />;
  }
};
