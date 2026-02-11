
import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, X, PackagePlus } from 'lucide-react';
import { DB } from '../db';
import { Product } from '../types';

interface StockProps {
  onStockUpdate: () => void;
}

const Stock: React.FC<StockProps> = ({ onStockUpdate }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    buyPrice: '',
    sellPrice: '',
    quantity: '',
    expiryDate: '',
    lowStockAlert: '10'
  });

  useEffect(() => {
    setProducts(DB.getProducts());
  }, []);

  const handleOpenModal = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        buyPrice: product.buyPrice.toString(),
        sellPrice: product.sellPrice.toString(),
        quantity: product.quantity.toString(),
        expiryDate: product.expiryDate,
        lowStockAlert: product.lowStockAlert.toString()
      });
    } else {
      setEditingProduct(null);
      setFormData({
        name: '',
        buyPrice: '',
        sellPrice: '',
        quantity: '',
        expiryDate: '',
        lowStockAlert: '10'
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProduct) {
      const updated = products.map(p => 
        p.id === editingProduct.id ? {
          ...p,
          name: formData.name,
          buyPrice: Number(formData.buyPrice),
          sellPrice: Number(formData.sellPrice),
          quantity: Number(formData.quantity),
          expiryDate: formData.expiryDate,
          lowStockAlert: Number(formData.lowStockAlert)
        } : p
      );
      DB.saveProducts(updated);
      setProducts(updated);
    } else {
      DB.addProduct({
        name: formData.name,
        buyPrice: Number(formData.buyPrice),
        sellPrice: Number(formData.sellPrice),
        quantity: Number(formData.quantity),
        expiryDate: formData.expiryDate,
        lowStockAlert: Number(formData.lowStockAlert)
      });
      setProducts(DB.getProducts());
    }
    setIsModalOpen(false);
    onStockUpdate();
  };

  const handleDelete = (id: string) => {
    if (window.confirm('আপনি কি নিশ্চিত যে আপনি এই পন্যটি ডিলিট করতে চান?')) {
      const updated = products.filter(p => p.id !== id);
      DB.saveProducts(updated);
      setProducts(updated);
      onStockUpdate();
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="পন্যের নাম লিখে খুজুন..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border focus:ring-2 focus:ring-indigo-500 outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="w-full md:w-auto bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold flex items-center justify-center gap-2 hover:bg-indigo-700 transition-colors"
        >
          <PackagePlus size={20} /> নতুন পন্য যোগ করুন
        </button>
      </div>

      <div className="bg-white rounded-xl border shadow-sm overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-gray-600 border-b">
            <tr>
              <th className="px-6 py-4 font-bold text-sm">নাম</th>
              <th className="px-6 py-4 font-bold text-sm">কেনা দাম</th>
              <th className="px-6 py-4 font-bold text-sm">বিক্রয় দাম</th>
              <th className="px-6 py-4 font-bold text-sm">পরিমাণ</th>
              <th className="px-6 py-4 font-bold text-sm">মেয়াদ</th>
              <th className="px-6 py-4 font-bold text-sm text-center">অ্যাকশন</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredProducts.map(product => (
              <tr key={product.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 font-medium text-gray-800">{product.name}</td>
                <td className="px-6 py-4 text-gray-600">৳{product.buyPrice}</td>
                <td className="px-6 py-4 text-gray-600">৳{product.sellPrice}</td>
                <td className={`px-6 py-4 font-bold ${product.quantity <= product.lowStockAlert ? 'text-red-500' : 'text-gray-600'}`}>
                  {product.quantity} টি
                </td>
                <td className="px-6 py-4 text-gray-500 text-sm">{product.expiryDate || 'N/A'}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-center gap-2">
                    <button 
                      onClick={() => handleOpenModal(product)}
                      className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                    ><Edit2 size={18} /></button>
                    <button 
                      onClick={() => handleDelete(product.id)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    ><Trash2 size={18} /></button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredProducts.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-10 text-center text-gray-400">কোন পন্য পাওয়া যায়নি</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md">
            <div className="p-6 border-b flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-800">{editingProduct ? 'পন্য এডিট করুন' : 'নতুন পন্য যোগ করুন'}</h3>
              <button onClick={() => setIsModalOpen(false)}><X size={24} className="text-gray-400" /></button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">পন্যের নাম</label>
                <input 
                  required 
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">ক্রয় মূল্য (৳)</label>
                  <input 
                    required type="number"
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={formData.buyPrice}
                    onChange={(e) => setFormData({...formData, buyPrice: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">বিক্রয় মূল্য (৳)</label>
                  <input 
                    required type="number"
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={formData.sellPrice}
                    onChange={(e) => setFormData({...formData, sellPrice: e.target.value})}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">পরিমাণ</label>
                  <input 
                    required type="number"
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={formData.quantity}
                    onChange={(e) => setFormData({...formData, quantity: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">মেয়াদ উত্তীর্ণের তারিখ</label>
                  <input 
                    type="date"
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={formData.expiryDate}
                    onChange={(e) => setFormData({...formData, expiryDate: e.target.value})}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">কম স্টক অ্যালার্ট সীমা</label>
                <input 
                  type="number"
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={formData.lowStockAlert}
                  onChange={(e) => setFormData({...formData, lowStockAlert: e.target.value})}
                />
              </div>
              <button 
                type="submit" 
                className="w-full bg-indigo-600 text-white font-bold py-3 rounded-lg hover:bg-indigo-700 transition-colors shadow-lg"
              >
                সেভ করুন
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Stock;
