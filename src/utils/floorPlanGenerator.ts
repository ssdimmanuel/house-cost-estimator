export type PlotFacing = 'east' | 'north' | 'west' | 'south';
export type LayoutStyle = 'vastu' | 'modern';
export type BHKChoice = 'auto' | '1bhk' | '2bhk' | '3bhk' | '4bhk';

export type RoomCategory =
  | 'living'
  | 'bedroom'
  | 'kitchen'
  | 'bath'
  | 'parking'
  | 'utility'
  | 'balcony'
  | 'stairs';

export interface FloorPlanRoom {
  id: string;
  name: string;
  shortName: string;
  category: RoomCategory;
  // Normalized 0..100 grid coordinates for seamless zero-overlap SVG rendering
  x: number;
  y: number;
  w: number;
  h: number;
  widthFt: number;
  lengthFt: number;
  areaSqFt: number;
  tip: string;
}

export interface FloorPlanSuggestion {
  title: string;
  bhkLabel: string;
  resolvedBhk: Exclude<BHKChoice, 'auto'>;
  subtitle: string;
  approxWidthFt: number;
  approxDepthFt: number;
  totalFloorSqFt: number;
  rooms: FloorPlanRoom[];
  highlights: string[];
  vastuSummary: string;
}

interface RawRoomSpec {
  id: string;
  name: string;
  shortName: string;
  category: RoomCategory;
  x: number;
  y: number;
  w: number;
  h: number;
  tip: string;
}

export const ROOM_COLORS: Record<
  RoomCategory,
  { fill: string; activeFill: string; text: string; badge: string }
> = {
  living: {
    fill: '#FFF7ED',
    activeFill: '#FFEDD5',
    text: '#9A3412',
    badge: 'bg-orange-50 text-orange-800',
  },
  bedroom: {
    fill: '#F0FDFA',
    activeFill: '#CCFBF1',
    text: '#115E59',
    badge: 'bg-teal-50 text-teal-800',
  },
  kitchen: {
    fill: '#FEFCE8',
    activeFill: '#FEF08A',
    text: '#854D0E',
    badge: 'bg-amber-50 text-amber-800',
  },
  bath: {
    fill: '#EFF6FF',
    activeFill: '#DBEAFE',
    text: '#1E40AF',
    badge: 'bg-blue-50 text-blue-800',
  },
  parking: {
    fill: '#F5F5F4',
    activeFill: '#E7E5E4',
    text: '#44403C',
    badge: 'bg-stone-100 text-stone-700',
  },
  utility: {
    fill: '#FAF5FF',
    activeFill: '#F3E8FF',
    text: '#6B21A8',
    badge: 'bg-purple-50 text-purple-800',
  },
  balcony: {
    fill: '#ECFDF5',
    activeFill: '#D1FAE5',
    text: '#065F46',
    badge: 'bg-emerald-50 text-emerald-800',
  },
  stairs: {
    fill: '#F5F5F4',
    activeFill: '#E7E5E4',
    text: '#57534E',
    badge: 'bg-stone-100 text-stone-700',
  },
};

function getVastuSummary(facing: PlotFacing): string {
  switch (facing) {
    case 'east':
      return 'East-facing entrance welcomes morning sunlight. Kitchen placed in South-East (Agni corner) and Master Bedroom in South-West for stability.';
    case 'north':
      return 'North-facing entrance aligns with prosperity. Living & Pooja stay in the bright North-East while Master Bedroom anchors the South-West.';
    case 'west':
      return 'West-facing layout buffers afternoon heat with utility/stairs on the West and keeps living areas cool and cross-ventilated.';
    case 'south':
      return 'South-facing plan places the entrance in the favorable South-East zone with bedrooms shielded from harsh midday sun.';
  }
}

export function generateFloorPlan(params: {
  perFloorArea: number;
  floors: number;
  parkingArea: number;
  selectedFloorIndex: number; // 0 = Ground, 1+ = Upper
  facing: PlotFacing;
  style: LayoutStyle;
  bhkChoice?: BHKChoice;
}): FloorPlanSuggestion {
  const {
    perFloorArea,
    floors,
    parkingArea,
    selectedFloorIndex,
    facing,
    style,
    bhkChoice = 'auto',
  } = params;

  const isGround = selectedFloorIndex === 0;
  const hasParkingOnGround = isGround && parkingArea >= 100;
  const totalFloorSqFt = Math.max(
    300,
    perFloorArea + (hasParkingOnGround ? parkingArea : 0)
  );

  // Typical Indian residential plot aspect ratio ~ 3:4 (width : depth)
  const approxWidthFt = Math.max(
    15,
    Math.round(Math.sqrt(totalFloorSqFt * 0.75))
  );
  const approxDepthFt = Math.max(20, Math.round(totalFloorSqFt / approxWidthFt));

  const resolvedBhk: Exclude<BHKChoice, 'auto'> =
    bhkChoice !== 'auto'
      ? bhkChoice
      : perFloorArea < 650
        ? '1bhk'
        : perFloorArea <= 1150
          ? '2bhk'
          : perFloorArea <= 1650
            ? '3bhk'
            : '4bhk';

  let bhkLabel = '2 BHK';
  let title = '';
  let subtitle = '';
  let rawRooms: RawRoomSpec[] = [];
  let highlights: string[] = [];

  if (resolvedBhk === '1bhk') {
    bhkLabel = '1 BHK';
    title = isGround
      ? 'Compact 1BHK Ground Floor'
      : `Compact 1BHK Floor ${selectedFloorIndex + 1}`;
    subtitle =
      'Smart space-saving layout ideal for 20×30 plots or rental floors';
    highlights = [
      'Zero wasted corridor space for maximum room size',
      'Attached bath + easy kitchen utility access',
      hasParkingOnGround
        ? 'Dedicated front parking bay'
        : 'Front sit-out / balcony for natural light',
    ];

    if (isGround && hasParkingOnGround) {
      rawRooms = [
        { id: 'master', name: 'Master Bedroom', shortName: 'Master Bed', category: 'bedroom', x: 0, y: 0, w: 62, h: 42, tip: 'Fits a queen bed, 6-ft wardrobe & study corner.' },
        { id: 'kitchen', name: 'Kitchen + Utility', shortName: 'Kitchen', category: 'kitchen', x: 62, y: 0, w: 38, h: 42, tip: 'L-shaped granite counter with exhaust on outer wall.' },
        { id: 'bath', name: 'Common Bath', shortName: 'Bath', category: 'bath', x: 0, y: 42, w: 28, h: 26, tip: 'Wet/dry separation with overhead loft storage.' },
        { id: 'living', name: 'Living & Dining', shortName: 'Living Hall', category: 'living', x: 28, y: 42, w: 72, h: 32, tip: 'Bright central hall connecting entrance and kitchen.' },
        { id: 'stairs', name: 'Staircase', shortName: 'Stairs', category: 'stairs', x: 0, y: 68, w: 28, h: 32, tip: 'External/semi-open stairs allow future floor rental.' },
        { id: 'parking', name: 'Car & Bike Parking', shortName: 'Parking', category: 'parking', x: 28, y: 74, w: 72, h: 26, tip: 'Covered front bay with direct entry to living room.' },
      ];
    } else {
      rawRooms = [
        { id: 'master', name: 'Master Bedroom', shortName: 'Master Bed', category: 'bedroom', x: 0, y: 0, w: 60, h: 46, tip: 'Quiet rear bedroom with cross-ventilation window.' },
        { id: 'kitchen', name: 'Kitchen', shortName: 'Kitchen', category: 'kitchen', x: 60, y: 0, w: 40, h: 46, tip: 'Compact modular kitchen with fridge alcove.' },
        { id: 'bath', name: 'Bathroom', shortName: 'Bath', category: 'bath', x: 0, y: 46, w: 30, h: 26, tip: 'Centrally located for bedroom and guests.' },
        { id: 'living', name: 'Living & Dining', shortName: 'Living Hall', category: 'living', x: 30, y: 46, w: 70, h: 36, tip: 'Open hall with TV wall and 4-seater dining.' },
        { id: 'stairs', name: 'Staircase', shortName: 'Stairs', category: 'stairs', x: 0, y: 72, w: 30, h: 28, tip: 'Compact U-shaped staircase.' },
        { id: 'balcony', name: isGround ? 'Front Verandah' : 'Front Balcony', shortName: isGround ? 'Verandah' : 'Balcony', category: 'balcony', x: 30, y: 82, w: 70, h: 18, tip: 'Great for plants, seating & evening breeze.' },
      ];
    }
  } else if (resolvedBhk === '2bhk') {
    bhkLabel = '2 BHK';
    title = isGround
      ? style === 'vastu'
        ? 'Vastu-Balanced 2BHK Ground Floor'
        : 'Modern Open-Plan 2BHK Ground Floor'
      : `2BHK Upper Floor (Floor ${selectedFloorIndex + 1})`;
    subtitle =
      'Most popular Indian family layout — balanced bedrooms, hall & kitchen';
    highlights = [
      '2 full bedrooms (Master with attached bath + Kids/Guest room)',
      style === 'vastu'
        ? 'Dedicated Pooja nook & Vastu-aligned kitchen'
        : 'Extra-wide open living + dining space',
      hasParkingOnGround
        ? 'Dedicated front car parking with portico'
        : 'Spacious front balcony for fresh air',
    ];

    if (isGround && hasParkingOnGround) {
      rawRooms = [
        { id: 'master', name: 'Master Bedroom', shortName: 'Master Bed', category: 'bedroom', x: 0, y: 0, w: 50, h: 36, tip: 'King-size bed, full wall wardrobe & attached bath.' },
        { id: 'bed2', name: 'Bedroom 2', shortName: 'Bedroom 2', category: 'bedroom', x: 50, y: 0, w: 50, h: 36, tip: 'Ideal for kids or parents with 2-side ventilation.' },
        { id: 'bath1', name: 'Attached Bath', shortName: 'M. Bath', category: 'bath', x: 0, y: 36, w: 24, h: 18, tip: 'Private bathroom attached to Master Bedroom.' },
        { id: 'bath2', name: 'Common Bath', shortName: 'C. Bath', category: 'bath', x: 24, y: 36, w: 22, h: 18, tip: 'Accessible from dining & Bedroom 2.' },
        { id: 'kitchen', name: style === 'vastu' ? 'Kitchen (SE)' : 'Open Kitchen', shortName: 'Kitchen', category: 'kitchen', x: 46, y: 36, w: 54, h: 24, tip: 'Spacious modular kitchen with utility wash area.' },
        { id: 'living', name: style === 'vastu' ? 'Living & Dining' : 'Grand Living Hall', shortName: 'Living & Dining', category: 'living', x: 0, y: 54, w: 46, h: 46, tip: 'Welcoming sofa lounge + dining table space.' },
        { id: 'pooja', name: style === 'vastu' ? 'Pooja / Foyer' : 'Study Nook', shortName: style === 'vastu' ? 'Pooja' : 'Study', category: 'utility', x: 46, y: 60, w: 24, h: 14, tip: style === 'vastu' ? 'Peaceful North-East Pooja space.' : 'Handy work-from-home desk corner.' },
        { id: 'stairs', name: 'Staircase', shortName: 'Stairs', category: 'stairs', x: 70, y: 60, w: 30, h: 14, tip: 'Smooth rise stairs to upper floors / terrace.' },
        { id: 'parking', name: 'Covered Car Parking', shortName: 'Car Parking', category: 'parking', x: 46, y: 74, w: 54, h: 26, tip: 'Fits 1 car + 2 two-wheelers comfortably.' },
      ];
    } else {
      rawRooms = [
        { id: 'master', name: 'Master Bedroom', shortName: 'Master Bed', category: 'bedroom', x: 0, y: 0, w: 50, h: 38, tip: 'Spacious master suite with king bed & wardrobe.' },
        { id: 'bed2', name: 'Bedroom 2', shortName: 'Bedroom 2', category: 'bedroom', x: 50, y: 0, w: 50, h: 38, tip: 'Great for children or guests with study desk.' },
        { id: 'bath1', name: 'Attached Bath', shortName: 'M. Bath', category: 'bath', x: 0, y: 38, w: 25, h: 18, tip: 'Private attached bathroom with shower glass.' },
        { id: 'bath2', name: 'Common Bath', shortName: 'C. Bath', category: 'bath', x: 25, y: 38, w: 25, h: 18, tip: 'Shared bath for guests & Bedroom 2.' },
        { id: 'kitchen', name: isGround ? 'Kitchen + Utility' : 'Pantry / Kitchen', shortName: 'Kitchen', category: 'kitchen', x: 50, y: 38, w: 50, h: 24, tip: 'L-shaped counter with separate utility sink.' },
        { id: 'living', name: isGround ? 'Living & Dining Hall' : 'Family Lounge', shortName: isGround ? 'Living Hall' : 'Family Lounge', category: 'living', x: 0, y: 56, w: 50, h: 28, tip: 'Bright family gathering area with TV console.' },
        { id: 'stairs', name: 'Staircase + Pooja', shortName: 'Stairs', category: 'stairs', x: 50, y: 62, w: 50, h: 22, tip: 'Well-lit staircase landing with storage under steps.' },
        { id: 'balcony', name: isGround ? 'Front Sit-Out' : 'Wide Front Balcony', shortName: isGround ? 'Sit-Out' : 'Balcony', category: 'balcony', x: 0, y: 84, w: 100, h: 16, tip: 'Full-width front verandah / balcony for greenery.' },
      ];
    }
  } else if (resolvedBhk === '3bhk') {
    bhkLabel = '3 BHK';
    title = isGround
      ? 'Spacious 3BHK Ground Floor'
      : `Spacious 3BHK Upper Floor (Floor ${selectedFloorIndex + 1})`;
    subtitle =
      'Generous family home with 3 bedrooms, separate dining & modern kitchen';
    highlights = [
      '3 full bedrooms with 2 attached baths + 1 common bath',
      'Separate formal living lounge & family dining area',
      style === 'vastu'
        ? 'Dedicated Pooja room + kitchen utility yard'
        : 'Island/peninsula kitchen + home office nook',
    ];

    rawRooms = [
      { id: 'master', name: 'Master Suite', shortName: 'Master Suite', category: 'bedroom', x: 0, y: 0, w: 42, h: 36, tip: 'Large suite with walk-in wardrobe & king bed.' },
      { id: 'bath1', name: 'Master Bath', shortName: 'M. Bath', category: 'bath', x: 42, y: 0, w: 18, h: 18, tip: 'Double-vanity or spacious shower enclosure.' },
      { id: 'bath2', name: 'Bath 2', shortName: 'Bath 2', category: 'bath', x: 42, y: 18, w: 18, h: 18, tip: 'Attached bath for Bedroom 2.' },
      { id: 'bed2', name: 'Bedroom 2', shortName: 'Bedroom 2', category: 'bedroom', x: 60, y: 0, w: 40, h: 36, tip: 'Spacious family bedroom with balcony window.' },
      { id: 'bed3', name: 'Bedroom 3', shortName: 'Bedroom 3', category: 'bedroom', x: 0, y: 36, w: 36, h: 32, tip: 'Ground-floor friendly parents/guest bedroom.' },
      { id: 'living', name: 'Living & Dining Hall', shortName: 'Living & Dining', category: 'living', x: 36, y: 36, w: 38, h: 42, tip: 'Grand double-zone hall for 6-seater sofa & dining.' },
      { id: 'kitchen', name: 'Modular Kitchen', shortName: 'Kitchen', category: 'kitchen', x: 74, y: 36, w: 26, h: 32, tip: 'Full U-shaped modular kitchen + utility wash.' },
      { id: 'bath3', name: 'Common Bath', shortName: 'C. Bath', category: 'bath', x: 0, y: 68, w: 18, h: 32, tip: 'Convenient guest washroom near living.' },
      { id: 'pooja', name: style === 'vastu' ? 'Pooja Room' : 'Home Office', shortName: style === 'vastu' ? 'Pooja' : 'Office', category: 'utility', x: 18, y: 68, w: 18, h: 32, tip: style === 'vastu' ? 'Dedicated quiet Pooja room.' : 'Dedicated WFH study room.' },
      { id: 'stairs', name: 'Staircase', shortName: 'Stairs', category: 'stairs', x: 74, y: 68, w: 26, h: 10, tip: 'Wide architectural staircase.' },
      {
        id: hasParkingOnGround ? 'parking' : 'balcony',
        name: hasParkingOnGround ? 'Double Car Parking' : 'Front Sit-Out / Balcony',
        shortName: hasParkingOnGround ? 'Car Parking' : 'Balcony',
        category: hasParkingOnGround ? 'parking' : 'balcony',
        x: 36,
        y: 78,
        w: 64,
        h: 22,
        tip: hasParkingOnGround
          ? 'Wide covered portico for car & bikes.'
          : 'Generous sit-out terrace for morning tea & plants.',
      },
    ];
  } else {
    // 4 BHK GRAND VILLA
    bhkLabel = '4 BHK';
    title = isGround
      ? 'Grand 4BHK Villa Ground Floor'
      : `Grand 4BHK Upper Floor (Floor ${selectedFloorIndex + 1})`;
    subtitle =
      'Large joint-family or luxury villa layout with 4 bedrooms & wide living hall';
    highlights = [
      '4 full bedrooms with 3 baths for joint families or guests',
      'Central grand living + dining hall connecting all rooms',
      style === 'vastu'
        ? 'Dedicated Pooja room + separate kitchen'
        : 'Open modular kitchen + dedicated study/office',
    ];

    rawRooms = [
      { id: 'master', name: 'Master Suite', shortName: 'Master', category: 'bedroom', x: 0, y: 0, w: 38, h: 34, tip: 'Luxury master suite with king bed & dressing area.' },
      { id: 'bath1', name: 'Master Bath', shortName: 'M. Bath', category: 'bath', x: 38, y: 0, w: 14, h: 34, tip: 'Private bath with dry/wet shower partition.' },
      { id: 'bed2', name: 'Bedroom 2', shortName: 'Bed 2', category: 'bedroom', x: 52, y: 0, w: 34, h: 34, tip: 'Corner bedroom with 2-side windows.' },
      { id: 'bath2', name: 'Bath 2', shortName: 'Bath 2', category: 'bath', x: 86, y: 0, w: 14, h: 34, tip: 'Attached bath for Bedroom 2.' },
      { id: 'bed3', name: 'Bedroom 3', shortName: 'Bed 3', category: 'bedroom', x: 0, y: 34, w: 32, h: 34, tip: 'Ideal parents or kids bedroom.' },
      { id: 'living', name: 'Grand Living & Dining', shortName: 'Living Hall', category: 'living', x: 32, y: 34, w: 38, h: 44, tip: 'Expansive family lounge with 8-seater dining zone.' },
      { id: 'kitchen', name: 'Modular Kitchen', shortName: 'Kitchen', category: 'kitchen', x: 70, y: 34, w: 30, h: 32, tip: 'Large U-shaped kitchen with breakfast counter.' },
      { id: 'bed4', name: 'Bedroom 4 / Guest', shortName: 'Bed 4', category: 'bedroom', x: 0, y: 68, w: 32, h: 32, tip: 'Private front guest suite or home office.' },
      { id: 'bath3', name: 'Common Bath', shortName: 'C. Bath', category: 'bath', x: 70, y: 66, w: 15, h: 12, tip: 'Guest washroom near living & dining.' },
      { id: 'stairs', name: 'Staircase', shortName: 'Stairs', category: 'stairs', x: 85, y: 66, w: 15, h: 12, tip: 'Wide villa staircase to upper terrace.' },
      {
        id: hasParkingOnGround ? 'parking' : 'balcony',
        name: hasParkingOnGround ? '2-Car Covered Parking' : 'Grand Front Balcony',
        shortName: hasParkingOnGround ? '2-Car Parking' : 'Front Balcony',
        category: hasParkingOnGround ? 'parking' : 'balcony',
        x: 32,
        y: 78,
        w: 68,
        h: 22,
        tip: hasParkingOnGround
          ? 'Spacious portico fitting 2 cars side-by-side.'
          : 'Wide verandah/balcony for outdoor lounge seating.',
      },
    ];
  }

  // Convert normalized coordinates to realistic feet dimensions & sq. ft.
  const rooms: FloorPlanRoom[] = rawRooms.map((r) => {
    const widthFt = Math.max(
      4,
      Number(((r.w / 100) * approxWidthFt).toFixed(1))
    );
    const lengthFt = Math.max(
      4,
      Number(((r.h / 100) * approxDepthFt).toFixed(1))
    );
    const areaSqFt = Math.round((r.w * r.h * totalFloorSqFt) / 10000);
    return {
      ...r,
      widthFt,
      lengthFt,
      areaSqFt,
    };
  });

  if (floors > 1 && isGround) {
    highlights.push(
      `Designed for a ${floors}-floor home with easy staircase access to upper levels`
    );
  }

  return {
    title,
    bhkLabel,
    resolvedBhk,
    subtitle,
    approxWidthFt,
    approxDepthFt,
    totalFloorSqFt,
    rooms,
    highlights,
    vastuSummary: getVastuSummary(facing),
  };
}
