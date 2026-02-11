
import React, { useState } from 'react';
import { Save, Lock, Store, ShieldCheck } from 'lucide-react';
import { StoreSettings } from '../types';

interface SettingsProps {
  settings: StoreSettings;
  onUpdate: (s: StoreSettings) => void;
}

const Settings: React.FC<SettingsProps> = ({ settings, onUpdate }) => {
  const [formData, setFormData] = useState<StoreSettings>(settings);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.adminPassword !== confirmPassword && confirmPassword !== '') {
      alert('পাসওয়ার্ড মিলছে না!');
      return;
    }
    
    onUpdate(formData);
    setMessage('সেটিংস সফলভাবে আপডেট করা হয়েছে!');
    setTimeout(() => setMessage(''), 3000);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-white p-8 rounded-2xl border shadow-sm space-y-8">
        <div className="flex items-center gap-4">
          <div className="bg-indigo-100 p-3 rounded-full text-indigo-600">
            <Store size={24} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-800">দোকানের প্রোফাইল</h3>
            <p className="text-sm text-gray-500">আপনার দোকানের তথ্য আপডেট করুন</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">দোকানের নাম</label>
              <input 
                type="text" 
                className="w-full px-4 py-3 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium"
                value={formData.storeName}
                onChange={(e) => setFormData({...formData, storeName: e.target.value})}
                required
              />
            </div>

            <div className="pt-4 border-t flex items-center gap-4">
              <div className="bg-red-100 p-3 rounded-full text-red-600">
                <ShieldCheck size={24} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-800">সিকিউরিটি সেটিংস</h3>
                <p className="text-xs text-gray-500">অ্যাডমিন পাসওয়ার্ড পরিবর্তন করুন</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">নতুন পাসওয়ার্ড</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input 
                    type="password" 
                    className="w-full pl-10 pr-4 py-3 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                    value={formData.adminPassword}
                    onChange={(e) => setFormData({...formData, adminPassword: e.target.value})}
                    placeholder="••••"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">পাসওয়ার্ড নিশ্চিত করুন</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input 
                    type="password" 
                    className="w-full pl-10 pr-4 py-3 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••"
                  />
                </div>
              </div>
            </div>
          </div>

          {message && <p className="text-green-600 font-bold text-center bg-green-50 py-2 rounded-lg">{message}</p>}

          <button 
            type="submit"
            className="w-full bg-indigo-600 text-white font-bold py-4 rounded-xl shadow-lg hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
          >
            <Save size={20} /> সেটিংস সেভ করুন
          </button>
        </form>
      </div>

      <div className="bg-gray-50 p-6 rounded-2xl border border-dashed border-gray-300">
        <h4 className="font-bold text-gray-600 mb-2">অ্যাপ্লিকেশন সম্পর্কে</h4>
        <p className="text-sm text-gray-500 leading-relaxed">
          ভার্সন: ১.০.০ (বেটা)<br />
          এটি একটি লোকাল স্টোরেজ ভিত্তিক ইনভেন্টরি সিস্টেম। আপনার ব্রাউজারের হিস্ট্রি বা ক্যাশে ডিলিট করলে ডাটা হারিয়ে যেতে পারে। ডাটা ব্যাকআপ রাখতে নিয়মিত রিপোর্ট সেকশন থেকে এক্সপোর্ট করুন।
        </p>
      </div>
    </div>
  );
};

export default Settings;
