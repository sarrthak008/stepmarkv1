export type TripSubType = {
  id: string;
  label: string;
  slug: string;
  description?: string;
};

export type TripType = {
  id: string;
  label: string;
  slug: string;
  icon: string;
  showInNav: boolean;
  showInFooter: boolean;
  order: number;
  subTypes: TripSubType[];
};

const sub = (id: string, label: string, slug: string, description?: string): TripSubType => ({
  id,
  label,
  slug,
  ...(description ? { description } : {}),
});

export const tripTypes: TripType[] = [
  {
    id: "trekking",
    label: "Trekking",
    slug: "trekking",
    icon: "RiLandscapeLine",
    showInNav: true,
    showInFooter: true,
    order: 1,
    subTypes: [
      sub("himalayan-trekking", "Himalayan Trekking", "himalayan-trekking"),
      sub("sahyadri-trekking", "Sahyadri Trekking", "sahyadri-trekking"),
      sub("indian-trekking", "Indian Trekking", "indian-trekking"),
      sub("international-trekking", "International Trekking", "international-trekking"),
      sub("forest-jungle-treks", "Forest & Jungle Treks", "forest-jungle-treks"),
      sub("weekend-one-day-treks", "Weekend One Day Treks", "weekend-one-day-treks"),
      sub("camping-trekking", "Camping & Trekking", "camping-trekking"),
      sub("fort-treks", "Fort Treks", "fort-treks"),
      sub("waterfall-adventures", "Waterfall Adventures", "waterfall-adventures"),
      sub("custom-trek-packages", "Custom Trek Packages", "custom-trek-packages"),
    ],
  },
  {
    id: "bike-riding",
    label: "Bike Riding",
    slug: "bike-riding",
    icon: "RiMotorbikeLine",
    showInNav: true,
    showInFooter: true,
    order: 2,
    subTypes: [
      sub("himalayan-bike-expeditions", "Himalayan Bike Expeditions", "himalayan-bike-expeditions"),
      sub("all-india-bike-expeditions", "All India Bike Expeditions", "all-india-bike-expeditions"),
      sub("maharashtra-bike-expeditions", "Maharashtra Bike Expeditions", "maharashtra-bike-expeditions"),
      sub("international-bike-expeditions", "International Bike Expeditions", "international-bike-expeditions"),
      sub("weekend-bike-expeditions", "Weekend Bike Expeditions", "weekend-bike-expeditions"),
      sub("customized-bike-expeditions", "Customized Bike Expeditions", "customized-bike-expeditions"),
    ],
  },
  {
    id: "wildlife-safari",
    label: "Wildlife Safari",
    slug: "wildlife-safari",
    icon: "RiBearSmileLine",
    showInNav: true,
    showInFooter: true,
    order: 3,
    subTypes: [
      sub("indian-national-parks", "Indian National Parks", "indian-national-parks"),
      sub("maharashtra-wildlife", "Maharashtra Wildlife", "maharashtra-wildlife"),
      sub("tiger-safari", "Tiger Safari", "tiger-safari"),
      sub("international-wildlife-safari", "International Wildlife Safari", "international-wildlife-safari"),
      sub("birdwatching", "Birdwatching", "birdwatching"),
      sub("wildlife-photography", "Wildlife Photography", "wildlife-photography"),
      sub("forest-jungle-trails", "Forest & Jungle Trails", "forest-jungle-trails"),
    ],
  },
  {
    id: "tours",
    label: "Tours",
    slug: "tours",
    icon: "RiSuitcase3Line",
    showInNav: true,
    showInFooter: true,
    order: 4,
    subTypes: [
      sub("maharashtra-tours", "Maharashtra Tours", "maharashtra-tours"),
      sub("india-tours", "India Tours", "india-tours"),
      sub("international-tours", "International Tours", "international-tours"),
      sub("temple-heritage", "Temple & Heritage", "temple-heritage"),
      sub("cultural-food", "Cultural & Food", "cultural-food"),
      sub("family-tours", "Family Tours", "family-tours"),
      sub("group-tours", "Group Tours", "group-tours"),
      sub("school-educational", "School & College Educational", "school-educational"),
      sub("customized-tours", "Customized Tours", "customized-tours"),
    ],
  },
  {
    id: "city-tours",
    label: "City Tours",
    slug: "city-tours",
    icon: "RiBuildingLine",
    showInNav: true,
    showInFooter: true,
    order: 5,
    subTypes: [
      sub("maharashtra-city-tours", "Maharashtra City Tours", "maharashtra-city-tours"),
      sub("india-city-tours", "India City Tours", "india-city-tours"),
      sub("international-city-tours", "International City Tours", "international-city-tours"),
      sub("heritage-walks", "Heritage Walks", "heritage-walks"),
      sub("food-walks", "Food Walks", "food-walks"),
      sub("night-city-tours", "Night City Tours", "night-city-tours"),
      sub("customized-city-tours", "Customized City Tours", "customized-city-tours"),
    ],
  },
  {
    id: "agro-tourism",
    label: "Agro Tourism",
    slug: "agro-tourism",
    icon: "RiPlantLine",
    showInNav: true,
    showInFooter: true,
    order: 6,
    subTypes: [
      sub("weekend-farm-stay", "Weekend Farm Stay", "weekend-farm-stay"),
      sub("family-farm-holidays", "Family Farm Holidays", "family-farm-holidays"),
      sub("organic-farm-experience", "Organic Farm Experience", "organic-farm-experience"),
      sub("strawberry-fruit-farm-tours", "Strawberry & Fruit Farm Tours", "strawberry-fruit-farm-tours"),
      sub("village-food-tours", "Village Food Tours", "village-food-tours"),
      sub("farm-camping", "Farm Camping", "farm-camping"),
      sub("school-educational", "School Educational", "school-educational"),
      sub("corporate-farm-outings", "Corporate Farm Outings", "corporate-farm-outings"),
      sub("customized-rural-tours", "Customized Rural Tours", "customized-rural-tours"),
    ],
  },
  {
    id: "corporate-tours",
    label: "Corporate Tours",
    slug: "corporate-tours",
    icon: "RiTeamLine",
    showInNav: true,
    showInFooter: true,
    order: 7,
    subTypes: [
      sub("corporate-outings", "Corporate Outings", "corporate-outings"),
      sub("team-building", "Team Building", "team-building"),
      sub("corporate-trekking", "Corporate Trekking", "corporate-trekking"),
      sub("corporate-camping", "Corporate Camping", "corporate-camping"),
      sub("corporate-adventure", "Corporate Adventure", "corporate-adventure"),
      sub("mice-travel", "MICE Travel", "mice-travel"),
      sub("customized-corporate-packages", "Customized Corporate Packages", "customized-corporate-packages"),
    ],
  },
  {
    id: "international-tours",
    label: "International Tours",
    slug: "international-tours",
    icon: "RiEarthLine",
    showInNav: true,
    showInFooter: true,
    order: 8,
    subTypes: [
      sub("asia", "Asia", "asia"),
      sub("middle-east", "Middle East", "middle-east"),
      sub("europe", "Europe", "europe"),
      sub("africa", "Africa", "africa"),
      sub("americas", "Americas", "americas"),
      sub("australia-oceania", "Australia & Oceania", "australia-oceania"),
      sub("international-group-tours", "International Group Tours", "international-group-tours"),
      sub("honeymoon-packages", "Honeymoon Packages", "honeymoon-packages"),
      sub("adventure-holidays", "Adventure Holidays", "adventure-holidays"),
      sub("customized-international-tours", "Customized International Tours", "customized-international-tours"),
    ],
  },
];

export const getTripTypes = (): TripType[] =>
  [...tripTypes].sort((a, b) => a.order - b.order);

export const getNavTripTypes = (): TripType[] => getTripTypes().filter((t) => t.showInNav);

export const getFooterTripTypes = (): TripType[] => getTripTypes().filter((t) => t.showInFooter);

export const findTripType = (slug: string): TripType | undefined =>
  getTripTypes().find((t) => t.slug === slug);

export const findSubType = (typeSlug: string, subSlug: string): TripSubType | undefined =>
  findTripType(typeSlug)?.subTypes.find((s) => s.slug === subSlug);

export const getTypeById = (id: string): TripType | undefined =>
  getTripTypes().find((t) => t.id === id);

export const getLabelById = (typeId: string, subTypeId?: string): string => {
  const type = getTypeById(typeId);
  if (!type) return "";
  const subType = subTypeId ? type.subTypes.find((s) => s.id === subTypeId) : undefined;
  return subType ? `${type.label} · ${subType.label}` : type.label;
};
