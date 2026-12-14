'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import SafeImage, { isUnavailableImageUrl } from '@/components/SafeImage';
import ScrollSlideIn from '@/components/ScrollSlideIn';
import {
  MapPin,
  Calendar,
  Camera,
  Sun,
  Trees,
  Landmark,
  Utensils,
  Car,
  Compass,
  Navigation,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  X,
  ZoomIn,
  Check,
  Fish,
  Leaf,
  Sprout,
  ImageOff,
} from 'lucide-react';

const DESTINATIONS = [
  {
    id: 1,
    name: 'Altaf Master Ghat',
    location: 'Raipur, Lakshmipur, Bangladesh',
    shortDesc: 'Serene Meghna riverfront views, wooden boats, and golden sunsets',
    fullDesc:
      'Altaf Master Ghat is one of the most picturesque riverfront locations in Raipur. Situated along the mighty Meghna River, this tranquil spot offers sweeping views at sunrise and sunset. Local fishermen cast their nets along the banks while traditional wooden boats ferry passengers across the water. During winter, migratory birds gather here, making it a favorite retreat for nature lovers and photographers.',
    whyFamous: [
      'Panoramic sunrise and sunset views over the Meghna River',
      'Traditional wooden boat rides and river fishing heritage',
      'Winter migratory bird watching along the riverbanks',
      'Peaceful open river breeze away from urban noise',
      'Fresh river fish available at the nearby local market',
      'Favored spot for landscape and golden-hour photography',
    ],
    bestTime: 'October to March (Winter)',
    howToReach:
      'Approximately 30 minutes by road from Raipur town center via local bus, CNG, or rickshaw.',
    nearbyAttractions: ['Raipur Bazar', 'Local Temples', 'River Fish Market'],
    images: [
      'https://ik.imagekit.io/4j8cdjgsk/altaf_master_ghat.jpg',
      'https://ik.imagekit.io/4j8cdjgsk/altaf%20master%20ghat.jpg',
      'https://ik.imagekit.io/4j8cdjgsk/altaf%20master.jpeg',
    ],
    category: 'Riverfront',
    icon: Sun,
  },
  {
    id: 2,
    name: 'Dalal Bazar Zamindar Bari',
    location: 'Dalal Bazar, Lakshmipur, Bangladesh',
    shortDesc: 'Historic colonial-era estate showcasing Indo-European architecture',
    fullDesc:
      'Dalal Bazar Zamindar Bari is a celebrated historic landmark preserving the architectural legacy of the zamindari era. Located near Dalal Bazar in Lakshmipur, the estate features stately Indo-European brick facades, tall colonnaded pillars, and generous inner courtyards. Its weathered elegance stands as an enduring testament to the region’s cultural history and draws heritage enthusiasts and photographers alike.',
    whyFamous: [
      'Historic zamindari estate dating from the colonial era',
      'Distinctive Indo-European architectural proportions',
      'Colonnaded facades and traditional inner courtyards',
      'Quiet heritage setting ideal for architectural photography',
      'Key preserved symbol of Lakshmipur’s local history',
      'Unhurried atmosphere away from dense commercial zones',
    ],
    bestTime: 'November to February (Winter)',
    howToReach:
      'Approximately 15–20 minutes by road from Lakshmipur town via rickshaw, CNG, or local transport.',
    nearbyAttractions: ['Dalal Bazar', 'Local Temples', 'Lakshmipur Town Market'],
    images: [
      'https://ik.imagekit.io/4j8cdjgsk/dalalbajar.jpeg',
      'https://ik.imagekit.io/4j8cdjgsk/dalal.jpg',
      'https://ik.imagekit.io/4j8cdjgsk/dalal.jpeg',
      'https://ik.imagekit.io/4j8cdjgsk/da.jpeg',
    ],
    category: 'Heritage',
    icon: Landmark,
  },
  {
    id: 3,
    name: 'Jiner Mosjid',
    location: 'Denaetpur, Raipur, Lakshmipur',
    shortDesc: '1888 three-domed historic mosque steeped in local lore',
    fullDesc:
      'Jiner Mosjid is a revered historic mosque located in Denaetpur under Raipur. Built in 1888 on approximately 57 decimals of land, its three-domed silhouette draws inspiration from Delhi’s Jama Masjid. Beneath the main structure lies a notable subterranean chamber—roughly 25 feet below ground—that later became a water-filled well. Local folklore recounting its overnight construction earned it the enduring name "Jiner Mosjid."',
    whyFamous: [
      'Historic three-domed mosque dating back to 1888',
      'Mughal-inspired proportions echoing Jama Masjid',
      'Famous local folklore surrounding its construction',
      'Distinctive subterranean chamber beneath the prayer floor',
      'Fine arched masonry and historic courtyard',
      'Quiet, contemplative spiritual atmosphere',
    ],
    bestTime: 'November to February (Winter)',
    howToReach:
      'About 21 km from Lakshmipur town via CNG, auto-rickshaw, or local bus through Raipur.',
    nearbyAttractions: ['Raipur Bazar', 'Altaf Master Ghat', 'Denaetpur Rural Grounds'],
    images: [
      'https://res.cloudinary.com/doumlnejx/image/upload/v1777541076/Jiner-Mosjid-770x420_bd4np1.jpg',
      'https://res.cloudinary.com/doumlnejx/image/upload/v1777541075/jiner-masjid-700x431_ejepsk.jpg',
      'https://res.cloudinary.com/doumlnejx/image/upload/v1777541076/mosque-pic-67e3d297a966d_er5atc.jpg',
      'https://res.cloudinary.com/doumlnejx/image/upload/v1777541076/240_WhatsApp_Image_2024-09-09_at_21.39.40_1_rmdu6b.jpg',
    ],
    category: 'Religious',
    icon: Landmark,
  },
  {
    id: 4,
    name: 'Raipur Boro Mosque',
    location: 'Raipur Bazar, Lakshmipur',
    shortDesc: 'Prominent 23-domed central mosque accommodating 1,000 worshippers',
    fullDesc:
      'Raipur Boro Mosque is one of the largest and most recognizable houses of worship in Raipur. Distinguished by its remarkable 23-dome roofline, the spacious prayer hall accommodates approximately a thousand worshippers at a time. Positioned north of Raipur Bazar along the Raipur–Faridganj road, it anchors Friday Jumu’ah congregations and major Eid gatherings throughout the year.',
    whyFamous: [
      'Distinctive architectural profile crowned by 23 domes',
      'Spacious prayer hall seating around 1,000 worshippers',
      'Central landmark beside Raipur Bazar and Faridganj Road',
      'Primary community hub for Friday Jumu’ah prayers',
      'Major regional congregation site during Eid',
      'Serene, well-maintained courtyard and prayer space',
    ],
    bestTime: 'Year-round (vibrant on Fridays & Eid)',
    howToReach:
      'Located north of Raipur Bazar beside the Raipur–Faridganj road; directly reachable by rickshaw or CNG.',
    nearbyAttractions: ['Raipur Bazar', 'Altaf Master Ghat', 'Local Sweet Shops'],
    images: [
      'https://res.cloudinary.com/doumlnejx/image/upload/v1777541517/1707248527-img_20240207_014131_wgsy1x.webp',
      'https://res.cloudinary.com/doumlnejx/image/upload/v1777541517/raipur_boro_mosjid_lakshmipur_2_2_jut928.webp',
      'https://res.cloudinary.com/doumlnejx/image/upload/v1777541517/ELUbmBsUcAIph00_lhk3ad.jpg',
      'https://res.cloudinary.com/doumlnejx/image/upload/v1777541517/p120674_aommn3.jpg',
    ],
    category: 'Religious',
    icon: Landmark,
  },
  {
    id: 7,
    name: 'Raipur Fish Hatchery & Training Centre',
    location: 'Raipur Upazila, Lakshmipur',
    shortDesc: 'National-scale government aquaculture hatchery and training institute',
    fullDesc:
      'Raipur Fish Hatchery and Training Centre is one of Bangladesh’s six major government fish hatcheries under the Department of Fisheries. Established during the Noakhali Rural Development Project (1978–1992) with DANIDA support, it transformed regional aquaculture. Today it breeds quality fish fry while training fisheries officers, local farmers, and entrepreneurs in sustainable aquaculture under a Principal Scientific Officer.',
    whyFamous: [
      'One of six major national fish hatcheries in Bangladesh',
      'Established under the historic DANIDA rural development initiative',
      'Active training hub for fisheries officers and entrepreneurs',
      'Supplies high-grade fish fry across the southern delta',
      'Operated under the Department of Fisheries',
      'Model facility for sustainable aquaculture practices',
    ],
    bestTime: 'Year-round (peak breeding in monsoon)',
    howToReach:
      'Located within Raipur Upazila headquarters; easily accessible by local rickshaw or CNG.',
    nearbyAttractions: ['Raipur Bazar', 'Local Fish Farms', 'Meghna River Basin'],
    images: [
      'https://res.cloudinary.com/doumlnejx/image/upload/v1777639332/observerbd.com_1624637873_de5le3.jpg',
      'https://res.cloudinary.com/doumlnejx/image/upload/v1777639332/%E0%A6%8F%E0%A6%9F%E0%A6%BE_%E0%A6%AB%E0%A6%BF%E0%A6%B8_%E0%A6%B9%E0%A7%87%E0%A6%9A%E0%A6%BE%E0%A6%B0%E0%A6%BF%E0%A6%B0_%E0%A6%B8%E0%A6%AE%E0%A7%8D%E0%A6%AE%E0%A7%81%E0%A6%96_%E0%A6%AD%E0%A6%BE%E0%A6%97%E0%A7%87%E0%A6%B0_%E0%A6%9B%E0%A6%AC%E0%A6%BF_2014-02-19_21-04_vdaqyq.jpg',
      'https://res.cloudinary.com/doumlnejx/image/upload/v1777639331/r-k-biofloc-fish-farm-g-e-road-rajnandgaon-fish-farming-thk3ou3skx_uw8yus.avif',
      'https://res.cloudinary.com/doumlnejx/image/upload/v1777639435/raipur-fish-hatchery-and-training-centre-lakshmipur_1_jros5f.jpg',
    ],
    category: 'Institutional',
    icon: Fish,
  },
  {
    id: 8,
    name: 'Betel Nut Orchards (Supari)',
    location: 'Rural Raipur, Lakshmipur',
    shortDesc: 'Signature towering betel nut groves powering the local rural economy',
    fullDesc:
      'Betel nut—known locally as Supari—is one of Raipur’s defining agricultural treasures. The alluvial delta soil and humid coastal climate produce remarkably high-grade harvests traded nationwide across Bangladesh. Tall, slender palms line homesteads and village roads, creating Raipur’s unmistakable green canopy while supporting thousands of local farming families.',
    whyFamous: [
      'Renowned nationwide for premium-grade Supari harvests',
      'Rich alluvial soil and ideal coastal growing climate',
      'Vital pillar of Raipur’s rural household economy',
      'Iconic palm-lined village roads and shaded orchards',
    ],
    bestTime: 'Year-round (main harvest in autumn & winter)',
    howToReach:
      'Visible across rural unions surrounding Raipur town via local road transport.',
    nearbyAttractions: ['Village Homestead Groves', 'Weekly Haat Markets'],
    images: [
      'https://res.cloudinary.com/doumlnejx/image/upload/v1777538546/Betel-Nut-5187_gqeftz.jpg',
      'https://res.cloudinary.com/doumlnejx/image/upload/v1777538544/betel-nut-tree-with-sky_51524-20544_jiktvh.jpg',
      'https://res.cloudinary.com/doumlnejx/image/upload/v1777538545/Betel-NutSupari-Plant-01_ovq6gq.png',
      'https://res.cloudinary.com/doumlnejx/image/upload/v1777538546/Betel-nut-trees-garden_0_1200.jpg_ik5epb.png',
    ],
    category: 'Agriculture',
    icon: Leaf,
  },
  {
    id: 9,
    name: 'Soybean Cultivation Belt',
    location: 'Raipur Plains, Lakshmipur',
    shortDesc: 'Expansive winter soybean fields anchoring regional agriculture',
    fullDesc:
      'Lakshmipur and Raipur form one of Bangladesh’s most productive soybean-growing belts. Following the monsoon retreat, fertile alluvial plains transform into vast green carpets of winter soybean crops supplying both regional mills and national markets—offering a vital livelihood and a striking seasonal landscape.',
    whyFamous: [
      'Large-scale winter cultivation across fertile delta plains',
      'Key contributor to Bangladesh’s national soybean supply',
      'Primary seasonal income source for local growers',
      'Scenic open agricultural horizons during winter months',
    ],
    bestTime: 'November to February (Winter crop season)',
    howToReach:
      'Accessible along rural roads throughout the farming belts of Raipur Upazila.',
    nearbyAttractions: ['Open Delta Farmlands', 'Rural Village Markets'],
    images: [
      'https://res.cloudinary.com/doumlnejx/image/upload/v1777538545/soybean-hero_wlazm5.jpg',
      'https://res.cloudinary.com/doumlnejx/image/upload/v1777538546/Field-soybeans-farm-Oklahoma_ci6xcl.png',
    ],
    category: 'Agriculture',
    icon: Sprout,
  },
];

const CATEGORIES = [
  'All',
  'Riverfront',
  'Heritage',
  'Religious',
  'Institutional',
  'Agriculture',
];

const HIGHLIGHTS = [
  {
    title: 'Meghna Riverfronts',
    description:
      'Open delta waterways, tranquil ghats, wooden ferries, and sweeping golden-hour sunsets.',
    icon: Sun,
  },
  {
    title: 'Architectural Heritage',
    description:
      'Centuries-old mosques, 23-domed prayer halls, and preserved colonial zamindar estates.',
    icon: Landmark,
  },
  {
    title: 'Green Rural Canopy',
    description:
      'Towering betel nut groves, winter soybean fields, and calm village roads away from city noise.',
    icon: Trees,
  },
  {
    title: 'River & Coastal Cuisine',
    description:
      'Fresh Meghna river fish, traditional Bengali hospitality, and beloved local sweet shops.',
    icon: Utensils,
  },
  {
    title: 'Living Aquaculture',
    description:
      'Home to one of Bangladesh’s foremost government fish hatcheries and training institutes.',
    icon: Compass,
  },
  {
    title: 'Photography & Culture',
    description:
      'Migratory winter birds, timeless brickwork, and authentic rural rhythms at every turn.',
    icon: Camera,
  },
];

function DestinationMedia({ destination, index, onOpenLightbox }) {
  const availableImages = destination.images.filter(
    (url) => !isUnavailableImageUrl(url)
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const IconComponent = destination.icon;

  // Archival editorial frame when external photography is currently unavailable
  if (availableImages.length === 0) {
    return (
      <div className="relative aspect-[16/10] rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 flex flex-col justify-between overflow-hidden">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium">
            <IconComponent className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
            {destination.category}
          </span>
          <span className="text-xs font-mono text-slate-400 dark:text-slate-500 tabular-nums">
            {String(index + 1).padStart(2, '0')} / {String(DESTINATIONS.length).padStart(2, '0')}
          </span>
        </div>

        <div className="my-auto py-6 text-center max-w-sm mx-auto">
          <div className="w-12 h-12 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center mx-auto mb-4">
            <IconComponent className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
          </div>
          <p className="text-base font-semibold text-slate-900 dark:text-white tracking-tight">
            {destination.name}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {destination.location}
          </p>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-slate-200/80 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <ImageOff className="w-3.5 h-3.5 text-slate-400" />
            Field photography archive updating
          </span>
          <span className="tabular-nums text-slate-400">Raipur Archive</span>
        </div>
      </div>
    );
  }

  const safeIdx = currentIndex % availableImages.length;

  const handlePrev = (e) => {
    e.stopPropagation();
    setCurrentIndex((prev) =>
      prev > 0 ? prev - 1 : availableImages.length - 1
    );
  };

  const handleNext = (e) => {
    e.stopPropagation();
    setCurrentIndex((prev) =>
      prev < availableImages.length - 1 ? prev + 1 : 0
    );
  };

  return (
    <div>
      <div className="group relative aspect-[16/10] rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-800">
        <SafeImage
          src={availableImages[safeIdx]}
          alt={`${destination.name} — view ${safeIdx + 1}`}
          variant="media"
          FallbackIcon={IconComponent}
          fallbackGradient="from-slate-800 to-slate-900"
          fallbackTitle={destination.name}
          fallbackSubtitle={destination.location}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
        />

        {/* Category tag */}
        <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-950/75 text-white text-[11px] font-medium tracking-wide backdrop-blur-[2px]">
          <IconComponent className="w-3 h-3 text-emerald-300" />
          {destination.category}
        </span>

        {/* Zoom button */}
        <button
          type="button"
          onClick={() => onOpenLightbox(availableImages, safeIdx, destination.name)}
          aria-label={`View ${destination.name} photos fullscreen`}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-slate-950/70 hover:bg-slate-950/90 text-white flex items-center justify-center transition-colors"
        >
          <ZoomIn className="w-4 h-4" />
        </button>

        {/* Prev / Next arrows */}
        {availableImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-slate-950/65 hover:bg-slate-950/90 text-white flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-slate-950/65 hover:bg-slate-950/90 text-white flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-md bg-slate-950/75 text-white text-[11px] font-medium tabular-nums">
              {safeIdx + 1} / {availableImages.length}
            </span>
          </>
        )}
      </div>

      {/* Clean thumbnail bar */}
      {availableImages.length > 1 && (
        <div
          className={`grid gap-2 mt-2.5 ${
            availableImages.length === 2
              ? 'grid-cols-2'
              : availableImages.length === 3
                ? 'grid-cols-3'
                : 'grid-cols-4'
          }`}
        >
          {availableImages.map((imgUrl, idx) => {
            const isActive = idx === safeIdx;
            return (
              <button
                key={imgUrl}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Show photo ${idx + 1} of ${destination.name}`}
                className={`relative aspect-[16/10] rounded-lg overflow-hidden border transition-all ${
                  isActive
                    ? 'border-emerald-700 dark:border-emerald-400 ring-1 ring-emerald-700/40'
                    : 'border-slate-200 dark:border-slate-800 opacity-70 hover:opacity-100'
                }`}
              >
                <SafeImage
                  src={imgUrl}
                  alt={`${destination.name} thumbnail ${idx + 1}`}
                  variant="media"
                  fallbackGradient="from-slate-800 to-slate-900"
                  className="w-full h-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function DestinationModal({ destination, onClose }) {
  const IconComponent = destination.icon;
  const availableImages = destination.images.filter(
    (url) => !isUnavailableImageUrl(url)
  );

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
      aria-labelledby="destination-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-fade-up relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close visitor guide"
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {availableImages.length > 0 && (
          <div className="relative aspect-[21/9] bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <SafeImage
              src={availableImages[0]}
              alt={destination.name}
              variant="media"
              FallbackIcon={IconComponent}
              fallbackGradient="from-slate-800 to-slate-900"
              className="w-full h-full object-cover"
            />
            <span className="absolute bottom-4 left-6 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-950/85 text-white text-xs font-medium backdrop-blur-[2px]">
              <IconComponent className="w-3.5 h-3.5 text-emerald-300" />
              {destination.category}
            </span>
          </div>
        )}

        <div className="p-6 sm:p-8">
          <div className="mb-5 pr-8">
            <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium flex items-center gap-1.5 mb-1.5">
              <MapPin className="w-3.5 h-3.5" />
              {destination.location}
            </p>
            <h2
              id="destination-modal-title"
              className="text-2xl font-semibold text-slate-900 dark:text-white tracking-tight"
            >
              {destination.name}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              {destination.shortDesc}
            </p>
          </div>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
            {destination.fullDesc}
          </p>

          {/* Practical Visit Metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 mb-6">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400 block">
                Best Time to Visit
              </span>
              <span className="text-sm font-medium text-slate-900 dark:text-white mt-0.5 block">
                {destination.bestTime}
              </span>
            </div>
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400 block">
                How to Reach
              </span>
              <span className="text-sm font-medium text-slate-900 dark:text-white mt-0.5 block">
                {destination.howToReach}
              </span>
            </div>
          </div>

          {/* All Key Highlights */}
          <div className="mb-6">
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-3">
              Why This Place Is Notable
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
              {destination.whyFamous.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300"
                >
                  <Check className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Nearby Attractions */}
          {destination.nearbyAttractions &&
            destination.nearbyAttractions.length > 0 && (
              <div className="mb-6 pt-5 border-t border-slate-200/80 dark:border-slate-800">
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-3">
                  Nearby Points of Interest
                </h3>
                <div className="flex flex-wrap gap-2">
                  {destination.nearbyAttractions.map((place) => (
                    <span
                      key={place}
                      className="px-3 py-1 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium"
                    >
                      {place}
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
              Connect with Raipurian Club
              <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium transition-colors"
            >
              Close Guide
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ImageLightboxModal({ images, initialIndex = 0, title, onClose }) {
  const [modalIndex, setModalIndex] = useState(initialIndex);

  const handlePrev = useCallback(() => {
    setModalIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1));
  }, [images.length]);

  const handleNext = useCallback(() => {
    setModalIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0));
  }, [images.length]);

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
        aria-label="Close photo viewer"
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
            src={images[modalIndex]}
            alt={`${title} — photo ${modalIndex + 1}`}
            variant="media"
            fallbackGradient="from-slate-800 to-slate-900"
            fallbackTitle={title}
            className="w-full max-h-[75vh] object-contain mx-auto bg-slate-950"
          />

          {images.length > 1 && (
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
          <span>{title}</span>
          <span className="tabular-nums text-slate-400">
            {modalIndex + 1} / {images.length}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function RaipurTravelPage() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedDestination, setSelectedDestination] = useState(null);
  const [lightboxState, setLightboxState] = useState(null);

  const filteredDestinations =
    activeCategory === 'All'
      ? DESTINATIONS
      : DESTINATIONS.filter((d) => d.category === activeCategory);

  const openLightbox = (images, initialIndex, title) => {
    setLightboxState({ images, initialIndex, title });
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Architectural Hero Header with authentic Raipur riverfront photography + dark-to-light scrim */}
      <section className="relative overflow-hidden bg-slate-950 border-b border-slate-200 dark:border-slate-800/80">
        <div className="absolute inset-0">
          <SafeImage
            src="https://ik.imagekit.io/4j8cdjgsk/altaf_master_ghat.jpg"
            alt="Meghna Riverfront at Altaf Master Ghat, Raipur"
            variant="hero"
            loading="eager"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-linear-to-r from-slate-950/85 via-slate-950/60 to-slate-950/35 sm:via-slate-950/45 sm:to-slate-950/10" />
          <div className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-slate-950/60 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-slate-950/75 via-slate-950/30 to-transparent" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-14 sm:pt-32 sm:pb-16">
          <div className="max-w-3xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-300 mb-4">
              Heritage &amp; Landscapes
            </p>
            <h1 className="text-3xl sm:text-5xl font-semibold text-white tracking-[-0.025em] leading-[1.12] mb-4 drop-shadow-xs">
              Discover the Beauty of Raipur
            </h1>
            <p className="text-base sm:text-lg text-slate-100/90 leading-relaxed max-w-2xl">
              Explore the Meghna riverfronts, 19th-century mosques, colonial zamindar architecture, and fertile agricultural traditions of Raipur, Lakshmipur.
            </p>
          </div>

          {/* Architectural Summary Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-0 sm:divide-x divide-white/20 mt-10 pt-7 border-t border-white/20">
            {[
              { value: '7', label: 'Notable Landmarks' },
              { value: '1888', label: 'Historic Mosque Era' },
              { value: 'Meghna', label: 'Riverfront Basin' },
              { value: 'Oct–Mar', label: 'Ideal Visit Season' },
            ].map((stat, idx) => (
              <div
                key={stat.label}
                className={idx === 0 ? 'sm:pr-6' : 'sm:px-6'}
              >
                <div className="text-2xl font-semibold text-white tracking-tight tabular-nums drop-shadow-xs">
                  {stat.value}
                </div>
                <div className="text-xs text-slate-200/90 mt-1">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Regional Character / Why Raipur */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 overflow-x-hidden">
        <ScrollSlideIn direction="left" distance={48} className="max-w-2xl mb-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-700 dark:text-emerald-400 mb-2">
            Regional Character
          </p>
          <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-[-0.02em]">
            What Defines Raipur, Lakshmipur
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
            Shaped by the Meghna delta, historic architecture, and close-knit rural enterprise, Raipur offers a quiet depth rarely found near major cities.
          </p>
        </ScrollSlideIn>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {HIGHLIGHTS.map((item, idx) => {
            const IconComponent = item.icon;
            return (
              <ScrollSlideIn
                key={item.title}
                direction={idx % 2 === 0 ? 'left' : 'right'}
                distance={48}
                delay={(idx % 3) * 0.08}
                className="p-6 rounded-xl bg-slate-50/70 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800"
              >
                <div className="w-9 h-9 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center mb-4">
                  <IconComponent className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                </div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white tracking-tight mb-1.5">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {item.description}
                </p>
              </ScrollSlideIn>
            );
          })}
        </div>
      </section>

      {/* Places & Landmarks Header + Category Filter */}
      <section className="border-t border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-700 dark:text-emerald-400 mb-2">
                Curated Field Guide
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-[-0.02em]">
                Notable Places &amp; Heritage Sites
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2 max-w-xl">
                Filter by theme or open any landmark’s visitor guide for travel routes, seasonal timing, and nearby points of interest.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filter places by category"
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
                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200/80 dark:border-slate-800'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Alternating Editorial Destination Bands */}
      <div id="destinations-list">
        {filteredDestinations.map((destination, idx) => {
          const isEven = idx % 2 === 0;
          const availablePhotos = destination.images.filter(
            (url) => !isUnavailableImageUrl(url)
          );

          return (
            <section
              key={destination.id}
              data-destination-card
              className={`border-t border-slate-200/80 dark:border-slate-800/80 overflow-x-hidden ${
                isEven
                  ? 'bg-white dark:bg-slate-950'
                  : 'bg-slate-50/70 dark:bg-slate-900/40'
              }`}
            >
              <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
                  {/* Media Column */}
                  <ScrollSlideIn
                    direction={isEven ? 'left' : 'right'}
                    delay={isEven ? 0 : 0.1}
                    className={`lg:col-span-6 ${
                      isEven ? 'lg:order-1' : 'lg:order-2'
                    }`}
                  >
                    <DestinationMedia
                      destination={destination}
                      index={idx}
                      onOpenLightbox={openLightbox}
                    />
                  </ScrollSlideIn>

                  {/* Content Column */}
                  <ScrollSlideIn
                    direction={isEven ? 'right' : 'left'}
                    delay={isEven ? 0.1 : 0}
                    className={`lg:col-span-6 space-y-5 ${
                      isEven ? 'lg:order-2' : 'lg:order-1'
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-2">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-700 dark:text-emerald-400 tabular-nums">
                          {String(idx + 1).padStart(2, '0')} · {destination.category}
                        </span>
                        <span className="text-slate-300 dark:text-slate-700">·</span>
                        <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          {destination.location}
                        </span>
                      </div>

                      <h3 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-[-0.02em]">
                        {destination.name}
                      </h3>
                      <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">
                        {destination.shortDesc}
                      </p>
                    </div>

                    <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed">
                      {destination.fullDesc}
                    </p>

                    {/* Key Highlights */}
                    <div className="pt-2">
                      <h4 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-3">
                        Key Highlights
                      </h4>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2">
                        {destination.whyFamous.slice(0, 4).map((point) => (
                          <li
                            key={point}
                            className="flex items-start gap-2 text-[13px] text-slate-700 dark:text-slate-300"
                          >
                            <Check className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Practical Info Hairline Row */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-200/80 dark:border-slate-800">
                      <div className="flex items-start gap-2.5">
                        <Calendar className="w-4 h-4 text-emerald-700 dark:text-emerald-400 mt-0.5 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">
                            Best Time
                          </p>
                          <p className="text-sm font-medium text-slate-800 dark:text-slate-200 mt-0.5">
                            {destination.bestTime}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <Navigation className="w-4 h-4 text-emerald-700 dark:text-emerald-400 mt-0.5 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">
                            Access
                          </p>
                          <p className="text-sm font-medium text-slate-800 dark:text-slate-200 mt-0.5 line-clamp-2">
                            {destination.howToReach}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => setSelectedDestination(destination)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium transition-colors"
                      >
                        Visitor Guide
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      {availablePhotos.length > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            openLightbox(availablePhotos, 0, destination.name)
                          }
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium transition-colors"
                        >
                          View Photos ({availablePhotos.length})
                        </button>
                      )}
                    </div>
                  </ScrollSlideIn>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* Architectural Travel Notes Band */}
      <section className="border-t border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-950 overflow-x-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="rounded-2xl bg-[#0B1412] dark:bg-slate-900 border border-slate-800 px-6 py-10 sm:px-12 sm:py-12">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-white/10">
              <ScrollSlideIn direction="left" distance={56} className="max-w-xl">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-300 mb-2">
                  Planning Your Visit
                </p>
                <h2 className="text-2xl sm:text-3xl font-semibold text-white tracking-[-0.02em]">
                  Practical Travel Notes for Raipur
                </h2>
              </ScrollSlideIn>
              <ScrollSlideIn
                direction="right"
                distance={56}
                delay={0.1}
                className="shrink-0 self-start lg:self-auto"
              >
                <Link
                  href="/members"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium transition-colors"
                >
                  Meet the Raipurian Community
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </ScrollSlideIn>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8">
              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-white/[0.06] border border-white/10 flex items-center justify-center shrink-0">
                  <Calendar className="w-4 h-4 text-emerald-300" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white mb-1">
                    Best Season
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Visit between October and March for cool delta breezes, clear skies, and migratory birds along the Meghna.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-white/[0.06] border border-white/10 flex items-center justify-center shrink-0">
                  <Car className="w-4 h-4 text-emerald-300" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white mb-1">
                    Getting Around
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Raipur town connects easily via Lakshmipur highway buses, local CNGs, and rickshaws for short landmark hops.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-white/[0.06] border border-white/10 flex items-center justify-center shrink-0">
                  <Utensils className="w-4 h-4 text-emerald-300" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white mb-1">
                    Local Flavors
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Sample fresh Meghna hilsa and river fish, traditional Bengali sweets around Raipur Bazar, and local village tea.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Modals */}
      {selectedDestination && (
        <DestinationModal
          destination={selectedDestination}
          onClose={() => setSelectedDestination(null)}
        />
      )}

      {lightboxState && (
        <ImageLightboxModal
          images={lightboxState.images}
          initialIndex={lightboxState.initialIndex}
          title={lightboxState.title}
          onClose={() => setLightboxState(null)}
        />
      )}
    </div>
  );
}
