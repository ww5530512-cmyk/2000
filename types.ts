
export enum SheepStatus {
  IN_STOCK = '在栏',
  SOLD = '已售',
  DEAD = '死亡'
}

export enum Gender {
  MALE = '公',
  FEMALE = '母'
}

export enum BreedingMethod {
  NATURAL = '自然',
  ARTIFICIAL = '人工'
}

export enum PenType {
  FATTENING = '育肥',
  BREEDING = '繁殖',
  ISOLATION = '隔离'
}

export interface FarmInfo {
  id: string;
  name: string;
  owner: string;
  contact: string;
  address: string;
  establishedDate: string;
  remarks: string;
}

export interface Sheep {
  id: string; // Ear tag
  farmId: string;
  breed: string;
  gender: Gender;
  birthDate: string;
  status: SheepStatus;
  penId: string;
  source: '自繁' | '外购';
  remarks: string;
}

export interface BreedingRecord {
  id: string;
  motherId: string;
  fatherId?: string;
  matingDate: string;
  method: BreedingMethod;
  dueDate: string;
  actualDate?: string;
  lambCount?: number;
  survivalCount?: number;
  remarks: string;
}

export interface Pen {
  id: string;
  name: string;
  type: PenType;
  capacity: number;
  remarks: string;
}

export interface VaccineRecord {
  id: string;
  sheepId: string;
  item: string;
  date: string;
  nextDate: string;
  worker: string;
  remarks: string;
}

export interface FeedRecord {
  id: string;
  name: string;
  type: string;
  inDate: string;
  inQty: number;
  useDate?: string;
  useQty?: number;
  penId?: string;
  remarks: string;
}

export interface DiseaseRecord {
  id: string;
  sheepId: string;
  date: string;
  name: string;
  symptoms: string;
  plan: string;
  meds: string;
  recoveryDate?: string;
  result: '痊愈' | '死亡';
  remarks: string;
}

export interface SaleRecord {
  id: string;
  sheepId: string;
  date: string;
  customer: string;
  price: number;
  paymentMethod: string;
  remarks: string;
}

export type ViewType = 'dashboard' | 'farm' | 'sheep' | 'breeding' | 'pens' | 'vaccines' | 'feed' | 'diseases' | 'sales';
