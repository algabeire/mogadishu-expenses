export type ExpenseCategory = 'food' | 'lodging' | 'transport' | 'activities' | 'shopping' | 'other';

export interface LatLng {
  lat: number;
  lng: number;
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: ExpenseCategory;
  date: string;
  location: LatLng;
  placeName: string;
  notes?: string;
}

export interface MogadishuLandmark {
  id: string;
  name: string;
  description: string;
  location: LatLng;
  recommendedCategory: ExpenseCategory;
  typicalCostUSD: number;
}
