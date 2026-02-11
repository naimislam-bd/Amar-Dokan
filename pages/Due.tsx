
import React, { useState, useMemo } from 'react';
import { Search, ChevronRight, Phone, MapPin, Receipt, Wallet, X } from 'lucide-react';
import { DB } from '../db';
import { Customer } from '../types';

const Due: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<string>('');
  
  const customers = useMemo(() => DB.getCustomers().filter(c => c.totalDue > 0), []);
  
  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.phone.includes(searchTerm)
  );

  const handlePayment = () => {
    if (!selectedCustomer || !paymentAmount) return;
    
    const amount = Number(paymentAmount);
    if (amount <= 0 || amount > selectedCustomer.totalDue) {
      alert('সঠিক পরিমাণ টাকা প্রদান করুন');
      return;
    }

    const allCustomers = DB.getCustomers();
    const customerIndex = allCustomers.findIndex(c => c.id === selectedCustomer.id);
    
    if (customerIndex > -1) {
      allCustomers[customerIndex].totalDue -= amount;
      allCustomers[customerIndex].paymentHistory.push({
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
        amount: amount
      });
      DB.saveCustomers(allCustomers);
      setSelectedCustomer(allCustomers[customerIndex]);
      setPaymentAmount('');
      alert('পেমেন্ট সফল হয়েছে!');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="নাম বা ফোন নম্বর দিয়ে খুজুন..."
            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="bg-orange-50 px-4 py-2 rounded-lg border border-orange-100 flex items-center gap-2">
          <Wallet className="text-orange-500" size={20} />
          <span className="text-orange-700 font-bold">মোট বাকি: ৳{customers.reduce((acc, c) => acc + c.totalDue, 0)}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCustomers.map(customer => (
          <div 
            key={customer.id}
            onClick={() => setSelectedCustomer(customer)}
            className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:border-indigo-500 cursor-pointer transition-all group"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="font-bold text-gray-800 text-lg group-hover:text-indigo-600">{customer.name}</h3>
                <div className="flex items-center gap-2 text-gray-500 text-sm mt-1">
                  <Phone size={14} /> {customer.phone}
                </div>
              </div>
              <div className="bg-red-50 text-red-600 font-bold px-3 py-1 rounded-full text-sm">
                ৳{customer.totalDue}
              </div>
            </div>
            <div className="flex items-center gap-2 text-gray-400 text-xs truncate mb-4">
              <MapPin size={12} /> {customer.address || 'N/A'}
            </div>
            <button className="w-full flex items-center justify-center gap-2 text-indigo-600 font-bold text-sm py-2 bg-indigo-50 rounded-lg group-hover:bg-indigo-600 group-hover:text-white transition-all">
              বিস্তারিত ও পেমেন্ট <ChevronRight size={16} />
            </button>
          </div>
        ))}
        {filteredCustomers.length === 0 && (
          <div className="col-span-full py-20 text-center text-gray-400">
            বাকি রয়েছে এমন কোন ক্রেতা নেই
          </div>
        )}
      </div>

      {/* Detail & Payment Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg flex flex-col max-h-[90vh]">
            <div className="p-6 border-b flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-800">ক্রেতার তথ্য ও বাকি সংগ্রহ</h3>
              <button onClick={() => setSelectedCustomer(null)}><X size={24} className="text-gray-400" /></button>
            </div>
            
            <div className="p-6 overflow-y-auto space-y-6">
              {/* Customer Info Box */}
              <div className="bg-gray-50 p-4 rounded-xl space-y-2">
                <p className="font-bold text-gray-700">নাম: {selectedCustomer.name}</p>
                <p className="text-sm text-gray-600">ফোন: {selectedCustomer.phone}</p>
                <p className="text-sm text-gray-600">ঠিকানা: {selectedCustomer.address}</p>
              </div>

              {/* Payment Input */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="font-bold text-indigo-600">বাকি টাকা সংগ্রহ করুন</h4>
                  <span className="text-red-600 font-bold text-lg">মোট বাকি: ৳{selectedCustomer.totalDue}</span>
                </div>
                <div className="flex gap-2">
                  <input 
                    type="number" 
                    placeholder="জমা টাকার পরিমাণ"
                    className="flex-1 px-4 py-3 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold text-lg"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                  />
                  <button 
                    onClick={handlePayment}
                    className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-700 shadow-md transition-all"
                  >
                    জমা নিন
                  </button>
                </div>
              </div>

              {/* Payment History */}
              <div className="space-y-4">
                <h4 className="font-bold text-gray-800 border-b pb-2 flex items-center gap-2">
                  <Receipt size={18} /> পেমেন্ট ইতিহাস
                </h4>
                <div className="space-y-2">
                  {selectedCustomer.paymentHistory.map(history => (
                    <div key={history.id} className="flex justify-between items-center text-sm p-3 bg-gray-50 rounded-lg">
                      <span className="text-gray-500">{new Date(history.date).toLocaleDateString()}</span>
                      <span className="font-bold text-green-600">+ ৳{history.amount}</span>
                    </div>
                  ))}
                  {selectedCustomer.paymentHistory.length === 0 && (
                    <p className="text-center text-gray-400 py-4 text-sm">কোন পেমেন্ট ইতিহাস নেই</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Due;
