import React, { useEffect, useState } from 'react';
import { BookingEvent, Movie, Seat, SeatStatus, User, Transaction } from './types';
import { generateInitialSeats, MOVIES, FOOD_ITEMS, INITIAL_TRANSACTIONS } from './constants';
import { socketService } from './services/mockSocketService';
import SeatMap from './components/SeatMap';
import AdminPanel from './components/AdminPanel';
import ChatWidget from './components/ChatWidget';
import HomeView from './components/HomeView';
import FoodSelector from './components/FoodSelector';
import AdminLogin from './components/AdminLogin';
import RegistrationModal from './components/RegistrationModal';
import MemberLogin from './components/MemberLogin';
import MemberProfile from './components/MemberProfile';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<'HOME' | 'BOOKING'>('HOME');
  
  // Movie Data State (Editable by Admin)
  const [movies, setMovies] = useState<Movie[]>(MOVIES);
  const [activeMovie, setActiveMovie] = useState<Movie>(MOVIES[0]);
  
  const [seats, setSeats] = useState<Seat[]>(generateInitialSeats());
  const [selectedSeatIds, setSelectedSeatIds] = useState<string[]>([]);
  
  // User Data State (Mock Database)
  const [users, setUsers] = useState<User[]>([
    { id: 'u1', name: 'Nguyễn Văn A', phone: '0901234567', email: 'vana@gmail.com', points: 250, walletBalance: 260000, memberSince: '2023-01-15', tier: 'VIP' },
    { id: 'u2', name: 'Trần Thị B', phone: '0909876543', email: 'thib@yahoo.com', points: 50, walletBalance: 0, memberSince: '2024-02-20', tier: 'STANDARD' },
    { id: 'u3', name: 'Lê Hoàng C', phone: '0912345678', email: 'hoangc@outlook.com', points: 1200, walletBalance: 1500000, memberSince: '2022-11-05', tier: 'DIAMOND' },
  ]);

  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);

  // Auth & Modals State
  const [currentUser, setCurrentUser] = useState<User | null>(null); // Logged in user
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isMemberLoginOpen, setIsMemberLoginOpen] = useState(false);
  const [isMemberProfileOpen, setIsMemberProfileOpen] = useState(false);
  
  const [notification, setNotification] = useState<string | null>(null);

  // Food State
  const [foodQuantities, setFoodQuantities] = useState<{ [id: string]: number }>({});

  // Initialize Socket (BroadcastChannel) Listener
  useEffect(() => {
    const handleEvent = (event: BookingEvent) => {
      switch (event.type) {
        case 'BOOK_SEAT':
          setSeats(prev => prev.map(s => 
            s.id === event.payload.seatId ? { ...s, status: SeatStatus.SOLD } : s
          ));
          setSelectedSeatIds(prev => prev.filter(id => id !== event.payload.seatId));
          break;
          
        case 'ADMIN_RESET':
          setSeats(generateInitialSeats());
          setSelectedSeatIds([]);
          setNotification("HỆ THỐNG ĐÃ ĐƯỢC RESET BỞI ADMIN");
          break;
          
        case 'ADMIN_LOCK':
           setSeats(prev => prev.map(s => 
             s.status === SeatStatus.AVAILABLE ? { ...s, status: SeatStatus.LOCKED } : s
           ));
           break;

        case 'LUCKY_SPIN_WINNER':
           setNotification(`🎉 CHÚC MỪNG: ${event.payload.userName} vừa trúng ${event.payload.prize}!`);
           break;
      }
    };

    const unsubscribe = socketService.subscribe(handleEvent);
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 5000); // 5 seconds for better reading
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const handleSeatClick = (seat: Seat) => {
    if (isAdminPanelOpen) {
      return; 
    }

    if (seat.status !== SeatStatus.AVAILABLE && seat.status !== SeatStatus.SELECTED) return;

    if (seat.status === SeatStatus.SELECTED) {
      setSeats(prev => prev.map(s => s.id === seat.id ? { ...s, status: SeatStatus.AVAILABLE } : s));
      setSelectedSeatIds(prev => prev.filter(id => id !== seat.id));
    } else {
      setSeats(prev => prev.map(s => s.id === seat.id ? { ...s, status: SeatStatus.SELECTED } : s));
      setSelectedSeatIds(prev => [...prev, seat.id]);
    }
  };

  const updateFoodQuantity = (id: string, delta: number) => {
    setFoodQuantities(prev => {
      const current = prev[id] || 0;
      const next = Math.max(0, current + delta);
      return { ...prev, [id]: next };
    });
  };

  const handleBooking = (totalCost: number) => {
    if (selectedSeatIds.length === 0) return;

    // Check balance if logged in
    if (currentUser) {
       if (currentUser.walletBalance < totalCost) {
           setNotification("Số dư ví không đủ! Vui lòng nạp thêm.");
           setIsMemberProfileOpen(true);
           return;
       }
       
       // Deduct money
       const newBalance = currentUser.walletBalance - totalCost;
       const newPoints = currentUser.points + Math.floor(totalCost / 1000); // 1 point per 1000 VND
       
       // Update User
       const updatedUser = { ...currentUser, points: newPoints, walletBalance: newBalance };
       setUsers(users.map(u => u.id === currentUser.id ? updatedUser : u));
       setCurrentUser(updatedUser);

       // Create Transaction Record
       const newTx: Transaction = {
         id: `tx${Date.now()}`,
         userId: currentUser.id,
         userName: currentUser.name,
         type: 'TICKET_PURCHASE',
         amount: -totalCost,
         description: `Mua vé: ${activeMovie.title}`,
         timestamp: new Date().toISOString(),
         status: 'SUCCESS'
       };
       setTransactions(prev => [newTx, ...prev]);

       setNotification(`Đặt vé thành công! Bạn nhận được +${Math.floor(totalCost / 1000)} điểm.`);
    } else {
       setNotification("Đặt vé thành công! (Khách vãng lai)");
    }

    selectedSeatIds.forEach(id => {
      socketService.emit('BOOK_SEAT', { seatId: id });
    });
    
    setFoodQuantities({}); // Reset food after booking
    setSelectedSeatIds([]); // Clear selection
    goHome();
  };

  const handleRegisterUser = (data: { name: string; phone: string; email: string }) => {
    // Check if phone already exists
    if (users.some(u => u.phone === data.phone)) {
      setNotification("Số điện thoại này đã được đăng ký!");
      return;
    }

    const newUser: User = {
      id: `u${Date.now()}`,
      name: data.name,
      phone: data.phone,
      email: data.email,
      points: 100, // Welcome bonus
      walletBalance: 0,
      memberSince: new Date().toISOString(),
      tier: 'STANDARD'
    };
    setUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser); // Auto login
    setIsRegisterOpen(false);
    setNotification("Đăng ký thành công! Chào mừng thành viên mới.");
  };

  const handleMemberLoginSuccess = (user: User) => {
    setCurrentUser(user);
    setIsMemberLoginOpen(false);
    setNotification(`Chào mừng trở lại, ${user.name}!`);
  };

  const handleMemberLogout = () => {
    setCurrentUser(null);
    setIsMemberProfileOpen(false);
    setNotification("Đã đăng xuất.");
  };

  const handleUpdateCurrentUser = (updatedUser: User) => {
    setUsers(users.map(u => u.id === updatedUser.id ? updatedUser : u));
    setCurrentUser(updatedUser);
    setNotification("Thông tin đã được cập nhật.");
  }

  const handleUserDeposit = (amount: number) => {
      if (!currentUser) return;
      
      const updatedUser = { ...currentUser, walletBalance: currentUser.walletBalance + amount };
      setUsers(users.map(u => u.id === currentUser.id ? updatedUser : u));
      setCurrentUser(updatedUser);

      const newTx: Transaction = {
         id: `tx${Date.now()}`,
         userId: currentUser.id,
         userName: currentUser.name,
         type: 'DEPOSIT',
         amount: amount,
         description: 'Nạp tiền vào ví',
         timestamp: new Date().toISOString(),
         status: 'SUCCESS'
      };
      setTransactions(prev => [newTx, ...prev]);
      setNotification(`Nạp thành công ${amount.toLocaleString()}đ vào ví.`);
  };

  const handleRedeemReward = (cost: number, rewardTitle: string) => {
      if (!currentUser) return;
      
      const updatedUser = { ...currentUser, points: currentUser.points - cost };
      setUsers(users.map(u => u.id === currentUser.id ? updatedUser : u));
      setCurrentUser(updatedUser);

       const newTx: Transaction = {
         id: `tx${Date.now()}`,
         userId: currentUser.id,
         userName: currentUser.name,
         type: 'REWARD_REDEMPTION',
         amount: -cost, // Logic: negative amount in context of points, but we store currency. Let's make it 0 currency but log it.
         description: `Đổi quà: ${rewardTitle}`,
         timestamp: new Date().toISOString(),
         status: 'SUCCESS'
       };
       setTransactions(prev => [newTx, ...prev]);
       setNotification(`Đổi quà thành công: ${rewardTitle}`);
  }

  const handleMovieSelect = (movie: Movie) => {
    setActiveMovie(movie);
    setSelectedSeatIds([]);
    setFoodQuantities({});
    setCurrentView('BOOKING');
    window.scrollTo(0,0);
  };

  const goHome = () => {
    setCurrentView('HOME');
    window.scrollTo(0,0);
  };

  const handleAdminToggle = () => {
    if (isAdminAuthenticated) {
      setIsAdminPanelOpen(true);
    } else {
      setIsAdminLoginOpen(true);
    }
  };

  const handleLoginSuccess = () => {
    setIsAdminAuthenticated(true);
    setIsAdminLoginOpen(false);
    setIsAdminPanelOpen(true);
    setNotification("Đăng nhập Admin thành công");
  };

  // Handler to update movies from Admin Panel
  const handleUpdateMovies = (newMovies: Movie[]) => {
    setMovies(newMovies);
    // If the currently active movie is deleted, switch to the first available
    if (!newMovies.find(m => m.id === activeMovie.id) && newMovies.length > 0) {
      setActiveMovie(newMovies[0]);
    }
    setNotification("Dữ liệu phim đã được cập nhật!");
  };

  const handleUpdateUsers = (newUsers: User[]) => {
    setUsers(newUsers);
    setNotification("Danh sách thành viên đã cập nhật!");
  };

  const seatCost = seats
    .filter(s => selectedSeatIds.includes(s.id))
    .reduce((acc, s) => acc + (activeMovie.price * s.priceModifier), 0);

  const foodCost = FOOD_ITEMS.reduce((acc, item) => {
    return acc + (item.price * (foodQuantities[item.id] || 0));
  }, 0);

  const totalCost = seatCost + foodCost;

  return (
    <div className="min-h-screen bg-cinema-dark font-sans text-gray-100 selection:bg-cinema-accent selection:text-white pb-24">
      
      {/* Navbar */}
      <nav className="border-b border-gray-800 bg-gray-900/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer group"
            onClick={goHome}
          >
            <div className="w-8 h-8 bg-gradient-to-tr from-blue-500 to-purple-600 rounded-lg animate-pulse-fast shadow-lg shadow-purple-500/20"></div>
            <span className="font-extrabold text-xl tracking-tight text-white group-hover:text-cinema-accent transition-colors">
              QUINQUIN<span className="text-cinema-accent font-light">CINEMAS</span> <span className="text-xs bg-gray-800 px-1 rounded text-gray-400">V3</span>
            </span>
          </div>
          
          <div className="flex items-center gap-6">
             <button 
               onClick={goHome}
               className={`text-sm font-medium hover:text-cinema-accent transition-colors ${currentView === 'HOME' ? 'text-cinema-accent' : 'text-gray-400'}`}
             >
               Trang Chủ
             </button>
             
             {/* Member Navigation Logic */}
             {currentUser ? (
               <button 
                 onClick={() => setIsMemberProfileOpen(true)}
                 className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 rounded-full px-3 py-1 transition-colors border border-cinema-gold/30"
               >
                 <div className="w-6 h-6 rounded-full bg-cinema-gold flex items-center justify-center text-black font-bold text-xs">
                    {currentUser.name.charAt(0)}
                 </div>
                 <span className="text-sm font-bold text-cinema-gold truncate max-w-[100px]">{currentUser.walletBalance.toLocaleString()}đ</span>
               </button>
             ) : (
               <div className="flex items-center gap-2">
                 <button 
                   onClick={() => setIsMemberLoginOpen(true)}
                   className="text-sm font-medium text-gray-400 hover:text-white transition-colors"
                 >
                   Đăng nhập
                 </button>
                 <button 
                   onClick={() => setIsRegisterOpen(true)}
                   className="text-sm font-medium bg-cinema-gold text-black px-3 py-1.5 rounded hover:bg-yellow-300 transition-colors shadow-lg shadow-yellow-500/20"
                 >
                   Đăng Ký
                 </button>
               </div>
             )}
             
             {/* Admin Toggle */}
             <button 
               onClick={handleAdminToggle}
               className={`text-xs px-3 py-1 rounded border transition-all ${isAdminAuthenticated ? 'bg-red-900/50 border-red-500 text-red-200' : 'border-gray-700 text-gray-500 hover:border-gray-500'}`}
             >
               {isAdminAuthenticated ? 'QUẢN LÝ' : 'ADMIN'}
             </button>
          </div>
        </div>
      </nav>

      {/* Notification Toast */}
      {notification && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 bg-gray-800 border border-cinema-accent text-white px-6 py-4 rounded-xl shadow-2xl z-[60] animate-bounce font-bold flex items-center gap-4 max-w-md w-full">
          <div className="w-10 h-10 bg-cinema-accent/20 rounded-full flex items-center justify-center text-cinema-accent">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
          </div>
          <div>
             <p className="text-sm">{notification}</p>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      {currentView === 'HOME' ? (
        <HomeView 
          movies={movies} 
          onSelectMovie={handleMovieSelect} 
          onRegisterClick={() => setIsRegisterOpen(true)} 
        />
      ) : (
        /* BOOKING VIEW */
        <main className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in">
          
          {/* Back Button (Mobile only) */}
          <div className="col-span-12 lg:hidden">
            <button onClick={goHome} className="flex items-center text-gray-400 hover:text-white mb-4">
              ← Quay lại Trang Chủ
            </button>
          </div>

          {/* Left: Movie Details */}
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-cinema-card rounded-2xl p-4 border border-gray-800 shadow-xl sticky top-24">
               <img src={activeMovie.poster} alt={activeMovie.title} className="w-full h-auto rounded-lg shadow-lg mb-4" />
               <h2 className="text-xl font-bold text-white mb-1">{activeMovie.title}</h2>
               <div className="flex items-center gap-2 text-yellow-400 text-sm font-bold mb-2">
                 <span>★ {activeMovie.rating}</span>
                 <span className="text-gray-500">•</span>
                 <span className="text-gray-400 font-normal">{activeMovie.duration}</span>
               </div>
               <p className="text-gray-400 text-xs mb-4 leading-relaxed">{activeMovie.description}</p>
               
               <div className="space-y-2 border-t border-gray-700 pt-3">
                 <div className="text-xs">
                    <span className="text-gray-500">Đạo diễn:</span> <span className="text-gray-300">{activeMovie.director}</span>
                 </div>
                 <div className="text-xs">
                    <span className="text-gray-500">Diễn viên:</span> <span className="text-gray-300">{activeMovie.cast.join(', ')}</span>
                 </div>
               </div>
            </div>
          </div>

          {/* Center: Cinema Hall & Food */}
          <div className="lg:col-span-6">
            <div className="bg-gray-900/50 rounded-3xl p-8 border border-gray-800 min-h-[600px] flex flex-col items-center relative overflow-hidden shadow-2xl mb-8">
               {/* Decorative BG elements */}
               <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-900/10 via-transparent to-transparent pointer-events-none"></div>
               
               <div className="mb-6 text-center z-10">
                 <div className="inline-block bg-gray-800 px-3 py-1 rounded-full text-xs text-gray-400 mb-2">Phòng Chiếu 01 • Dolby Atmos</div>
                 <h1 className="text-2xl font-bold text-white">Sơ đồ ghế</h1>
               </div>

               <SeatMap 
                 seats={seats} 
                 onSeatClick={handleSeatClick} 
                 isAdmin={isAdminPanelOpen}
               />
            </div>
            
            {/* Food Selector Section */}
            <div className="bg-gray-900/30 border border-gray-800 rounded-3xl p-6">
              <FoodSelector 
                quantities={foodQuantities}
                onUpdateQuantity={updateFoodQuantity}
              />
            </div>
          </div>

          {/* Right: Booking Summary */}
          <div className="lg:col-span-3">
            <div className="bg-cinema-card rounded-2xl p-6 border border-gray-800 sticky top-24 shadow-xl">
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <span className="w-1 h-6 bg-cinema-accent rounded-full"></span>
                Thanh Toán
              </h2>
              
              {/* Ticket Details */}
              <div className="space-y-3 mb-6">
                <h3 className="text-xs font-bold text-gray-500 uppercase">Vé Phim</h3>
                <div className="flex justify-between text-sm text-gray-400">
                   <span>{activeMovie.title}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Ghế ({selectedSeatIds.length})</span>
                  <span className="text-white font-mono font-bold">
                    {selectedSeatIds.length > 0 ? selectedSeatIds.join(', ') : '-'}
                  </span>
                </div>
                <div className="text-right text-xs text-gray-500 border-b border-gray-700 pb-2">
                    {seatCost.toLocaleString()}đ
                </div>
              </div>

              {/* Food Details */}
              {foodCost > 0 && (
                <div className="space-y-3 mb-6 animate-fade-in">
                    <h3 className="text-xs font-bold text-gray-500 uppercase">Đồ Ăn & Uống</h3>
                    {FOOD_ITEMS.map(item => {
                        const qty = foodQuantities[item.id];
                        if (!qty) return null;
                        return (
                            <div key={item.id} className="flex justify-between text-sm text-gray-300">
                                <span>{qty}x {item.name}</span>
                                <span>{(item.price * qty).toLocaleString()}đ</span>
                            </div>
                        )
                    })}
                     <div className="text-right text-xs text-gray-500 border-b border-gray-700 pb-2">
                        {foodCost.toLocaleString()}đ
                    </div>
                </div>
              )}

              <div className="bg-gray-900 p-4 rounded-xl mb-6 border border-cinema-accent/30">
                <div className="flex justify-between items-end">
                  <span className="text-sm text-gray-400">Tổng cộng</span>
                  <span className="text-2xl font-bold text-cinema-accent">{totalCost.toLocaleString()}đ</span>
                </div>
                 {currentUser && (
                    <div className="mt-2 text-xs text-right text-gray-500">
                        Ví của bạn: <span className={currentUser.walletBalance >= totalCost ? 'text-green-500' : 'text-red-500'}>{currentUser.walletBalance.toLocaleString()}đ</span>
                    </div>
                 )}
              </div>

              <button
                onClick={() => handleBooking(totalCost)}
                disabled={selectedSeatIds.length === 0}
                className={`w-full py-4 rounded-xl font-bold text-lg transition-all transform active:scale-95 flex items-center justify-center gap-2
                  ${selectedSeatIds.length > 0 
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-[0_0_20px_rgba(59,130,246,0.5)] hover:shadow-[0_0_30px_rgba(59,130,246,0.7)]' 
                    : 'bg-gray-800 text-gray-500 cursor-not-allowed'}
                `}
              >
                {selectedSeatIds.length > 0 ? 'THANH TOÁN' : 'Chọn ghế'}
              </button>
            </div>
          </div>
        </main>
      )}

      {/* Overlays */}
      {isAdminLoginOpen && (
        <AdminLogin 
          onLoginSuccess={handleLoginSuccess} 
          onClose={() => setIsAdminLoginOpen(false)} 
        />
      )}

      {isMemberLoginOpen && (
        <MemberLogin 
          users={users}
          onLoginSuccess={handleMemberLoginSuccess}
          onClose={() => setIsMemberLoginOpen(false)}
          onSwitchToRegister={() => {
            setIsMemberLoginOpen(false);
            setIsRegisterOpen(true);
          }}
        />
      )}
      
      {isAdminPanelOpen && (
        <AdminPanel 
          seats={seats} 
          movies={movies}
          users={users} 
          transactions={transactions}
          onUpdateMovies={handleUpdateMovies}
          onUpdateUsers={handleUpdateUsers}
          onClose={() => setIsAdminPanelOpen(false)} 
        />
      )}

      {isRegisterOpen && (
        <RegistrationModal 
          onClose={() => setIsRegisterOpen(false)} 
          onRegister={handleRegisterUser} 
        />
      )}

      {isMemberProfileOpen && currentUser && (
        <MemberProfile 
          user={currentUser}
          userTransactions={transactions.filter(t => t.userId === currentUser.id)}
          onLogout={handleMemberLogout}
          onClose={() => setIsMemberProfileOpen(false)}
          onUpdateUser={handleUpdateCurrentUser}
          onDeposit={handleUserDeposit}
          onRedeem={handleRedeemReward}
        />
      )}

      <ChatWidget movies={movies} />
      
    </div>
  );
};

export default App;