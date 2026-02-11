
import { Product, Sale, Customer, StoreSettings, SaleStatus } from './types';

const KEYS = {
  PRODUCTS: 'ad_products',
  SALES: 'ad_sales',
  CUSTOMERS: 'ad_customers',
  SETTINGS: 'ad_settings',
};

const DEFAULT_SETTINGS: StoreSettings = {
  storeName: 'আমার দোকান',
  adminPassword: '1234',
};

export const DB = {
  getProducts: (): Product[] => JSON.parse(localStorage.getItem(KEYS.PRODUCTS) || '[]'),
  saveProducts: (products: Product[]) => localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(products)),

  getSales: (): Sale[] => JSON.parse(localStorage.getItem(KEYS.SALES) || '[]'),
  saveSales: (sales: Sale[]) => localStorage.setItem(KEYS.SALES, JSON.stringify(sales)),

  getCustomers: (): Customer[] => JSON.parse(localStorage.getItem(KEYS.CUSTOMERS) || '[]'),
  saveCustomers: (customers: Customer[]) => localStorage.setItem(KEYS.CUSTOMERS, JSON.stringify(customers)),

  getSettings: (): StoreSettings => {
    const data = localStorage.getItem(KEYS.SETTINGS);
    return data ? JSON.parse(data) : DEFAULT_SETTINGS;
  },
  saveSettings: (settings: StoreSettings) => localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings)),

  addProduct: (newProduct: Omit<Product, 'id'>) => {
    const products = DB.getProducts();
    const existingIndex = products.findIndex(p => p.name.toLowerCase() === newProduct.name.toLowerCase());
    
    if (existingIndex > -1) {
      products[existingIndex].quantity += Number(newProduct.quantity);
      products[existingIndex].buyPrice = Number(newProduct.buyPrice);
      products[existingIndex].sellPrice = Number(newProduct.sellPrice);
      products[existingIndex].expiryDate = newProduct.expiryDate;
    } else {
      products.push({ ...newProduct, id: crypto.randomUUID() });
    }
    DB.saveProducts(products);
  },

  processSale: (sale: Sale) => {
    // Save Sale
    const sales = DB.getSales();
    sales.push(sale);
    DB.saveSales(sales);

    // Update Inventory
    const products = DB.getProducts();
    sale.items.forEach(item => {
      const p = products.find(prod => prod.id === item.productId);
      if (p) p.quantity -= item.quantity;
    });
    DB.saveProducts(products);

    // Update Customer/Due
    if (sale.customerPhone) {
      const customers = DB.getCustomers();
      let customer = customers.find(c => c.phone === sale.customerPhone);
      if (!customer) {
        customer = {
          id: crypto.randomUUID(),
          name: sale.customerName,
          phone: sale.customerPhone,
          address: sale.customerAddress,
          totalDue: 0,
          paymentHistory: []
        };
        customers.push(customer);
      }
      customer.totalDue += sale.dueAmount;
      DB.saveCustomers(customers);
    }
  }
};
