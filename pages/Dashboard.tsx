
import React, { useMemo, useState } from 'react';
import { 
  TrendingUp, 
  DollarSign, 
  AlertCircle, 
  Users, 
  ChevronRight,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell 
} from 'recharts';
import { DB } from '../db';
import { Product, Sale } from '../types';

interface DashboardProps {
  lowStockAlerts: Product[];
}

const Dashboard: React.FC<DashboardProps> = ({ lowStockAlerts }) => {
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);

  const sales = useMemo(() => DB.getSales(), []);
  const customers = useMemo(() => DB.getCustomers(), []);

  const stats = useMemo(() => {
    const today = selectedDate;
    const todaySales = sales.filter(s => s.date.startsWith(today));
    
    const totalSales = todaySales.reduce((acc, s) => acc + s.totalAmount, 0);
    const totalProfit = todaySales.reduce((acc, s) => acc + s.totalProfit, 0);
    const totalDue = customers.reduce((acc, c) => acc + c.totalDue, 0);

    return { totalSales, totalProfit, totalDue };
  }, [sales, customers, selectedDate]);

  // Chart Data Preparation (Last 7 Days)
  const chartData = useMemo(() => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const daySales = sales.filter(s => s.date.startsWith(dateStr));
      data.push({
        name: dateStr.split('-').slice(1).join('/'),
        sales: daySales.reduce((acc, s) => acc + s.totalAmount, 0),
        profit: daySales.reduce((acc, s) => acc + s.totalProfit, 0),
      });
    }
    return data;
  }, [sales]);

  return (
    <div className="space-y-6">
      {/* Date Filter & Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-gray-500 font-medium">ড্যাশবোর্ড ওভারভিউ</h3>
          <p className="text-gray-400 text-sm">দোকানের বর্তমান অবস্থা দেখুন</p>
        </div>
        <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border shadow-sm">
          <input 
            type="date" 
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="outline-none text-sm text-gray-700"
          />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          label="আজকের মোট বিক্রি" 
          value={`৳${stats.totalSales.toLocaleString()}`} 
          icon={<DollarSign className="text-green-600" />} 
          bg="bg-green-50"
          trend="+8%"
          isPositive={true}
        />
        <StatCard 
          label="আজকের লাভ" 
          value={`৳${stats.totalProfit.toLocaleString()}`} 
          icon={<TrendingUp className="text-blue-600" />} 
          bg="bg-blue-50"
          trend="+5%"
          isPositive={true}
        />
        <StatCard 
          label="মোট বাকি টাকা" 
          value={`৳${stats.totalDue.toLocaleString()}`} 
          icon={<Users className="text-amber-600" />} 
          bg="bg-amber-50"
          trend="-2%"
          isPositive={false}
        />
        <StatCard 
          label="স্টক শেষ হচ্ছে" 
          value={lowStockAlerts.length.toString()} 
          icon={<AlertCircle className="text-red-600" />} 
          bg="bg-red-50"
          trend="অ্যালার্ট"
          isPositive={false}
        />
      </div>

      {/* Charts & Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border shadow-sm">
          <h4 className="font-bold text-gray-800 mb-6">সাপ্তাহিক বিক্রয় রিপোর্ট</h4>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: number) => [`৳${value}`, '']}
                />
                <Bar dataKey="sales" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                <Bar dataKey="profit" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Low Stock Summary */}
        <div className="bg-white p-6 rounded-xl border shadow-sm overflow-hidden flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-bold text-gray-800">স্টক অ্যালার্ট</h4>
            <span className="bg-red-100 text-red-700 text-xs px-2 py-1 rounded-full font-bold">
              {lowStockAlerts.length} টি
            </span>
          </div>
          <div className="space-y-4 flex-1 overflow-y-auto max-h-64 pr-2">
            {lowStockAlerts.length > 0 ? (
              lowStockAlerts.map(product => (
                <div key={product.id} className="flex items-center justify-between border-b pb-3 last:border-0">
                  <div>
                    <p className="font-medium text-gray-800">{product.name}</p>
                    <p className="text-xs text-gray-500">বাকি আছে: {product.quantity} টি</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-red-500 font-bold">Low</p>
                    <p className="text-[10px] text-gray-400">Limit: {product.lowStockAlert}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-400 py-10">
                <Package className="mb-2 opacity-20" size={48} />
                <p>সব পন্য পর্যাপ্ত পরিমাণে আছে</p>
              </div>
            )}
          </div>
          {lowStockAlerts.length > 0 && (
            <button className="w-full mt-4 text-sm text-indigo-600 font-semibold py-2 hover:bg-indigo-50 rounded-lg transition-colors flex items-center justify-center gap-1">
              বিস্তারিত দেখুন <ChevronRight size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ label, value, icon, bg, trend, isPositive }: any) => (
  <div className="bg-white p-6 rounded-xl border shadow-sm flex flex-col gap-4">
    <div className="flex items-center justify-between">
      <div className={`${bg} p-3 rounded-lg`}>{icon}</div>
      <div className={`flex items-center gap-1 text-xs font-bold ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
        {isPositive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
        {trend}
      </div>
    </div>
    <div>
      <h5 className="text-gray-500 text-sm font-medium">{label}</h5>
      <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
    </div>
  </div>
);

import { Package } from 'lucide-react';

export default Dashboard;
