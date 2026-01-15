
import { PenType, SheepStatus, Gender, BreedingMethod } from './types';

export const INITIAL_FARM_INFO = {
  id: 'F-001',
  name: '兴旺养羊场',
  owner: '张场主',
  contact: '13888888888',
  address: 'XX省XX市XX县XX村',
  establishedDate: '2020-01-01',
  remarks: '主营波尔山羊、小尾寒羊'
};

export const INITIAL_PENS = [
  { id: 'P-001', name: '育肥1号仓', type: PenType.FATTENING, capacity: 50, remarks: '' },
  { id: 'P-002', name: '繁殖专用仓', type: PenType.BREEDING, capacity: 30, remarks: '' },
  { id: 'P-003', name: '隔离观察室', type: PenType.ISOLATION, capacity: 10, remarks: '' },
];

export const INITIAL_SHEEP = [
  { id: 'S-101', farmId: 'F-001', breed: '波尔山羊', gender: Gender.FEMALE, birthDate: '2022-05-15', status: SheepStatus.IN_STOCK, penId: 'P-002', source: '自繁' as const, remarks: '重点保护' },
  { id: 'S-102', farmId: 'F-001', breed: '波尔山羊', gender: Gender.MALE, birthDate: '2021-03-20', status: SheepStatus.IN_STOCK, penId: 'P-001', source: '外购' as const, remarks: '种羊' },
];
