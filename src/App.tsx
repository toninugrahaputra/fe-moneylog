import { useState, useEffect, useMemo } from 'react'
import { Eye, EyeOff, ChevronLeft, ChevronRight, PenSquare, Book, Wallet, PieChart, Settings, Mail, Lock, User, LogOut, Info, Shield } from 'lucide-react'
import './index.css'

const API_URL = 'http://127.0.0.1:8000/api'; 

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => localStorage.getItem('isAuthenticated') === 'true');
  const [userPin, setUserPin] = useState(() => localStorage.getItem('userPin') || 'mlog12');
  const [userName, setUserName] = useState(() => localStorage.getItem('userName') || 'User Wallet');
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState(false);
  const [showPin, setShowPin] = useState(false);
  
  // Modals state for settings
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isEditPinOpen, setIsEditPinOpen] = useState(false);
  const [editNameValue, setEditNameValue] = useState('');
  const [editPinValue, setEditPinValue] = useState('');

  const [transactions, setTransactions] = useState<any[]>([])
  const [accounts, setAccounts] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  
  // Navigation & UI States
  const [activeTab, setActiveTab] = useState('buku')
  const [showBalance, setShowBalance] = useState(true)
  
  // Period Selection
  const [currentDate, setCurrentDate] = useState(new Date())
  
  // Add Modal State
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [formData, setFormData] = useState({
    amount: '',
    description: '',
    type: 'expense',
    category_id: '',
    account_id: '',
    date: new Date().toISOString().split('T')[0]
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const fetchData = async () => {
    try {
      const [txRes, accRes, catRes] = await Promise.all([
        fetch(`${API_URL}/transactions`),
        fetch(`${API_URL}/accounts`),
        fetch(`${API_URL}/categories`)
      ]);
      const txData = await txRes.json();
      const accData = await accRes.json();
      const catData = await catRes.json();
      
      setTransactions(Array.isArray(txData) ? txData : []);
      setAccounts(Array.isArray(accData) ? accData : []);
      setCategories(Array.isArray(catData) ? catData : []);
      
      // Select defaults if empty
      if (Array.isArray(catData) && catData.length > 0 && formData.category_id === '') {
        setFormData(prev => ({...prev, category_id: catData[0].id.toString()}))
      }
      if (Array.isArray(accData) && accData.length > 0 && formData.account_id === '') {
        setFormData(prev => ({...prev, account_id: accData[0].id.toString()}))
      }
    } catch (e) {
      console.error("Failed to fetch data", e);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter and compute values based on current month/year
  const { filteredTransactions, totalIncome, totalExpense } = useMemo(() => {
    const month = currentDate.getMonth();
    const year = currentDate.getFullYear();
    
    const filtered = transactions.filter(tx => {
      const txDate = new Date(tx.date);
      return txDate.getMonth() === month && txDate.getFullYear() === year;
    });

    const income = filtered.filter(tx => tx.type === 'income').reduce((sum, tx) => sum + parseFloat(tx.amount), 0);
    const expense = filtered.filter(tx => tx.type === 'expense').reduce((sum, tx) => sum + parseFloat(tx.amount), 0);

    return { filteredTransactions: filtered, totalIncome: income, totalExpense: expense };
  }, [transactions, currentDate]);

  const balance = totalIncome - totalExpense;

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  }
  
  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  }

  const formatCurrency = (amount: number) => {
    if (!showBalance) return 'Rp ***';
    return `Rp ${amount.toLocaleString('id-ID')}`;
  }

  const handleOpenAdd = () => setIsAddOpen(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      const res = await fetch(`${API_URL}/transactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setIsAddOpen(false);
        setFormData({ ...formData, amount: '', description: '' });
        fetchData();
      } else {
        alert('Gagal menyimpan.');
      }
    } catch (e) {
      alert('Terjadi kesalahan koneksi.');
    }
    setIsSubmitting(false)
  }

  if (!isAuthenticated) {
    const handleLogin = (e: React.FormEvent) => {
      e.preventDefault();
      if (pin === userPin) {
        localStorage.setItem('isAuthenticated', 'true');
        setIsAuthenticated(true);
        setPin('');
      } else {
        setPinError(true);
      }
    };

    return (
      <div className="max-w-md mx-auto bg-primary min-h-screen relative flex flex-col font-sans overflow-hidden items-center justify-center">
         <div className="bg-white p-8 rounded-3xl shadow-2xl w-11/12 max-w-sm flex flex-col items-center z-10 relative">
            <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-6">
               <Lock size={32} />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2 text-center">MoneyLog</h2>
            <p className="text-gray-500 text-sm mb-6 text-center bg-gray-50 p-2.5 rounded-xl border border-gray-100">Selamat datang di MoneyLog - <strong className="text-primary font-bold">catat uang kalian</strong></p>
            
            <form onSubmit={handleLogin} className="w-full space-y-4">
              <div>
                 <div className="relative">
                   <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                     <span className="text-gray-400">
                       <Shield size={20} />
                     </span>
                   </div>
                   <input
                     type={showPin ? "text" : "password"}
                     maxLength={6}
                     value={pin}
                     onChange={(e) => {
                        setPin(e.target.value.replace(/[^a-zA-Z0-9]/g, ''));
                        setPinError(false);
                     }}
                     className={`w-full bg-gray-50 border ${pinError ? 'border-red-400 focus:ring-red-400' : 'border-gray-200 focus:ring-primary'} rounded-xl pl-12 pr-12 py-4 text-center text-xl tracking-[0.3em] font-bold text-gray-800 focus:ring-2 outline-none transition-all uppercase`}
                     placeholder="••••••"
                     required
                   />
                   <div className="absolute inset-y-0 right-0 pr-4 flex items-center">
                     <button
                       type="button"
                       onClick={() => setShowPin(!showPin)}
                       className="p-1 text-gray-400 hover:text-primary transition-colors focus:outline-none focus:text-primary"
                     >
                       {showPin ? <EyeOff size={20} /> : <Eye size={20} />}
                     </button>
                   </div>
                 </div>
                 {pinError && <p className="text-red-500 text-xs text-center mt-2 font-medium animate-pulse">Kode Akses salah!</p>}
              </div>

              <button
                type="submit"
                disabled={pin.length !== 6}
                className="w-full bg-primary hover:bg-sky-400 text-white font-bold py-4 rounded-xl transition-colors disabled:opacity-50 mt-4 shadow-[0_4px_14px_0_rgba(79,195,247,0.4)] block"
              >
                Login
              </button>
            </form>
         </div>
         {/* Decorative Background */}
         <div className="absolute top-[-20%] left-[-20%] w-[140%] h-[60%] bg-sky-300 rounded-[50%] opacity-20 blur-3xl"></div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto bg-surface min-h-screen relative flex flex-col font-sans overflow-hidden">
      
      {/* Top Header & Summary Card */}
      <div className="bg-gradient-to-b from-primary/10 to-transparent pt-8 pb-4 px-4 sticky top-0 z-10 backdrop-blur-md">
        <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-4 border border-white/60">
          
          {/* Top Row: User Avatar, Month Picker, Icons */}
          <div className="flex justify-between items-center mb-6">
            <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center border-2 border-primary/30">
              <span className="text-primary font-bold">{userName.charAt(0).toUpperCase()}</span>
            </div>
            
            <div className="flex items-center gap-3 bg-gray-50 rounded-full px-4 py-1.5 border border-gray-100">
              <button onClick={handlePrevMonth} className="text-gray-400 hover:text-primary transition-colors"><ChevronLeft size={18} strokeWidth={3}/></button>
              <span className="text-sm font-bold text-gray-700 w-16 text-center">
                {currentDate.getMonth() + 1}/{currentDate.getFullYear()}
              </span>
              <button onClick={handleNextMonth} className="text-gray-400 hover:text-primary transition-colors"><ChevronRight size={18} strokeWidth={3}/></button>
            </div>
            
            <div className="flex items-center gap-2">
              <button className="text-gray-400 hover:text-gray-600"><Mail size={22} /></button>
              <button onClick={() => setShowBalance(!showBalance)} className="text-primary hover:text-sky-600">
                {showBalance ? <Eye size={22} /> : <EyeOff size={22} />}
              </button>
            </div>
          </div>

          {/* Bottom Row: Balances */}
          <div className="grid grid-cols-3 divide-x divide-gray-100">
            <div className="text-center px-1">
              <p className="text-xs text-gray-400 font-medium mb-1 flex items-center justify-center gap-1">
                <Wallet size={12} className="opacity-70"/> Total
              </p>
              <p className="font-bold text-sm text-gray-800">{formatCurrency(balance)}</p>
            </div>
            <div className="text-center px-1">
              <p className="text-xs text-gray-400 font-medium mb-1 flex items-center justify-center gap-1">
                 <span className="text-green-500 font-bold">+</span> Penghasilan
              </p>
              <p className="font-bold text-sm text-green-500">{formatCurrency(totalIncome)}</p>
            </div>
            <div className="text-center px-1">
              <p className="text-xs text-gray-400 font-medium mb-1 flex items-center justify-center gap-1">
                 <span className="text-red-500 font-bold">-</span> Pengeluaran
              </p>
              <p className="font-bold text-sm text-red-500">{formatCurrency(totalExpense)}</p>
            </div>
          </div>

        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto px-4 pb-28">
        {activeTab === 'buku' && (
          <div className="space-y-3">
             {filteredTransactions.length === 0 ? (
                <div className="flex flex-col items-center justify-center mt-12 opacity-60">
                   <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mb-4">
                     <span className="text-2xl">📝</span>
                   </div>
                   <p className="text-gray-500 text-sm">Tidak ada catatan dalam periode saat ini!</p>
                </div>
             ) : (
                filteredTransactions.map((tx: any) => (
                  <div key={tx.id} className="bg-white p-4 rounded-2xl shadow-sm flex justify-between items-center border border-gray-50">
                    <div className="flex gap-3 items-center">
                      <div className={`w-11 h-11 rounded-2xl flex items-center justify-center text-lg shadow-inner ${tx.type === 'expense' ? 'bg-red-50 text-red-500' : 'bg-green-50 text-green-500'}`}>
                        {tx.type === 'expense' ? '−' : '+'}
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-800 text-sm">{tx.category?.name || 'Uncategorized'}</h4>
                        <p className="text-[11px] font-medium text-gray-400 mt-0.5">{tx.account?.name || 'Unknown'} • {new Date(tx.date).toLocaleDateString('id-ID', {day: 'numeric', month: 'short'})}</p>
                        {tx.description && <p className="text-[11px] text-gray-500 mt-1">{tx.description}</p>}
                      </div>
                    </div>
                    <div className={`font-bold text-sm ${tx.type === 'expense' ? 'text-gray-800' : 'text-green-500'}`}>
                      {tx.type === 'expense' ? '-' : '+'} {showBalance ? `Rp ${parseFloat(tx.amount).toLocaleString('id-ID')}` : 'Rp ***'}
                    </div>
                  </div>
                ))
             )}
          </div>
        )}
        
        {activeTab === 'dompet' && (
           <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-bold text-gray-800">Daftar Dompet</h3>
              </div>
              {accounts.map(acc => {
                 const accTxs = transactions.filter(tx => String(tx.account_id) === String(acc.id));
                 const accIncome = accTxs.filter(tx => tx.type === 'income').reduce((sum, tx) => sum + parseFloat(tx.amount), 0);
                 const accExpense = accTxs.filter(tx => tx.type === 'expense').reduce((sum, tx) => sum + parseFloat(tx.amount), 0);
                 const accBalance = accIncome - accExpense;
                 
                 return (
                    <div key={acc.id} className="bg-white p-5 rounded-3xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-gray-50 flex items-center justify-between hover:shadow-md transition-shadow group">
                       <div className="flex items-center gap-4">
                          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 text-primary flex items-center justify-center group-hover:scale-105 transition-transform">
                             <Wallet size={26} strokeWidth={2.5}/>
                          </div>
                          <div>
                             <h4 className="font-bold text-gray-800 text-base">{acc.name}</h4>
                             <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">Saldo aktif <span className="w-1.5 h-1.5 bg-green-400 rounded-full inline-block"></span></p>
                          </div>
                       </div>
                       <div className="text-right">
                          <p className="font-extrabold text-gray-800 text-[15px]">{formatCurrency(accBalance)}</p>
                       </div>
                    </div>
                 )
              })}
              {accounts.length === 0 && (
                 <div className="text-center p-8 bg-white rounded-3xl border border-dashed border-gray-200">
                    <p className="text-gray-400 text-sm">Belum ada dompet.</p>
                 </div>
              )}
           </div>
        )}

        {activeTab === 'analisis' && (
           <div className="space-y-6 pt-2">
              <div className="bg-white p-6 rounded-3xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-gray-50">
                 <h3 className="font-bold text-gray-800 mb-6 flex items-center gap-2">
                    <PieChart size={20} className="text-primary"/>
                    Pengeluaran Bulan Ini
                 </h3>
                 
                 {(() => {
                    const expenses = filteredTransactions.filter(tx => tx.type === 'expense');
                    if (expenses.length === 0) {
                       return <div className="text-center bg-gray-50/50 p-6 rounded-2xl"><p className="text-gray-400 text-sm">Belum ada pengeluaran di periode ini.</p></div>;
                    }
                    
                    const grouped = expenses.reduce((acc, tx) => {
                       const catName = tx.category?.name || 'Uncategorized';
                       acc[catName] = (acc[catName] || 0) + parseFloat(tx.amount);
                       return acc;
                    }, {} as Record<string, number>);
                    
                    const sortedCategories = Object.entries(grouped).sort((a, b) => b[1] - a[1]);
                    const maxExpense = Math.max(...Object.values(grouped)) || 1;
                    
                    return (
                       <div className="space-y-5">
                          {sortedCategories.map(([name, amount], index) => {
                             const percentage = Math.round((amount / totalExpense) * 100);
                             const widthStr = `${Math.min(100, Math.round((amount / maxExpense) * 100))}%`;
                             const colors = ['bg-sky-500', 'bg-orange-400', 'bg-indigo-400', 'bg-pink-400', 'bg-emerald-400'];
                             const bgLightColors = ['bg-sky-50', 'bg-orange-50', 'bg-indigo-50', 'bg-pink-50', 'bg-emerald-50'];
                             const colorClass = colors[index % colors.length];
                             const bgLightClass = bgLightColors[index % bgLightColors.length];
                             
                             return (
                                <div key={name} className="relative">
                                   <div className="flex justify-between items-end mb-2">
                                      <span className="text-sm font-bold text-gray-700 flex items-center gap-2">
                                         <span className={`w-2.5 h-2.5 rounded-full ${colorClass}`}></span>
                                         {name}
                                      </span>
                                      <span className="text-xs font-bold text-gray-500">{percentage}% <span className="font-medium text-gray-400 ml-1">({formatCurrency(amount)})</span></span>
                                   </div>
                                   <div className={`w-full ${bgLightClass} rounded-full h-3 overflow-hidden shadow-inner`}>
                                      <div className={`h-full rounded-full ${colorClass} shadow-sm transition-all duration-1000 ease-out`} style={{ width: widthStr }}></div>
                                   </div>
                                </div>
                             )
                          })}
                       </div>
                    )
                 })()}
              </div>
           </div>
        )}

        {activeTab === 'lebih' && (
           <div className="space-y-4 pt-2">
              <div className="bg-white p-6 rounded-3xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-gray-50 flex items-center gap-4 relative overflow-hidden">
                 <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl -mr-10 -mt-10"></div>
                 <div className="w-16 h-16 bg-gradient-to-br from-primary/30 to-primary/10 rounded-2xl flex items-center justify-center shadow-inner relative z-10">
                    <span className="text-primary font-bold text-2xl">{userName.charAt(0).toUpperCase()}</span>
                 </div>
                 <div className="relative z-10">
                    <h3 className="font-extrabold text-xl text-gray-800">{userName}</h3>
                    <p className="text-xs font-bold text-primary mt-1 bg-primary/10 px-2 py-0.5 rounded-md inline-block">MEMBER PRO</p>
                 </div>
              </div>
              
              <div className="bg-white rounded-3xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-gray-50 overflow-hidden divide-y divide-gray-50/60">
                 <button onClick={() => { setEditNameValue(userName); setIsEditProfileOpen(true); }} className="w-full flex items-center gap-4 p-4.5 hover:bg-gray-50/80 transition-colors text-left group">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center group-hover:scale-110 transition-transform"><User size={20}/></div>
                    <span className="font-bold text-[13px] text-gray-700 flex-1">Pengaturan Profil</span>
                    <ChevronRight size={18} className="text-gray-300 group-hover:text-primary transition-colors"/>
                 </button>
                 <button onClick={() => { setEditPinValue(userPin); setIsEditPinOpen(true); }} className="w-full flex items-center gap-4 p-4.5 hover:bg-gray-50/80 transition-colors text-left group">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-500 flex items-center justify-center group-hover:scale-110 transition-transform"><Shield size={20}/></div>
                    <span className="font-bold text-[13px] text-gray-700 flex-1">Kode Akses</span>
                    <ChevronRight size={18} className="text-gray-300 group-hover:text-primary transition-colors"/>
                 </button>
                 <button className="w-full flex items-center gap-4 p-4.5 hover:bg-gray-50/80 transition-colors text-left group">
                    <div className="w-10 h-10 rounded-xl bg-gray-50 text-gray-600 flex items-center justify-center group-hover:scale-110 transition-transform"><Info size={20}/></div>
                    <span className="font-bold text-[13px] text-gray-700 flex-1">Tentang Aplikasi</span>
                    <span className="text-[10px] font-bold text-gray-400 bg-gray-100 px-2 py-1 rounded-md">v1.2.0</span>
                 </button>
              </div>

              <button onClick={() => {
                 localStorage.removeItem('isAuthenticated');
                 setIsAuthenticated(false);
                 setActiveTab('buku');
              }} className="w-full bg-red-50/50 border border-red-100 text-red-500 font-bold py-4 rounded-3xl flex items-center justify-center gap-2 hover:bg-red-50 transition-colors mt-2">
                 <LogOut size={18} /> Keluar Akun
              </button>
           </div>
        )}
      </main>

      {/* Floating Action Button */}
      {activeTab === 'buku' && (
        <button 
          onClick={handleOpenAdd}
          className="fixed bottom-24 right-6 lg:right-auto lg:ml-[21rem] bg-white text-primary w-14 h-14 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] flex items-center justify-center cursor-pointer transition-all hover:scale-105 active:scale-95 border border-primary/20 z-20"
          aria-label="Tambah Transaksi"
        >
          <PenSquare size={24} strokeWidth={2.5} />
        </button>
      )}

      {/* Bottom Navigation */}
      <footer className="bg-white border-t border-gray-100 flex justify-around items-center pt-3 pb-6 fixed bottom-0 w-full max-w-md z-20 shadow-[0_-10px_40px_rgb(0,0,0,0.03)] px-2">
        <NavItem id="buku" icon={<Book size={22}/>} label="Buku" active={activeTab} onClick={setActiveTab} />
        <NavItem id="dompet" icon={<Wallet size={22}/>} label="Dompet" active={activeTab} onClick={setActiveTab} />
        <NavItem id="analisis" icon={<PieChart size={22}/>} label="Analisis" active={activeTab} onClick={setActiveTab} />
        <NavItem id="lebih" icon={<Settings size={22}/>} label="Lebih" active={activeTab} onClick={setActiveTab} />
      </footer>

      {/* Add Transaction Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-end sm:items-center z-50 p-0 sm:p-4">
          <div className="bg-white w-full max-w-md p-6 rounded-t-3xl sm:rounded-3xl shadow-2xl relative max-h-[90vh] overflow-y-auto">
            
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-800">Catat Transaksi</h3>
              <button onClick={() => setIsAddOpen(false)} className="text-gray-400 w-8 h-8 flex items-center justify-center text-2xl mb-1">&times;</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 pb-4">
              <div className="flex bg-gray-100 p-1.5 rounded-xl">
                <button type="button" className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${formData.type === 'expense' ? 'bg-white shadow-sm text-red-500' : 'text-gray-500 hover:text-gray-700'}`} onClick={() => setFormData({...formData, type: 'expense'})}>
                  Pengeluaran
                </button>
                <button type="button" className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${formData.type === 'income' ? 'bg-white shadow-sm text-green-500' : 'text-gray-500 hover:text-gray-700'}`} onClick={() => setFormData({...formData, type: 'income'})}>
                  Penghasilan
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 tracking-wide mb-1.5">NOMINAL</label>
                <div className="relative">
                  <span className="absolute left-3 top-3.5 text-gray-500 font-bold">Rp</span>
                  <input type="number" required className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-4 py-3.5 text-lg font-bold text-gray-800 focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all" placeholder="0" value={formData.amount} onChange={(e) => setFormData({...formData, amount: e.target.value})} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-500 tracking-wide mb-1.5">KATEGORI</label>
                  <select required className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-3 text-sm text-gray-800 focus:ring-2 focus:ring-primary outline-none" value={formData.category_id} onChange={(e) => setFormData({...formData, category_id: e.target.value})}>
                    <option value="" disabled>Pilih Kategori</option>
                    {categories.filter(c => c.type === formData.type).map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 tracking-wide mb-1.5">DOMPET</label>
                  <select required className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-3 text-sm text-gray-800 focus:ring-2 focus:ring-primary outline-none" value={formData.account_id} onChange={(e) => setFormData({...formData, account_id: e.target.value})}>
                    <option value="" disabled>Pilih Akun</option>
                    {accounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>{acc.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 tracking-wide mb-1.5">TANGGAL</label>
                <input type="date" required className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-3 text-sm text-gray-800 focus:ring-2 focus:ring-primary outline-none" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 tracking-wide mb-1.5">KETERANGAN</label>
                <input type="text" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-3 text-sm text-gray-800 focus:ring-2 focus:ring-primary outline-none" placeholder="Catatan transaksi..." value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} />
              </div>

              <button type="submit" disabled={isSubmitting} className="w-full bg-primary hover:bg-sky-400 text-white font-bold py-3.5 rounded-xl mt-4 transition-colors disabled:opacity-50 shadow-[0_4px_14px_0_rgba(79,195,247,0.4)]">
                {isSubmitting ? 'Menyimpan...' : 'Simpan'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      {isEditProfileOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-white w-full max-w-sm p-6 rounded-3xl shadow-2xl relative">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Ubah Nama Profil</h3>
            <input 
               type="text" 
               className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-800 focus:ring-2 focus:ring-primary outline-none mb-4" 
               placeholder="Nama Anda" 
               value={editNameValue} 
               onChange={(e) => setEditNameValue(e.target.value)} 
            />
            <div className="flex gap-3">
               <button onClick={() => setIsEditProfileOpen(false)} className="flex-1 py-3 rounded-xl font-bold text-gray-500 bg-gray-100 hover:bg-gray-200 transition-colors">Batal</button>
               <button onClick={() => {
                  setUserName(editNameValue);
                  localStorage.setItem('userName', editNameValue);
                  setIsEditProfileOpen(false);
               }} className="flex-1 py-3 rounded-xl font-bold text-white bg-primary hover:bg-sky-400 transition-colors">Simpan</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Kode Akses Modal */}
      {isEditPinOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-white w-full max-w-sm p-6 rounded-3xl shadow-2xl relative">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Ubah Kode Akses</h3>
            <input 
               type="text" 
               maxLength={6}
               className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-center text-2xl tracking-[0.3em] font-bold text-gray-800 focus:ring-2 focus:ring-primary outline-none mb-4 uppercase" 
               placeholder="ABC123" 
               value={editPinValue} 
               onChange={(e) => setEditPinValue(e.target.value.replace(/[^a-zA-Z0-9]/g, '').slice(0, 6))} 
            />
            <p className="text-xs text-center text-gray-500 mb-4">Pastikan kode akses terdiri dari 6 karakter (huruf dan angka).</p>
            <div className="flex gap-3">
               <button onClick={() => setIsEditPinOpen(false)} className="flex-1 py-3 rounded-xl font-bold text-gray-500 bg-gray-100 hover:bg-gray-200 transition-colors">Batal</button>
               <button onClick={() => {
                  if (editPinValue.length === 6) {
                     setUserPin(editPinValue);
                     localStorage.setItem('userPin', editPinValue);
                     setIsEditPinOpen(false);
                  } else {
                     alert('Kode Akses harus 6 karakter!');
                  }
               }} className="flex-1 py-3 rounded-xl font-bold text-white bg-primary hover:bg-sky-400 transition-colors disabled:opacity-50" disabled={editPinValue.length !== 6}>Simpan</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function NavItem({ id, icon, label, active, onClick }: { id: string, icon: any, label: string, active: string, onClick: (id: string) => void }) {
  const isActive = active === id;
  return (
    <button 
      onClick={() => onClick(id)} 
      className={`flex flex-col items-center gap-1 px-4 py-1 rounded-xl transition-all ${isActive ? 'text-primary' : 'text-gray-400 hover:text-gray-600'}`}
    >
      <div className={`${isActive ? 'scale-110' : ''} transition-transform duration-200`}>
        {icon}
      </div>
      <span className={`text-[10px] font-bold ${isActive ? 'text-primary' : ''}`}>{label}</span>
    </button>
  );
}

export default App
