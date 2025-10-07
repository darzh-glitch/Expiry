import { Product } from '../types';

const PRODUCTS_KEY = 'products';

export const getProducts = (userId: string): Product[] => {
  const allProducts: Product[] = JSON.parse(localStorage.getItem(PRODUCTS_KEY) || '[]');
  return allProducts.filter(p => p.userId === userId);
};

export const getAllProducts = (): Product[] => {
  return JSON.parse(localStorage.getItem(PRODUCTS_KEY) || '[]');
};

export const getProductById = (productId: string): Product | null => {
  const allProducts = getAllProducts();
  return allProducts.find(p => p.id === productId) || null;
};

export const addProduct = (product: Product): void => {
  const allProducts = getAllProducts();
  allProducts.push(product);
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(allProducts));
};

export const updateProduct = (productId: string, updates: Partial<Product>): void => {
  const allProducts = getAllProducts();
  const index = allProducts.findIndex(p => p.id === productId);
  if (index !== -1) {
    allProducts[index] = { ...allProducts[index], ...updates };
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(allProducts));
  }
};

export const deleteProduct = (productId: string): void => {
  const allProducts = getAllProducts();
  const filtered = allProducts.filter(p => p.id !== productId);
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(filtered));
};
