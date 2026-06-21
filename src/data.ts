import { MogadishuLandmark, Expense } from './types';

export const MOGADISHU_LANDMARKS: MogadishuLandmark[] = [
  {
    id: 'lido_beach',
    name: 'Lido Beach',
    description: 'Vibrant city beach known for lively cafes, seafood diners, and boat rides.',
    location: { lat: 2.0394, lng: 45.3619 },
    recommendedCategory: 'food',
    typicalCostUSD: 25
  },
  {
    id: 'jazeera_beach',
    name: 'Jazeera Beach',
    description: 'Quiet, scenic coastal beach with beautiful blue lagoons and small islands just offshore.',
    location: { lat: 1.9547, lng: 45.1953 },
    recommendedCategory: 'activities',
    typicalCostUSD: 15
  },
  {
    id: 'bakaara_market',
    name: 'Bakaara Market',
    description: 'Somalia\'s largest open-air trading post, vibrant and rich with spices, textiles, and local crafts.',
    location: { lat: 2.0441, lng: 45.3217 },
    recommendedCategory: 'shopping',
    typicalCostUSD: 40
  },
  {
    id: 'mogadishu_cathedral',
    name: 'Mogadishu Cathedral (Ruins)',
    description: 'The historic ruins of the Roman Catholic cathedral built during the Italian colonial period.',
    location: { lat: 2.0375, lng: 45.3392 },
    recommendedCategory: 'activities',
    typicalCostUSD: 0
  },
  {
    id: 'peace_park',
    name: 'Peace Park (Beerta Nabadda)',
    description: 'A beautiful public playground and green space for relaxing, meeting locals, and photography.',
    location: { lat: 2.0410, lng: 45.3330 },
    recommendedCategory: 'activities',
    typicalCostUSD: 5
  },
  {
    id: 'lighthouse',
    name: 'Old Lighthouse & Shanghai Old City',
    description: 'The historic, colonial-era lighthouse standing along the scenic shore of the old harbor.',
    location: { lat: 2.0325, lng: 45.3425 },
    recommendedCategory: 'activities',
    typicalCostUSD: 10
  }
];

export const INITIAL_EXPENSES: Expense[] = [
  {
    id: 'exp_1',
    title: 'Ocean View Hotel Check-in',
    amount: 180,
    category: 'lodging',
    date: '2026-05-24',
    location: { lat: 2.0415, lng: 45.3644 },
    placeName: 'Ocean View Residence, Lido Beach',
    notes: 'Booked room with a view of the Indian Ocean. Smooth check-in custom hospitality.'
  },
  {
    id: 'exp_2',
    title: 'Seafood Dinner at Lido Beach Club',
    amount: 32,
    category: 'food',
    date: '2026-05-24',
    location: { lat: 2.0394, lng: 45.3619 },
    placeName: 'Lido Beach Cafes',
    notes: 'Amazing grilled lobster and local Somalian fish. Highly recommend.'
  },
  {
    id: 'exp_3',
    title: 'Somali Traditional Outfits & Accessories',
    amount: 65,
    category: 'shopping',
    date: '2026-05-25',
    location: { lat: 2.0441, lng: 45.3217 },
    placeName: 'Bakaara Market',
    notes: 'Bought a Dirac and some local spices. Vibrant, busy atmosphere!'
  },
  {
    id: 'exp_4',
    title: 'Scenic Boat ride to Jazeera Island',
    amount: 20,
    category: 'activities',
    date: '2026-05-26',
    location: { lat: 1.9547, lng: 45.1953 },
    placeName: 'Jazeera Beach',
    notes: 'Private fisherman boat took us to the salt pans island. Worth the trip!'
  },
  {
    id: 'exp_5',
    title: 'TukTuk (Bajaj) Transport across Central City',
    amount: 12,
    category: 'transport',
    date: '2026-05-26',
    location: { lat: 2.0378, lng: 45.3336 },
    placeName: 'National Theater in Mogadishu',
    notes: 'Traveled via local colorful Bajaj. Quickest way through traffic.'
  },
  {
    id: 'exp_6',
    title: 'Mogadishu Historic City Tour',
    amount: 50,
    category: 'activities',
    date: '2026-05-27',
    location: { lat: 2.0325, lng: 45.3425 },
    placeName: 'Old Lighthouse & Ruins',
    notes: 'Guided tour around Italian-era architecture and historical ruins.'
  }
];
