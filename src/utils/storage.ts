import { Medicine } from '../types';

const MEDICINES_KEY = 'medicines';

export const getMedicines = (userId: string): Medicine[] => {
  const allMedicines: Medicine[] = JSON.parse(localStorage.getItem(MEDICINES_KEY) || '[]');
  return allMedicines.filter(m => m.userId === userId);
};

export const getAllMedicines = (): Medicine[] => {
  return JSON.parse(localStorage.getItem(MEDICINES_KEY) || '[]');
};

export const getMedicineById = (medicineId: string): Medicine | null => {
  const allMedicines = getAllMedicines();
  return allMedicines.find(m => m.id === medicineId) || null;
};

export const addMedicine = (medicine: Medicine): void => {
  const allMedicines = getAllMedicines();
  allMedicines.push(medicine);
  localStorage.setItem(MEDICINES_KEY, JSON.stringify(allMedicines));
};

export const updateMedicine = (medicineId: string, updates: Partial<Medicine>): void => {
  const allMedicines = getAllMedicines();
  const index = allMedicines.findIndex(m => m.id === medicineId);
  if (index !== -1) {
    allMedicines[index] = { ...allMedicines[index], ...updates };
    localStorage.setItem(MEDICINES_KEY, JSON.stringify(allMedicines));
  }
};

export const deleteMedicine = (medicineId: string): void => {
  const allMedicines = getAllMedicines();
  const filtered = allMedicines.filter(m => m.id !== medicineId);
  localStorage.setItem(MEDICINES_KEY, JSON.stringify(filtered));
};
