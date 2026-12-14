'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import SafeImage from '@/components/SafeImage';
import ScrollSlideIn from '@/components/ScrollSlideIn';
import {
  Droplets,
  Home,
  Dumbbell,
  Trees,
  Wifi,
  Coffee,
  Car,
  Shield,
  Clock,
  MapPin,
  Check,
  Users,
  ArrowRight,
  Key,
  Award,
  Tv,
  Music,
  Thermometer,
  ChevronLeft,
  ChevronRight,
  X,
  ZoomIn,
  Cake,
  IceCream,
  Sandwich,
  Activity,
  Building2,
} from 'lucide-react';

const AMENITIES = [
  {
    id: 'housing',
    sectionId: 'housing-section',
    title: 'Housing Facility',
    category: 'Living',
    icon: Home,
    tagline: 'Fully furnished residential suites with full-service support',
    description:
      'Modern, fully furnished residential units ranging from studios and family suites to private penthouses, supported by 24/7 maintenance and security.',
    features: [
      'Fully furnished residential suites',
      'Modern kitchen with appliances',
      'High-speed fiber WiFi included',
      'Central climate control',
      'In-unit washer & dryer',
      'Walk-in closets & storage',
      'Private balcony with city views',
      '24/7 engineering & maintenance',
    ],
    hours: '24/7 Member Access',
    shortHours: '24/7 Access',
    location: 'Towers 1–4',
    capacity: '200+ residential units',
    shortCapacity: '200+ units',
    image:
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1000&h=640&fit=crop',
    gallery: [
      {
        src: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&h=800&fit=crop',
        caption: 'Residential Towers Exterior',
      },
      {
        src: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200&h=800&fit=crop',
        caption: 'Furnished Living & Lounge Area',
      },
      {
        src: 'https://images.unsplash.com/photo-1560185893-a55cbc8c57e8?w=1200&h=800&fit=crop',
        caption: 'Primary Bedroom Suite',
      },
      {
        src: 'https://images.unsplash.com/photo-1560448204-603b3fc33ddc?w=1200&h=800&fit=crop',
        caption: 'Contemporary Dining & Open Plan',
      },
    ],
  },
  {
    id: 'pool',
    sectionId: 'pool-section',
    title: 'Swimming Pool',
    category: 'Recreation',
    icon: Droplets,
    tagline: 'Temperature-controlled 50m Olympic pool & family deck',
    description:
      'Olympic-sized 50-meter swimming pool maintained at 26–28°C year-round with certified lifeguards, dedicated children’s pool, jacuzzi, and steam room.',
    features: [
      'Olympic-sized (50m) main lap pool',
      'Temperature controlled (26–28°C)',
      'Dedicated children’s pool (0.5m depth)',
      'Certified lifeguards on duty',
      'Poolside loungers & shaded seating',
      'Changing rooms with private lockers',
      'Jacuzzi & eucalyptus steam room',
      'Evening lap lighting until 10 PM',
    ],
    hours: '5:00 AM – 10:00 PM Daily',
    shortHours: '5 AM – 10 PM',
    location: 'Building A, Ground Floor',
    capacity: '50 swimmers at a time',
    shortCapacity: '50 capacity',
    image:
      'https://images.unsplash.com/photo-1575429198097-0414ec08e8cd?w=1000&h=640&fit=crop',
    gallery: [
      {
        src: 'https://images.unsplash.com/photo-1575429198097-0414ec08e8cd?w=1200&h=800&fit=crop',
        caption: '50m Olympic Lap Pool',
      },
      {
        src: 'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?w=1200&h=800&fit=crop',
        caption: 'Shaded Poolside Terrace & Loungers',
      },
    ],
  },
  {
    id: 'fitness',
    sectionId: 'fitness-section',
    title: 'Fitness Center',
    category: 'Health',
    icon: Dumbbell,
    tagline: 'Commercial strength floor, cardio deck & studio classes',
    description:
      'Full-scale athletic facility equipped with commercial cardio and strength lines, a dedicated free-weights zone, yoga & Pilates studio, and certified trainers.',
    features: [
      'Cardio deck (treadmills, bikes, rowers)',
      'Commercial strength training floor',
      'Dedicated free-weights & squat racks',
      'Functional & mobility training zone',
      'Yoga & Pilates movement studio',
      'Certified personal training',
      'Scheduled group sessions (Spin, HIIT)',
      'Locker rooms with rain showers',
    ],
    hours: '4:00 AM – 12:00 AM Daily',
    shortHours: '4 AM – 12 AM',
    location: 'Building B, 2nd Floor',
    capacity: '100 members at a time',
    shortCapacity: '100 capacity',
    image:
      'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1000&h=640&fit=crop',
    gallery: [
      {
        src: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200&h=800&fit=crop',
        caption: 'Free Weights & Strength Floor',
      },
      {
        src: 'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=1200&h=800&fit=crop',
        caption: 'Cardio & Conditioning Studio',
      },
      {
        src: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=1200&h=800&fit=crop',
        caption: 'Functional Training Zone',
      },
    ],
  },
  {
    id: 'cafe',
    sectionId: 'cafe-section',
    title: 'Club Cafe',
    category: 'Dining',
    icon: Coffee,
    tagline: 'Specialty coffee, fresh pastries & quiet member lounge',
    description:
      'Warm neighborhood cafe serving freshly roasted specialty coffee, artisanal baked goods, wholesome light meals, and calm indoor-outdoor seating for work or conversation.',
    features: [
      'Freshly roasted specialty espresso & brew bar',
      'Artisanal pastries & daily baked goods',
      'Freshly pressed juices & smoothies',
      'Wholesome sandwiches & seasonal salads',
      'Complimentary high-speed WiFi',
      'Indoor lounge & garden terrace seating',
      'Takeaway service for residents',
      'Quiet reading & working booths',
    ],
    hours: '7:00 AM – 11:00 PM Daily',
    shortHours: '7 AM – 11 PM',
    location: 'Building A, Ground Floor Lobby',
    capacity: '60 seats (indoor & terrace)',
    shortCapacity: '60 seats',
    image:
      'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=1000&h=640&fit=crop',
    menuItems: [
      'Espresso, Cortado & Flat White',
      'Signature Cold Brew',
      'Butter Croissants & Muffins',
      'Sourdough Avocado Toast',
      'Seasonal Fruit & Acai Bowls',
      'House Protein Smoothies',
    ],
    gallery: [
      {
        src: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=1200&h=800&fit=crop',
        caption: 'Main Espresso Counter & Lounge',
      },
      {
        src: 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=1200&h=800&fit=crop',
        caption: 'Single-Origin Pour-Over Service',
      },
      {
        src: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=1200&h=800&fit=crop',
        caption: 'Specialty Coffee & Morning Service',
      },
      {
        src: 'https://images.unsplash.com/photo-1521017432531-fbd92d768814?w=1200&h=800&fit=crop',
        caption: 'Quiet Seating & Workspace Corner',
      },
    ],
  },
  {
    id: 'playground',
    sectionId: 'playground-section',
    title: 'Children’s Park & Playground',
    category: 'Family',
    icon: Trees,
    tagline: 'Shaded outdoor play zones with impact-safe surfacing',
    description:
      'Dedicated outdoor family grounds featuring soft rubber safety flooring, age-separated play zones (2–5 and 6–12 years), shaded parent seating, and monitored grounds.',
    features: [
      'Age-specific zones (2–5 and 6–12 years)',
      'Impact-absorbing rubber safety surfacing',
      'Climbing structures, slides & swings',
      'Dedicated sand play area',
      'Seasonal water play corner',
      'Shaded seating pavilions for parents',
      'Full perimeter CCTV monitoring',
      'Scheduled weekly equipment inspections',
    ],
    hours: '6:00 AM – 8:00 PM Daily',
    shortHours: '6 AM – 8 PM',
    location: 'Central Park Grounds',
    capacity: '75 children at a time',
    shortCapacity: '75 capacity',
    image:
      'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1000&h=640&fit=crop',
    gallery: [
      {
        src: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1200&h=800&fit=crop',
        caption: 'Central Park Shaded Family Grounds',
      },
    ],
  },
];

const CATEGORIES = ['All', 'Living', 'Recreation', 'Health', 'Dining', 'Family'];

const HOUSING_SPECS = [
  { icon: Key, label: 'Smart Lock Access' },
  { icon: Wifi, label: 'High-Speed Fiber WiFi' },
  { icon: Shield, label: '24/7 Campus Security' },
  { icon: Car, label: 'Reserved Parking' },
  { icon: Thermometer, label: 'Central Climate Control' },
  { icon: Tv, label: 'Smart TV & Cable Ready' },
];

const POOL_SPECS = [
  { icon: Thermometer, label: 'Water Temp: 26–28°C' },
  { icon: Users, label: 'Capacity: 50 Swimmers' },
  { icon: Clock, label: 'Daily 5:00 AM – 10:00 PM' },
  { icon: Shield, label: 'Certified Lifeguards' },
];

const FITNESS_SPECS = [
  { icon: Activity, label: 'Cardio & Rowing Deck' },
  { icon: Dumbbell, label: 'Strength & Free Weights' },
  { icon: Users, label: 'Guided Group Classes' },
  { icon: Award, label: 'Personal Training' },
  { icon: Clock, label: 'Daily 4:00 AM – 12:00 AM' },
  { icon: Music, label: 'Yoga, Spin & HIIT Studio' },
];

const CAFE_SPECS = [
  { icon: Coffee, label: 'Specialty Espresso Bar' },
  { icon: Cake, label: 'Daily Fresh Pastries' },
  { icon: Wifi, label: 'Complimentary WiFi' },
  { icon: Clock, label: 'Daily 7:00 AM – 11:00 PM' },
  { icon: Sandwich, label: 'Light Meals & Salads' },
  { icon: IceCream, label: 'Desserts & Cold Brews' },
];

function AmenityCard({ amenity, featured = false, onSelect }) {
  const IconComponent = amenity.icon;

  return (
    <article
      onClick={() => onSelect(amenity)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(amenity);
        }
      }}
      className={`group flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-md transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
        featured ? 'lg:col-span-3' : 'lg:col-span-2'
      }`}
    >
      <div
        className={`relative overflow-hidden bg-slate-100 dark:bg-slate-800 ${
          featured ? 'aspect-[16/9]' : 'aspect-[16/10]'
        }`}
      >
        <SafeImage
          src={amenity.image}
          alt={amenity.title}
          variant="media"
          FallbackIcon={IconComponent}
          fallbackGradient="from-slate-800 to-slate-900"
          fallbackTitle={amenity.title}
          fallbackSubtitle={amenity.category}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-950/75 text-white text-[11px] font-medium tracking-wide backdrop-blur-[2px]">
          <IconComponent className="w-3 h-3 text-emerald-300" />
          {amenity.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white tracking-tight group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
              {amenity.title}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1">
              <MapPin className="w-3 h-3 shrink-0" />
              {amenity.location}
            </p>
          </div>
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2 mb-5">
          {amenity.description}
        </p>

        <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex items-center gap-1.5 tabular-nums truncate">
              <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              {amenity.shortHours}
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 tabular-nums truncate">
              <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              {amenity.shortCapacity}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400 shrink-0">
            Details
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </article>
  );
}

function SpecGrid({ items }) {
  return (
    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2.5 pt-2">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.label}
            className="flex items-center gap-2.5 py-2 border-b border-slate-200/80 dark:border-slate-800/80"
          >
            <Icon className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <dd className="text-[13px] text-slate-700 dark:text-slate-300 font-medium whitespace-nowrap">
              {item.label}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

function GalleryThumb({ item, onClick, className = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-800 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${className}`}
      aria-label={`View ${item.caption} in fullscreen`}
    >
      <SafeImage
        src={item.src}
        alt={item.caption}
        variant="media"
        fallbackGradient="from-slate-800 to-slate-900"
        fallbackTitle={item.caption}
        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
      />
      <div className="absolute inset-0 bg-slate-950/0 group-hover:bg-slate-950/25 transition-colors duration-200 flex items-center justify-center">
        <span className="w-9 h-9 rounded-full bg-white/90 text-slate-900 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-sm">
          <ZoomIn className="w-4 h-4" />
        </span>
      </div>
    </button>
  );
}

function AmenityModal({ amenity, onClose }) {
  const IconComponent = amenity.icon;

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="amenity-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-fade-up relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close facility details"
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative aspect-[21/9] bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <SafeImage
            src={amenity.image}
            alt={amenity.title}
            variant="media"
            FallbackIcon={IconComponent}
            fallbackGradient="from-slate-800 to-slate-900"
            fallbackTitle={amenity.title}
            fallbackSubtitle={amenity.category}
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-4 left-6 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-950/85 text-white text-xs font-medium backdrop-blur-[2px]">
              <IconComponent className="w-3.5 h-3.5 text-emerald-300" />
              {amenity.category}
            </span>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          <div className="mb-5">
            <h2
              id="amenity-modal-title"
              className="text-2xl font-semibold text-slate-900 dark:text-white tracking-tight"
            >
              {amenity.title}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              {amenity.tagline}
            </p>
          </div>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
            {amenity.description}
          </p>

          {/* Operational Metadata Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 mb-6">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400 block">
                Operating Hours
              </span>
              <span className="text-sm font-medium text-slate-900 dark:text-white mt-0.5 block tabular-nums">
                {amenity.hours}
              </span>
            </div>
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400 block">
                Location
              </span>
              <span className="text-sm font-medium text-slate-900 dark:text-white mt-0.5 block">
                {amenity.location}
              </span>
            </div>
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400 block">
                Capacity
              </span>
              <span className="text-sm font-medium text-slate-900 dark:text-white mt-0.5 block tabular-nums">
                {amenity.capacity}
              </span>
            </div>
          </div>

          {/* Features */}
          <div className="mb-6">
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-3">
              Included Facilities & Standards
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
              {amenity.features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300"
                >
                  <Check className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          {amenity.menuItems && (
            <div className="mb-6 pt-5 border-t border-slate-200/80 dark:border-slate-800">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-3">
                Popular Menu Selections
              </h3>
              <div className="flex flex-wrap gap-2">
                {amenity.menuItems.map((item) => (
                  <span
                    key={item}
                    className="px-3 py-1 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 pt-5 border-t border-slate-200/80 dark:border-slate-800">
            <Link
              href="/interest"
              onClick={onClose}
              className="inline-flex items-center justify-center gap-2 flex-1 px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium transition-colors"
            >
              Schedule a Visit
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/membership"
              onClick={onClose}
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium transition-colors"
            >
              Membership Access
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function ImageGalleryModal({ items, initialIndex = 0, title, onClose }) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : items.length - 1));
  }, [items.length]);

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev < items.length - 1 ? prev + 1 : 0));
  }, [items.length]);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose, handlePrev, handleNext]);

  const activeItem = items[currentIndex] || items[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-slate-950/92 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={`${title} photo gallery`}
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close gallery"
        className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
      >
        <X className="w-5 h-5" />
      </button>

      <div
        className="relative max-w-5xl w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative rounded-xl overflow-hidden bg-slate-900 border border-white/10">
          <SafeImage
            src={activeItem.src}
            alt={activeItem.caption || title}
            variant="media"
            fallbackGradient="from-slate-800 to-slate-900"
            fallbackTitle={activeItem.caption || title}
            className="w-full max-h-[75vh] object-contain mx-auto bg-slate-950"
          />

          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-slate-950/70 hover:bg-slate-950/90 border border-white/15 text-white flex items-center justify-center transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-slate-950/70 hover:bg-slate-950/90 border border-white/15 text-white flex items-center justify-center transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>

        <div className="flex items-center justify-between mt-3 px-1 text-sm text-slate-300">
          <span>{activeItem.caption || title}</span>
          <span className="tabular-nums text-slate-400">
            {currentIndex + 1} / {items.length}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function AmenitiesPage() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedAmenity, setSelectedAmenity] = useState(null);
  const [galleryState, setGalleryState] = useState(null);

  const housing = AMENITIES[0];
  const pool = AMENITIES[1];
  const fitness = AMENITIES[2];
  const cafe = AMENITIES[3];
  const playground = AMENITIES[4];

  const filteredAmenities =
    activeCategory === 'All'
      ? AMENITIES
      : AMENITIES.filter((item) => item.category === activeCategory);

  const openGallery = (items, index, title) => {
    setGalleryState({ items, initialIndex: index, title });
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Architectural Hero Header (dark-to-light photo scrim for legibility + vivid backdrop) */}
      <section className="relative overflow-hidden bg-slate-950 border-b border-slate-200 dark:border-slate-800/80">
        <div className="absolute inset-0">
          <SafeImage
            src="https://images.unsplash.com/photo-1575429198097-0414ec08e8cd?w=1800&h=900&fit=crop"
            alt="Raipurian Club facilities"
            variant="hero"
            loading="eager"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-linear-to-r from-slate-950/85 via-slate-950/60 to-slate-950/35 sm:via-slate-950/45 sm:to-slate-950/10" />
          <div className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-slate-950/60 to-transparent" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-14 sm:pt-32 sm:pb-16">
          <div className="max-w-3xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-300 mb-4">
              Club Facilities
            </p>
            <h1 className="text-3xl sm:text-5xl font-semibold text-white tracking-[-0.025em] leading-[1.12] mb-4 drop-shadow-xs">
              Thoughtful Spaces Built for Everyday Living
            </h1>
            <p className="text-base sm:text-lg text-slate-100/90 leading-relaxed max-w-2xl">
              From furnished residences and a 50-meter lap pool to athletic training, dining, and shaded family grounds—every space at Raipurian Club is maintained to quiet, lasting standards.
            </p>
          </div>

          {/* Architectural Summary Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-0 sm:divide-x divide-white/20 mt-10 pt-7 border-t border-white/20">
            {[
              { value: '5', label: 'Signature Facilities' },
              { value: '200+', label: 'Residential Units' },
              { value: '50m', label: 'Olympic Lap Pool' },
              { value: '24/7', label: 'Security & Support' },
            ].map((stat, idx) => (
              <div
                key={stat.label}
                className={idx === 0 ? 'sm:pr-6' : 'sm:px-6'}
              >
                <div className="text-2xl font-semibold text-white tracking-tight tabular-nums drop-shadow-xs">
                  {stat.value}
                </div>
                <div className="text-xs text-slate-200/90 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Facility Directory Grid */}
      <section
        id="directory"
        className="scroll-mt-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-700 dark:text-emerald-400 mb-2">
              Facility Directory
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-[-0.02em]">
              Signature Club Amenities
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2 max-w-xl">
              Select any facility below to inspect operating hours, capacity, and included member standards.
            </p>
          </div>

          {/* Clean Category Filter */}
          <div
            role="tablist"
            aria-label="Filter amenities by category"
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1"
          >
            {CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-emerald-700 text-white'
                      : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200/80 dark:border-slate-800'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Balanced 6-column editorial grid: 2 featured cards on row 1 + 3 equal cards on row 2 (zero orphan holes) */}
        <div
          className={
            activeCategory === 'All'
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6'
              : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
          }
        >
          {filteredAmenities.map((amenity, index) => (
            <AmenityCard
              key={amenity.id}
              amenity={amenity}
              featured={activeCategory === 'All' && index < 2}
              onSelect={setSelectedAmenity}
            />
          ))}
        </div>
      </section>

      {/* 01 — Housing Showcase */}
      <section
        id="housing-section"
        className="scroll-mt-20 border-t border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40 overflow-x-hidden"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <ScrollSlideIn direction="left" className="lg:col-span-5 space-y-5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-700 dark:text-emerald-400 mb-2 tabular-nums">
                  01 · Living
                </p>
                <h3 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-[-0.02em]">
                  Modern Housing Facilities
                </h3>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed mt-3">
                  Thoughtfully proportioned residential apartments across Towers 1–4, combining furnished comfort, fiber connectivity, and round-the-clock building support.
                </p>
              </div>

              <SpecGrid items={HOUSING_SPECS} />

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedAmenity(housing)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium transition-colors"
                >
                  Housing Specifications
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => openGallery(housing.gallery, 0, housing.title)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 text-sm font-medium transition-colors"
                >
                  View Gallery ({housing.gallery.length})
                </button>
              </div>
            </ScrollSlideIn>

            <ScrollSlideIn
              direction="right"
              delay={0.1}
              className="lg:col-span-7 grid grid-cols-2 gap-3"
            >
              {housing.gallery.map((item, idx) => (
                <GalleryThumb
                  key={item.src}
                  item={item}
                  onClick={() => openGallery(housing.gallery, idx, housing.title)}
                  className="aspect-[4/3]"
                />
              ))}
            </ScrollSlideIn>
          </div>
        </div>
      </section>

      {/* 02 — Swimming Pool Showcase */}
      <section
        id="pool-section"
        className="scroll-mt-20 border-t border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-950 overflow-x-hidden"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <ScrollSlideIn
              direction="left"
              className="lg:col-span-7 order-2 lg:order-1 grid grid-cols-1 sm:grid-cols-2 gap-3"
            >
              {pool.gallery.map((item, idx) => (
                <GalleryThumb
                  key={item.src}
                  item={item}
                  onClick={() => openGallery(pool.gallery, idx, pool.title)}
                  className={idx === 0 ? 'sm:col-span-2 aspect-[16/9]' : 'sm:col-span-2 aspect-[21/9]'}
                />
              ))}
            </ScrollSlideIn>

            <ScrollSlideIn
              direction="right"
              delay={0.1}
              className="lg:col-span-5 order-1 lg:order-2 space-y-5"
            >
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-700 dark:text-emerald-400 mb-2 tabular-nums">
                  02 · Aquatics
                </p>
                <h3 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-[-0.02em]">
                  Olympic-Sized Swimming Pool
                </h3>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed mt-3">
                  A full 50-meter temperature-controlled lap pool paired with a shaded family terrace, children’s wading pool, jacuzzi, and dedicated lifeguard supervision.
                </p>
              </div>

              <SpecGrid items={POOL_SPECS} />

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedAmenity(pool)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium transition-colors"
                >
                  Pool Hours & Details
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </ScrollSlideIn>
          </div>
        </div>
      </section>

      {/* 03 — Fitness Center Showcase */}
      <section
        id="fitness-section"
        className="scroll-mt-20 border-t border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40 overflow-x-hidden"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <ScrollSlideIn direction="left" className="lg:col-span-5 space-y-5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-700 dark:text-emerald-400 mb-2 tabular-nums">
                  03 · Health & Wellness
                </p>
                <h3 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-[-0.02em]">
                  Athletic & Fitness Center
                </h3>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed mt-3">
                  Engineered for serious training and daily movement alike, featuring commercial cardio machines, free weights, functional bays, and certified coaching.
                </p>
              </div>

              <SpecGrid items={FITNESS_SPECS} />

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedAmenity(fitness)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium transition-colors"
                >
                  Equipment & Classes
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </ScrollSlideIn>

            {/* Balanced 3-photo layout: 1 wide hero + 2 equal thumbnails below (zero orphan void) */}
            <ScrollSlideIn
              direction="right"
              delay={0.1}
              className="lg:col-span-7 grid grid-cols-2 gap-3"
            >
              {fitness.gallery.map((item, idx) => (
                <GalleryThumb
                  key={item.src}
                  item={item}
                  onClick={() => openGallery(fitness.gallery, idx, fitness.title)}
                  className={idx === 0 ? 'col-span-2 aspect-[16/9]' : 'aspect-[16/10]'}
                />
              ))}
            </ScrollSlideIn>
          </div>
        </div>
      </section>

      {/* 04 — Club Cafe Showcase */}
      <section
        id="cafe-section"
        className="scroll-mt-20 border-t border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-950 overflow-x-hidden"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Compact balanced 2x2 grid */}
            <ScrollSlideIn
              direction="left"
              className="lg:col-span-7 order-2 lg:order-1 grid grid-cols-2 gap-3"
            >
              {cafe.gallery.map((item, idx) => (
                <GalleryThumb
                  key={item.src}
                  item={item}
                  onClick={() => openGallery(cafe.gallery, idx, cafe.title)}
                  className="aspect-[4/3]"
                />
              ))}
            </ScrollSlideIn>

            <ScrollSlideIn
              direction="right"
              delay={0.1}
              className="lg:col-span-5 order-1 lg:order-2 space-y-5"
            >
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-700 dark:text-emerald-400 mb-2 tabular-nums">
                  04 · Dining & Social
                </p>
                <h3 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-[-0.02em]">
                  Club Cafe & Lounge
                </h3>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed mt-3">
                  Begin the morning with freshly pulled espresso and baked pastries, or host informal meetings in our calm lobby lounge with indoor and garden seating.
                </p>
              </div>

              <SpecGrid items={CAFE_SPECS} />

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedAmenity(cafe)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium transition-colors"
                >
                  View Menu & Hours
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => openGallery(cafe.gallery, 0, cafe.title)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium transition-colors"
                >
                  Photo Gallery
                </button>
              </div>
            </ScrollSlideIn>
          </div>
        </div>
      </section>

      {/* 05 — Family Park & Playground Compact Feature Strip */}
      <section
        id="playground-section"
        className="scroll-mt-20 border-t border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40 overflow-x-hidden"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <ScrollSlideIn direction="left" className="lg:col-span-5 space-y-5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-700 dark:text-emerald-400 mb-2 tabular-nums">
                  05 · Family & Grounds
                </p>
                <h3 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-[-0.02em]">
                  Children’s Park & Playground
                </h3>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed mt-3">
                  Designed for safe everyday outdoor play with age-zoned equipment, cushioned rubber surfacing, shaded parent pavilions, and full perimeter visibility.
                </p>
              </div>

              <SpecGrid
                items={[
                  { icon: Trees, label: 'Age Zones: 2–5 & 6–12' },
                  { icon: Shield, label: 'Impact-Safe Flooring' },
                  { icon: Clock, label: 'Daily 6:00 AM – 8:00 PM' },
                  { icon: Users, label: 'Capacity: 75 Children' },
                ]}
              />

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedAmenity(playground)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium transition-colors"
                >
                  Safety & Park Details
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </ScrollSlideIn>

            <ScrollSlideIn direction="right" delay={0.1} className="lg:col-span-7">
              <GalleryThumb
                item={playground.gallery[0]}
                onClick={() => openGallery(playground.gallery, 0, playground.title)}
                className="w-full aspect-[16/10]"
              />
            </ScrollSlideIn>
          </div>
        </div>
      </section>

      {/* Architectural CTA Band */}
      <section className="border-t border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-950 overflow-x-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="rounded-2xl bg-[#0B1412] dark:bg-slate-900 border border-slate-800 px-6 py-10 sm:px-12 sm:py-12">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <ScrollSlideIn direction="left" distance={56} className="max-w-2xl">
                <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-300 mb-3">
                  <Building2 className="w-3.5 h-3.5" />
                  Private Tour & Membership
                </div>
                <h2 className="text-2xl sm:text-3xl font-semibold text-white tracking-[-0.02em]">
                  Experience Raipurian Club in person
                </h2>
                <p className="text-sm sm:text-base text-slate-300 mt-2.5 leading-relaxed">
                  Arrange a private walk-through of our residential suites, athletic spaces, and dining lounge, or review membership tiers tailored for Raipurians.
                </p>
              </ScrollSlideIn>

              <ScrollSlideIn
                direction="right"
                distance={56}
                delay={0.1}
                className="flex flex-wrap items-center gap-3 shrink-0"
              >
                <Link
                  href="/interest"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium transition-colors"
                >
                  Schedule a Visit
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/membership"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-white/20 text-white hover:bg-white/10 text-sm font-medium transition-colors"
                >
                  Membership Plans
                </Link>
              </ScrollSlideIn>
            </div>
          </div>
        </div>
      </section>

      {/* Modals */}
      {selectedAmenity && (
        <AmenityModal
          amenity={selectedAmenity}
          onClose={() => setSelectedAmenity(null)}
        />
      )}

      {galleryState && (
        <ImageGalleryModal
          items={galleryState.items}
          initialIndex={galleryState.initialIndex}
          title={galleryState.title}
          onClose={() => setGalleryState(null)}
        />
      )}
    </div>
  );
}
