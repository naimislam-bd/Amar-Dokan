
import React, { useState, useMemo, useEffect } from 'react';
// Consolidated lucide-react imports and added missing ShoppingCart icon
import { Search, Plus, Minus, Trash2, User, Phone, MapPin, Receipt, CheckCircle2, ShoppingCart, X, ChevronRight } from 'lucide-react';
import { DB } from '../db';
import { Product, SaleItem, SaleStatus, Sale, StoreSettings } from '../types';
import { generateReceiptPDF } from '../utils/pdfGenerator';

interface SalesProps {
  onSaleComplete: () => void;
  settings: StoreSettings;
}

const Sales: React.FC<SalesProps> = ({ onSaleComplete, settings }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [customerInfo, setCustomerInfo] = useState({ name: '', phone: '', address: '' });
  const [showCheckout, setShowCheckout] = useState(false);
  const [paymentType, setPaymentType] = useState<SaleStatus>(SaleStatus.CASH);
  const [paidAmount, setPaidAmount] = useState<number>(0);
  const [lastSale, setLastSale] = useState<Sale | null>(null);

  const products = useMemo(() => DB.getProducts(), []);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) && p.quantity > 0
  );

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.productId === product.id);
      if (existing) {
        if (existing.quantity >= product.quantity) return prev;
        return prev.map(item => 
          item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, {
        productId: product.id,
        name: product.name,
        quantity: 1,
        sellPrice: product.sellPrice,
        buyPrice: product.buyPrice
      }];
    });
  };

  const updateCartQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.productId === id) {
        const product = products.find(p => p.id === id);
        const newQty = item.quantity + delta;
        if (newQty > 0 && (!product || newQty <= product.quantity)) {
          return { ...item, quantity: newQty };
        }
      }
      return item;
    }));
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.productId !== id));
  };

  const cartTotal = cart.reduce((acc, item) => acc + (item.quantity * item.sellPrice), 0);
  const cartProfit = cart.reduce((acc, item) => acc + (item.quantity * (item.sellPrice - item.buyPrice)), 0);

  useEffect(() => {
    if (paymentType === SaleStatus.CASH) {
      setPaidAmount(cartTotal);
    } else {
      setPaidAmount(0);
    }
  }, [paymentType, cartTotal]);

  const handleCompleteSale = () => {
    const sale: Sale = {
      id: `INV-${Date.now().toString().slice(-6)}`,
      date: new Date().toISOString(),
      items: cart,
      totalAmount: cartTotal,
      totalProfit: cartProfit,
      paidAmount: Number(paidAmount),
      dueAmount: Math.max(0, cartTotal - Number(paidAmount)),
      customerName: customerInfo.name,
      customerPhone: customerInfo.phone,
      customerAddress: customerInfo.address,
      status: paymentType
    };

    DB.processSale(sale);
    setLastSale(sale);
    onSaleComplete();
    
    // Auto-generate PDF
    generateReceiptPDF(sale, settings);
  };

  const resetSale = () => {
    setCart([]);
    setCustomerInfo({ name: '', phone: '', address: '' });
    setShowCheckout(false);
    setLastSale(null);
    setSearchTerm('');
  };

  if (lastSale) {
    return (
      <div className="flex flex-col items-center justify-center h-full space-y-6">
        <div className="bg-green-100 p-6 rounded-full text-green-600">
          <CheckCircle2 size={80} />
        </div>
        <div className="text-center">
          <p className="text-indigo-600 font-bold text-xl mb-1">{settings.storeName}</p>
          <h2 className="text-3xl font-bold text-gray-800">বিক্রয় সফল হয়েছে!</h2>
          <p className="text-gray-500 mt-2">অর্ডার আইডি: #{lastSale.id}</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => generateReceiptPDF(lastSale, settings)}
            className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-700 transition-colors"
          >
            <Receipt size={20} /> ডাউনলোড মেমো
          </button>
          <button 
            onClick={resetSale}
            className="flex items-center gap-2 border border-gray-300 bg-white text-gray-700 px-6 py-3 rounded-lg font-bold hover:bg-gray-50 transition-colors"
          >
            নতুন বিক্রয়
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full overflow-hidden">
      {/* Product Selection Area */}
      <div className="flex-1 flex flex-col gap-4 overflow-hidden">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="পন্যের নাম বা বারকোড দিয়ে খুজুন..."
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 shadow-sm outline-none focus:ring-2 focus:ring-indigo-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex-1 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 content-start pb-4">
          {filteredProducts.map(product => (
            <div 
              key={product.id}
              onClick={() => addToCart(product)}
              className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:border-indigo-500 hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-gray-800 text-lg group-hover:text-indigo-600">{product.name}</h3>
                <span className="bg-indigo-50 text-indigo-700 text-xs px-2 py-1 rounded font-bold">৳{product.sellPrice}</span>
              </div>
              <div className="flex justify-between items-end">
                <p className="text-sm text-gray-500">স্টক: <span className={product.quantity <= product.lowStockAlert ? 'text-red-500 font-bold' : ''}>{product.quantity}</span></p>
                <div className="bg-indigo-600 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                  <Plus size={16} />
                </div>
              </div>
            </div>
          ))}
          {filteredProducts.length === 0 && (
            <div className="col-span-full py-10 text-center text-gray-400">
              কোন পন্য পাওয়া যায়নি
            </div>
          )}
        </div>
      </div>

      {/* Cart Sidebar */}
      <div className="w-full lg:w-96 bg-white rounded-2xl border shadow-lg flex flex-col overflow-hidden">
        <div className="p-4 border-b bg-gray-50 flex items-center justify-between">
          <h3 className="font-bold text-gray-800 flex items-center gap-2">
            <ShoppingCart size={20} className="text-indigo-600" /> শপিং কার্ট
          </h3>
          <span className="text-xs font-bold text-gray-500">{cart.length} আইটেম</span>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {cart.map(item => (
            <div key={item.productId} className="flex items-center gap-3 bg-gray-50 p-3 rounded-xl">
              <div className="flex-1">
                <p className="font-bold text-gray-800 text-sm leading-tight">{item.name}</p>
                <p className="text-xs text-gray-500">৳{item.sellPrice} × {item.quantity}</p>
              </div>
              <div className="flex items-center gap-2 bg-white rounded-lg border px-1">
                <button 
                  onClick={() => updateCartQuantity(item.productId, -1)}
                  className="p-1 text-gray-400 hover:text-red-500"
                ><Minus size={14} /></button>
                <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                <button 
                  onClick={() => updateCartQuantity(item.productId, 1)}
                  className="p-1 text-gray-400 hover:text-indigo-500"
                ><Plus size={14} /></button>
              </div>
              <button 
                onClick={() => removeFromCart(item.productId)}
                className="text-gray-300 hover:text-red-500 transition-colors"
              ><Trash2 size={16} /></button>
            </div>
          ))}
          {cart.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 gap-2 py-10">
              <ShoppingCart size={40} className="opacity-20" />
              <p className="text-sm">কার্ট খালি</p>
            </div>
          )}
        </div>

        {/* Pricing & Customer Info */}
        <div className="p-4 border-t space-y-4 bg-gray-50">
          <div className="space-y-2">
            <div className="flex justify-between text-gray-600">
              <span>সাবটোটাল</span>
              <span>৳{cartTotal}</span>
            </div>
            <div className="flex justify-between text-xl font-bold text-gray-900 border-t pt-2">
              <span>মোট</span>
              <span className="text-indigo-600">৳{cartTotal}</span>
            </div>
          </div>

          <button
            disabled={cart.length === 0}
            onClick={() => setShowCheckout(true)}
            className="w-full bg-indigo-600 text-white font-bold py-3 rounded-xl shadow-md hover:bg-indigo-700 disabled:bg-gray-300 disabled:shadow-none transition-all"
          >
            চেকআউট
          </button>
        </div>
      </div>

      {/* Checkout Modal */}
      {showCheckout && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b flex justify-between items-center sticky top-0 bg-white z-10">
              <h3 className="text-xl font-bold text-gray-800">বিক্রয় সম্পন্ন করুন</h3>
              <button onClick={() => setShowCheckout(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Customer Form */}
              <div className="space-y-4">
                <h4 className="font-bold text-indigo-600 border-b pb-2">ক্রেতার তথ্য</h4>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">ক্রেতার নাম</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input 
                      type="text" 
                      className="w-full pl-10 pr-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-500" 
                      value={customerInfo.name}
                      onChange={(e) => setCustomerInfo({ ...customerInfo, name: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">ফোন নম্বর</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input 
                      type="tel" 
                      className="w-full pl-10 pr-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-500" 
                      value={customerInfo.phone}
                      onChange={(e) => setCustomerInfo({ ...customerInfo, phone: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">ঠিকানা</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 text-gray-400" size={18} />
                    <textarea 
                      className="w-full pl-10 pr-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-500" 
                      rows={2}
                      value={customerInfo.address}
                      onChange={(e) => setCustomerInfo({ ...customerInfo, address: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {/* Payment Details */}
              <div className="space-y-4">
                <h4 className="font-bold text-indigo-600 border-b pb-2">পেমেন্ট মেথড</h4>
                <div className="grid grid-cols-2 gap-2">
                  <button 
                    onClick={() => setPaymentType(SaleStatus.CASH)}
                    className={`p-3 rounded-xl border text-sm font-bold flex items-center justify-center gap-2 transition-all ${paymentType === SaleStatus.CASH ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-600 hover:border-indigo-300'}`}
                  >
                    নগদ (Cash)
                  </button>
                  <button 
                    onClick={() => setPaymentType(SaleStatus.DUE)}
                    className={`p-3 rounded-xl border text-sm font-bold flex items-center justify-center gap-2 transition-all ${paymentType === SaleStatus.DUE ? 'bg-orange-500 border-orange-500 text-white' : 'bg-gray-50 border-gray-200 text-gray-600 hover:border-orange-300'}`}
                  >
                    বাকি (Due)
                  </button>
                </div>

                <div className="bg-gray-50 p-4 rounded-xl space-y-3">
                  <div className="flex justify-between text-sm font-medium text-gray-600">
                    <span>মোট বিল:</span>
                    <span>৳{cartTotal}</span>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">জমা টাকা</label>
                    <input 
                      type="number" 
                      className="w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 text-lg font-bold" 
                      value={paidAmount}
                      onChange={(e) => setPaidAmount(Number(e.target.value))}
                    />
                  </div>
                  <div className="flex justify-between font-bold text-red-600 text-lg border-t pt-2">
                    <span>বাকি:</span>
                    <span>৳{Math.max(0, cartTotal - paidAmount)}</span>
                  </div>
                </div>

                <button
                  onClick={handleCompleteSale}
                  className="w-full bg-indigo-600 text-white font-bold py-4 rounded-xl shadow-lg hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
                >
                  বিক্রয় কনফার্ম করুন <ChevronRight size={20} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sales;
