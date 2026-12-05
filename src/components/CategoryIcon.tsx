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
import iconHomeServices from '../assets/images/icons/home-services.jpg';
import iconConstructionLabour from '../assets/images/icons/construction-labour.jpg';
import iconEducationTraining from '../assets/images/icons/education-training.jpg';
import iconMedicalHealthcare from '../assets/images/icons/medical-healthcare.jpg';
import iconOfficeCorporate from '../assets/images/icons/office-corporate.jpg';
import iconTransportationDelivery from '../assets/images/icons/transportation-delivery.jpg';
import iconBeautyPersonalCare from '../assets/images/icons/beauty-personal-care.jpg';
import iconFoodHospitality from '../assets/images/icons/food-hospitality.jpg';
import iconTechnologyDigital from '../assets/images/icons/technology-digital.jpg';
import iconAgricultureFarming from '../assets/images/icons/agriculture-farming.jpg';
import iconBusinessProfessional from '../assets/images/icons/business-professional.jpg';
import iconCreativeOther from '../assets/images/icons/creative-other.jpg';
import iconHeavyLabour from '../assets/images/icons/heavy-labour.jpg';

const CATEGORY_IMAGE_BY_SLUG: Record<string, string> = {
  'home-services': iconHomeServices,
  'construction-labour': iconConstructionLabour,
  'education-training': iconEducationTraining,
  'medical-healthcare': iconMedicalHealthcare,
  'office-corporate': iconOfficeCorporate,
  'transportation-delivery': iconTransportationDelivery,
  'beauty-personal-care': iconBeautyPersonalCare,
  'food-hospitality': iconFoodHospitality,
  'technology-digital': iconTechnologyDigital,
  'agriculture-farming': iconAgricultureFarming,
  'business-professional': iconBusinessProfessional,
  'creative-other': iconCreativeOther,
  'heavy-labour': iconHeavyLabour,
};

const CATEGORY_IMAGE_BY_ICON: Record<string, string> = {
  Home: iconHomeServices,
  HardHat: iconConstructionLabour,
  GraduationCap: iconEducationTraining,
  Stethoscope: iconMedicalHealthcare,
  Building2: iconOfficeCorporate,
  Truck: iconTransportationDelivery,
  Sparkles: iconBeautyPersonalCare,
  UtensilsCrossed: iconFoodHospitality,
  Laptop: iconTechnologyDigital,
  Sprout: iconAgricultureFarming,
  Briefcase: iconBusinessProfessional,
  Palette: iconCreativeOther,
  Hammer: iconHeavyLabour,
};

export const CategoryIcon: React.FC<{
  slug?: string;
  name?: string;
  alt?: string;
  className?: string;
}> = ({ slug, name = '', alt, className = 'h-5 w-5' }) => {
  const imageSrc =
    (slug && CATEGORY_IMAGE_BY_SLUG[slug]) ||
    (name && CATEGORY_IMAGE_BY_ICON[name]) ||
    '';

  if (imageSrc) {
    return (
      <img
        src={imageSrc}
        alt={alt || slug || name || 'Category'}
        loading="lazy"
        className={`object-cover ${className}`}
      />
    );
  }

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
