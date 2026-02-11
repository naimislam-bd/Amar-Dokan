
import React, { useMemo, useState } from 'react';
import { Calendar, Search, Download, TrendingUp, DollarSign } from 'lucide-react';
import { DB } from '../db';
import { Sale } from '../types';

const Reports: React.FC = () => {
  const [dateFilter, setDateFilter] = useState({
    from: new Date().toISOString().split('T')[0],
    to: new Date().toISOString().split('T')[0]
  });

  const sales = useMemo(() => DB.getSales(), []);

  const filteredSales = useMemo(() => {
    return sales.filter(sale => {
      const saleDate = sale.date.split('T')[0];
      return saleDate >= dateFilter.from && saleDate <= dateFilter.to;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [sales, dateFilter]);

  const stats = useMemo(() => {
    const total = filteredSales.reduce((acc, s) => acc + s.totalAmount, 0);
    const profit = filteredSales.reduce((acc, s) => acc + s.totalProfit, 0);
    const count = filteredSales.length;
    return { total, profit, count };
  }, [filteredSales]);

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col md:flex-row items-center gap-4 bg-white p-4 rounded-xl border shadow-sm">
        <div className="flex items-center gap-3 w-full md:w-auto">
          <Calendar size={20} className="text-gray-400" />
          <div className="flex items-center gap-2">
            <input 
              type="date" 
              className="px-2 py-1 border rounded outline-none text-sm" 
              value={dateFilter.from}
              onChange={(e) => setDateFilter({...dateFilter, from: e.target.value})}
            />
            <span className="text-gray-400">থেকে</span>
            <input 
              type="date" 
              className="px-2 py-1 border rounded outline-none text-sm" 
              value={dateFilter.to}
              onChange={(e) => setDateFilter({...dateFilter, to: e.target.value})}
            />
          </div>
        </div>
        <button className="md:ml-auto flex items-center gap-2 bg-indigo-50 text-indigo-600 px-4 py-2 rounded-lg font-bold text-sm hover:bg-indigo-100 transition-colors">
          <Download size={18} /> এক্সপোর্ট (CSV)
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-indigo-100 flex flex-col gap-1">
          <span className="text-gray-500 text-xs font-medium">মোট বিলিং</span>
          <span className="text-2xl font-bold text-gray-800">৳{stats.total.toLocaleString()}</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-green-100 flex flex-col gap-1">
          <span className="text-gray-500 text-xs font-medium">মোট লাভ</span>
          <span className="text-2xl font-bold text-green-600">৳{stats.profit.toLocaleString()}</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-indigo-100 flex flex-col gap-1">
          <span className="text-gray-500 text-xs font-medium">মোট বিক্রয় সংখ্যা</span>
          <span className="text-2xl font-bold text-indigo-600">{stats.count} টি</span>
        </div>
      </div>

      {/* Sales List Table */}
      <div className="bg-white rounded-xl border shadow-sm overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-gray-600 border-b">
            <tr>
              <th className="px-6 py-4 font-bold text-sm">ইনভয়েস</th>
              <th className="px-6 py-4 font-bold text-sm">তারিখ ও সময়</th>
              <th className="px-6 py-4 font-bold text-sm">ক্রেতার নাম</th>
              <th className="px-6 py-4 font-bold text-sm">পরিমাণ</th>
              <th className="px-6 py-4 font-bold text-sm">লাভ</th>
              <th className="px-6 py-4 font-bold text-sm">অবস্থা</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredSales.map(sale => (
              <tr key={sale.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 font-bold text-indigo-600">#{sale.id}</td>
                <td className="px-6 py-4 text-gray-500 text-sm">{new Date(sale.date).toLocaleString()}</td>
                <td className="px-6 py-4 text-gray-800 font-medium">{sale.customerName || 'Walking Customer'}</td>
                <td className="px-6 py-4 font-bold text-gray-800">৳{sale.totalAmount}</td>
                <td className="px-6 py-4 text-green-600 font-bold">৳{sale.totalProfit}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${sale.status === 'CASH' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                    {sale.status === 'CASH' ? 'নগদ' : 'বাকি'}
                  </span>
                </td>
              </tr>
            ))}
            {filteredSales.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-10 text-center text-gray-400">এই সময়ের মধ্যে কোন বিক্রয় পাওয়া যায়নি</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Reports;
