
import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  CreditCard, 
  BarChart3, 
  Settings as SettingsIcon,
  LogOut,
  Menu,
  X,
  Bell
} from 'lucide-react';

import { DB } from './db';
import { Product, Sale, Customer, StoreSettings } from './types';

// Pages
import Dashboard from './pages/Dashboard';
import Sales from './pages/Sales';
import Stock from './pages/Stock';
import Due from './pages/Due';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import Login from './pages/Login';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
  const [settings, setSettings] = useState<StoreSettings>(DB.getSettings());
  const [lowStockAlerts, setLowStockAlerts] = useState<Product[]>([]);

  useEffect(() => {
    const auth = localStorage.getItem('ad_auth');
    if (auth === 'true') setIsAuthenticated(true);
    checkLowStock();
  }, []);

  const checkLowStock = () => {
    const products = DB.getProducts();
    const alerts = products.filter(p => p.quantity <= p.lowStockAlert);
    setLowStockAlerts(alerts);
  };

  const handleLogin = (pass: string) => {
    if (pass === settings.adminPassword) {
      setIsAuthenticated(true);
      localStorage.setItem('ad_auth', 'true');
      return true;
    }
    return false;
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('ad_auth');
  };

  const updateSettings = (newSettings: StoreSettings) => {
    DB.saveSettings(newSettings);
    setSettings(newSettings);
  };

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  const navItems = [
    { id: 'dashboard', label: 'ড্যাশবোর্ড', icon: LayoutDashboard },
    { id: 'sales', label: 'বিক্রয়', icon: ShoppingCart },
    { id: 'stock', label: 'স্টক', icon: Package },
    { id: 'due', label: 'বাকি', icon: CreditCard },
    { id: 'reports', label: 'রিপোর্ট', icon: BarChart3 },
    { id: 'settings', label: 'সেটিংস', icon: SettingsIcon },
  ];

  return (
    <div className="flex flex-col h-screen bg-gray-50 font-['Hind_Siliguri']">
      {/* Top Navigation Bar */}
      <nav className="bg-indigo-900 text-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            {/* Logo and Store Name */}
            <div className="flex items-center gap-2">
              <div className="bg-white/10 p-2 rounded-lg">
                <Package className="text-white" size={24} />
              </div>
              <h1 className="text-xl font-bold truncate max-w-[150px] sm:max-w-none">
                {settings.storeName}
              </h1>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center space-x-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all text-sm font-medium ${
                    activeTab === item.id 
                    ? 'bg-white/20 text-white shadow-inner' 
                    : 'text-indigo-100 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <item.icon size={18} />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>

            {/* Right side actions */}
            <div className="flex items-center gap-2 sm:gap-4">
              <div className="relative">
                <button className="p-2 text-indigo-100 hover:bg-white/10 rounded-full relative transition-colors">
                  <Bell size={20} />
                  {lowStockAlerts.length > 0 && (
                    <span className="absolute top-1 right-1 bg-red-500 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full border-2 border-indigo-900">
                      {lowStockAlerts.length}
                    </span>
                  )}
                </button>
              </div>
              
              <button 
                onClick={handleLogout}
                className="hidden sm:flex items-center gap-2 px-3 py-2 text-indigo-100 hover:bg-red-500/20 hover:text-red-200 rounded-lg transition-colors"
                title="লগআউট"
              >
                <LogOut size={18} />
                <span className="text-sm font-medium">লগআউট</span>
              </button>

              {/* Mobile Menu Toggle */}
              <button 
                className="lg:hidden p-2 text-indigo-100 hover:bg-white/10 rounded-lg"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
              >
                {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Menu Dropdown */}
        {isMenuOpen && (
          <div className="lg:hidden bg-indigo-950 border-t border-white/10 py-2 shadow-2xl animate-in slide-in-from-top duration-200">
            <div className="px-2 space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    activeTab === item.id ? 'bg-indigo-700 text-white' : 'text-indigo-200 hover:bg-indigo-800'
                  }`}
                >
                  <item.icon size={20} />
                  <span className="font-medium">{item.label}</span>
                </button>
              ))}
              <div className="pt-2 mt-2 border-t border-white/5">
                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 text-red-300 hover:bg-red-900/30 rounded-lg transition-colors"
                >
                  <LogOut size={20} />
                  <span className="font-medium">লগআউট</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Tab Header (Sub-label for context) */}
        <div className="bg-white border-b px-4 md:px-8 py-4 flex items-center justify-between">
           <div>
             <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                {React.createElement(navItems.find(i => i.id === activeTab)?.icon || LayoutDashboard, { size: 20, className: "text-indigo-600" })}
                {navItems.find(i => i.id === activeTab)?.label}
             </h2>
             <p className="text-xs text-gray-500 hidden sm:block">ব্যবস্থাপনা ড্যাশবোর্ড</p>
           </div>
           
           {/* Quick Action Button based on tab */}
           {activeTab === 'stock' && (
              <div className="text-xs text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-full font-bold">
                মজুদ আপডেট
              </div>
           )}
        </div>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-7xl mx-auto">
            {activeTab === 'dashboard' && <Dashboard lowStockAlerts={lowStockAlerts} />}
            {activeTab === 'sales' && <Sales onSaleComplete={checkLowStock} settings={settings} />}
            {activeTab === 'stock' && <Stock onStockUpdate={checkLowStock} />}
            {activeTab === 'due' && <Due />}
            {activeTab === 'reports' && <Reports />}
            {activeTab === 'settings' && <Settings settings={settings} onUpdate={updateSettings} />}
          </div>
        </div>
      </main>

      {/* Footer Branding (Subtle) */}
      <footer className="bg-white border-t py-2 px-4 text-center text-[10px] text-gray-400">
        &copy; {new Date().getFullYear()} {settings.storeName} - ইনভেন্টরি ম্যানেজমেন্ট সিস্টেম
      </footer>
    </div>
  );
};

export default App;
