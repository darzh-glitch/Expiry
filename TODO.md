# TODO: Rename Medicine to Product in Expiry Tracker App

- [ ] Update src/types/index.ts: Change Medicine interface to Product
- [ ] Update src/utils/storage.ts: Rename MEDICINES_KEY to PRODUCTS_KEY, getMedicineById to getProductById, addMedicine to addProduct, updateMedicine to updateProduct, deleteMedicine to deleteProduct, and all variables from medicine to product
- [ ] Update src/utils/qrCode.ts: Change MEDI_TRACK_ to PROD_TRACK_, medicineId to productId in functions
- [ ] Update src/utils/notifications.ts: Change getMedicines to getProducts, medicine to product in loops and messages, update notification titles and bodies to use "Product" instead of "Medicine"
- [ ] Update src/pages/TrackerDashboard.tsx: Change medicines to products, medicine to product in state and JSX, update strings like "No medicines tracked" to "No products tracked"
- [ ] Update src/pages/Scanner.tsx: Change medicineName to productName, medicine to product in variables and strings
- [ ] Update src/pages/CreatorDashboard.tsx: Change medicines to products, medicineName to productName, medicine to product in state, functions, and JSX, update strings
- [ ] Update all import statements from Medicine to Product in affected files
