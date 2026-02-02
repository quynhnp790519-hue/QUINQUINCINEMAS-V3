import React, { useState, useEffect } from 'react';
import { Seat, SeatStatus, Movie, User, Transaction } from '../types';
import { socketService } from '../services/mockSocketService';
import { generateAdminReport } from '../services/geminiService';

interface AdminPanelProps {
  seats: Seat[];
  movies: Movie[];
  users: User[];
  transactions: Transaction[];
  onUpdateMovies: (movies: Movie[]) => void;
  onUpdateUsers: (users: User[]) => void;
  onClose: () => void;
}

type Tab = 'DASHBOARD' | 'MOVIES' | 'SCHEDULE' | 'USERS' | 'TRANSACTIONS';

const AdminPanel: React.FC<AdminPanelProps> = ({ seats, movies, users, transactions, onUpdateMovies, onUpdateUsers, onClose }) => {
  const [activeTab, setActiveTab] = useState<Tab>('DASHBOARD');
  const [aiReport, setAiReport] = useState<string>("Đang phân tích dữ liệu...");
  
  // Dashboard Metrics
  const soldCount = seats.filter(s => s.status === SeatStatus.SOLD).length;
  const occupancy = Math.round((soldCount / seats.length) * 100);
  // Real revenue based on transactions (positive amount type DEPOSIT is income, but TICKET_PURCHASE is also revenue. Let's simplify: sum of ticket purchases (stored as negative, convert to pos))
  const realRevenue = transactions
    .filter(t => t.type === 'TICKET_PURCHASE')
    .reduce((acc, t) => acc + Math.abs(t.amount), 0);

  // Movie Management State
  const [isMovieModalOpen, setIsMovieModalOpen] = useState(false);
  const [editingMovie, setEditingMovie] = useState<Partial<Movie>>({});

  // Schedule Management State
  const [newScheduleMovieId, setNewScheduleMovieId] = useState(movies[0]?.id || '');
  const [newScheduleTime, setNewScheduleTime] = useState('12:00');

  // User Management State
  const [userSearch, setUserSearch] = useState('');

  useEffect(() => {
    if (activeTab === 'DASHBOARD') {
      generateAdminReport(realRevenue, occupancy).then(setAiReport);
    }
  }, [soldCount, occupancy, realRevenue, activeTab]);

  const handleResetSystem = () => {
    if(confirm("CẢNH BÁO: Hành động này sẽ xóa toàn bộ ghế đã đặt. Tiếp tục?")) {
      socketService.emit('ADMIN_RESET', {});
    }
  };

  const handleLockAll = () => {
    socketService.emit('ADMIN_LOCK', {});
  };

  // --- Movie Logic ---
  const handleEditMovie = (movie: Movie) => {
    setEditingMovie(movie);
    setIsMovieModalOpen(true);
  };

  const handleAddMovie = () => {
    setEditingMovie({
      id: `m${Date.now()}`,
      title: '',
      genre: '',
      duration: '',
      price: 100000,
      description: '',
      showtimes: ['19:00', '21:00'],
      director: '',
      cast: [],
      rating: 8.0,
      releaseYear: 2024,
      trailer: '',
      status: 'NOW_SHOWING'
    });
    setIsMovieModalOpen(true);
  };

  const handleDeleteMovie = (id: string) => {
    if (confirm("Bạn có chắc chắn muốn xóa phim này?")) {
      const updated = movies.filter(m => m.id !== id);
      onUpdateMovies(updated);
    }
  };

  const handleSaveMovie = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMovie.title) return;

    let updatedMovies;
    const exists = movies.find(m => m.id === editingMovie.id);
    
    if (exists) {
      updatedMovies = movies.map(m => m.id === editingMovie.id ? editingMovie as Movie : m);
    } else {
      updatedMovies = [...movies, editingMovie as Movie];
    }
    
    onUpdateMovies(updatedMovies);
    setIsMovieModalOpen(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, field: 'poster' | 'backdrop') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditingMovie(prev => ({ ...prev, [field]: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  // --- Schedule Logic ---
  const handleAddSchedule = () => {
    if (!newScheduleMovieId || !newScheduleTime) return;
    const updatedMovies = movies.map(m => {
      if (m.id === newScheduleMovieId) {
        // Simple sort to keep times in order
        const newShowtimes = [...m.showtimes, newScheduleTime].sort();
        return { ...m, showtimes: newShowtimes };
      }
      return m;
    });
    onUpdateMovies(updatedMovies);
  };

  const handleRemoveSchedule = (movieId: string, time: string) => {
    if(confirm(`Xóa suất chiếu ${time}?`)) {
      const updatedMovies = movies.map(m => {
        if (m.id === movieId) {
          return { ...m, showtimes: m.showtimes.filter(t => t !== time) };
        }
        return m;
      });
      onUpdateMovies(updatedMovies);
    }
  };

  // Flatten schedule for display
  const allSchedules = movies.flatMap(m => m.showtimes.map(t => ({
    time: t,
    movie: m
  }))).sort((a, b) => a.time.localeCompare(b.time));

  // --- User Logic ---
  const handleDeleteUser = (id: string) => {
    if (confirm("Xóa thành viên này?")) {
      onUpdateUsers(users.filter(u => u.id !== id));
    }
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(userSearch.toLowerCase()) || 
    u.phone.includes(userSearch) || 
    u.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  return (
    <div className="fixed inset-0 bg-black z-50 flex overflow-hidden">
      {/* SIDEBAR */}
      <div className="w-64 bg-gray-900 border-r border-gray-800 flex flex-col">
        <div className="p-6 border-b border-gray-800">
          <h2 className="text-xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-purple-600">
             QUINQUIN ADMIN
          </h2>
          <p className="text-gray-500 text-xs mt-1">Hệ thống quản trị v3.0</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          {[
            { id: 'DASHBOARD', label: 'Tổng Quan', icon: '📊' },
            { id: 'MOVIES', label: 'Quản Lý Phim', icon: '🎬' },
            { id: 'SCHEDULE', label: 'Lịch Chiếu', icon: '📅' },
            { id: 'USERS', label: 'Khách Hàng', icon: '👥' },
            { id: 'TRANSACTIONS', label: 'Giao Dịch', icon: '💰' },
          ].map((item) => (
             <button
               key={item.id}
               onClick={() => setActiveTab(item.id as Tab)}
               className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all
                 ${activeTab === item.id 
                   ? 'bg-red-600/10 text-red-500 border border-red-600/20' 
                   : 'text-gray-400 hover:bg-gray-800 hover:text-white'}
               `}
             >
               <span>{item.icon}</span>
               {item.label}
             </button>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-800">
          <button onClick={onClose} className="w-full py-2 border border-gray-700 rounded text-gray-400 hover:text-white text-xs uppercase font-bold">
            Thoát Admin
          </button>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 bg-black overflow-y-auto p-8 relative">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold text-white uppercase tracking-wider">
            {activeTab === 'DASHBOARD' && 'Bảng Điều Khiển'}
            {activeTab === 'MOVIES' && 'Kho Phim & Nội Dung'}
            {activeTab === 'SCHEDULE' && 'Xếp Lịch Chiếu'}
            {activeTab === 'USERS' && 'Danh Sách Thành Viên'}
            {activeTab === 'TRANSACTIONS' && 'Lịch Sử Giao Dịch'}
          </h1>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            <span className="text-xs text-green-500 font-mono">SYSTEM: ONLINE</span>
          </div>
        </div>

        {/* --- DASHBOARD VIEW --- */}
        {activeTab === 'DASHBOARD' && (
          <div className="space-y-8 animate-fade-in">
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gray-900 p-6 rounded-xl border border-gray-800">
                  <h3 className="text-gray-400 uppercase text-xs mb-2">Tổng Doanh Thu (Thực tế)</h3>
                  <p className="text-4xl font-bold text-green-400">{realRevenue.toLocaleString()} đ</p>
                </div>
                <div className="bg-gray-900 p-6 rounded-xl border border-gray-800">
                  <h3 className="text-gray-400 uppercase text-xs mb-2">Tỷ Lệ Lấp Đầy (Hiện Tại)</h3>
                  <div className="flex items-end gap-2">
                    <p className="text-4xl font-bold text-blue-400">{occupancy}%</p>
                    <div className="w-full bg-gray-700 h-2 mb-2 rounded-full overflow-hidden">
                      <div className="bg-blue-500 h-full transition-all duration-500" style={{ width: `${occupancy}%` }}></div>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-900 p-6 rounded-xl border border-gray-800 relative">
                  <h3 className="text-gray-400 uppercase text-xs mb-2 flex items-center gap-2">
                    <span className="text-purple-500">✨</span> Gemini AI Insight
                  </h3>
                  <p className="text-purple-200 italic font-serif text-sm leading-relaxed">"{aiReport}"</p>
                </div>
             </div>

             <div className="bg-gray-900 p-6 rounded-xl border border-gray-800">
                <h3 className="text-white font-bold mb-4 border-b border-gray-800 pb-2">Điều Khiển Phòng Chiếu</h3>
                <div className="flex gap-4">
                  <button 
                    onClick={handleResetSystem}
                    className="px-6 py-3 bg-red-900/50 hover:bg-red-900 text-red-200 border border-red-800 rounded font-bold flex items-center gap-2"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    RESET PHÒNG
                  </button>
                  <button 
                    onClick={handleLockAll}
                    className="px-6 py-3 bg-yellow-900/50 hover:bg-yellow-900 text-yellow-200 border border-yellow-800 rounded font-bold flex items-center gap-2"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                    KHÓA TOÀN BỘ
                  </button>
                </div>
             </div>
          </div>
        )}

        {/* --- MOVIES VIEW --- */}
        {activeTab === 'MOVIES' && (
          <div className="animate-fade-in">
             <div className="flex justify-end mb-6">
                <button 
                  onClick={handleAddMovie}
                  className="bg-cinema-accent hover:bg-purple-600 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg shadow-purple-600/20"
                >
                  + Thêm Phim Mới
                </button>
             </div>

             <div className="grid grid-cols-1 gap-4">
                {movies.map(movie => (
                  <div key={movie.id} className="bg-gray-900 border border-gray-800 rounded-lg p-4 flex gap-4 items-center group hover:border-cinema-accent transition-colors">
                     <img src={movie.poster} alt={movie.title} className="w-16 h-24 object-cover rounded bg-gray-800" />
                     <div className="flex-1">
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                           {movie.title}
                           <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${movie.status === 'NOW_SHOWING' ? 'bg-green-600' : 'bg-yellow-600'}`}>
                               {movie.status === 'NOW_SHOWING' ? 'ĐANG CHIẾU' : 'SẮP CHIẾU'}
                           </span>
                        </h3>
                        <div className="flex gap-4 text-xs text-gray-500 mt-1">
                           <span>{movie.genre}</span>
                           <span>•</span>
                           <span>{movie.duration}</span>
                           <span>•</span>
                           <span className="text-yellow-500">★ {movie.rating}</span>
                        </div>
                     </div>
                     <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => handleEditMovie(movie)} className="p-2 bg-blue-600/20 text-blue-400 rounded hover:bg-blue-600 hover:text-white">
                          Sửa
                        </button>
                        <button onClick={() => handleDeleteMovie(movie.id)} className="p-2 bg-red-600/20 text-red-400 rounded hover:bg-red-600 hover:text-white">
                          Xóa
                        </button>
                     </div>
                  </div>
                ))}
             </div>
          </div>
        )}

        {/* --- SCHEDULE VIEW --- */}
        {activeTab === 'SCHEDULE' && (
            <div className="animate-fade-in space-y-8">
               {/* Add Schedule Form */}
               <div className="bg-gray-900 p-6 rounded-xl border border-gray-800 flex flex-col md:flex-row gap-4 items-end">
                  <div className="flex-1 w-full">
                     <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Chọn Phim</label>
                     <select 
                       value={newScheduleMovieId}
                       onChange={(e) => setNewScheduleMovieId(e.target.value)}
                       className="w-full bg-black border border-gray-700 rounded p-3 text-white focus:border-cinema-accent outline-none"
                     >
                        {movies.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}
                     </select>
                  </div>
                  <div className="w-full md:w-48">
                      <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Giờ Chiếu</label>
                      <input 
                        type="time" 
                        value={newScheduleTime}
                        onChange={(e) => setNewScheduleTime(e.target.value)}
                        className="w-full bg-black border border-gray-700 rounded p-3 text-white focus:border-cinema-accent outline-none"
                      />
                  </div>
                  <button 
                    onClick={handleAddSchedule}
                    className="w-full md:w-auto bg-cinema-accent hover:bg-purple-600 text-white px-6 py-3 rounded font-bold shadow-lg"
                  >
                    Thêm Suất Chiếu
                  </button>
               </div>

               {/* Schedule Timeline List */}
               <div className="space-y-4">
                  <h3 className="text-white font-bold border-l-4 border-cinema-accent pl-3">Danh Sách Suất Chiếu (Sắp xếp theo giờ)</h3>
                  {allSchedules.length === 0 ? (
                      <div className="text-gray-500 text-center py-12">Chưa có lịch chiếu nào.</div>
                  ) : (
                      allSchedules.map((item, idx) => (
                          <div key={`${item.movie.id}-${item.time}-${idx}`} className="flex items-center gap-4 bg-gray-900/50 p-4 rounded-lg border border-gray-800 hover:border-gray-600 transition-colors">
                              <div className="text-2xl font-mono font-bold text-cinema-accent w-24 text-center bg-gray-900 rounded py-2 border border-gray-700">
                                  {item.time}
                              </div>
                              <div className="w-1 h-12 bg-gray-700 rounded-full"></div>
                              <div className="flex-1">
                                  <h4 className="font-bold text-white text-lg">{item.movie.title}</h4>
                                  <p className="text-xs text-gray-400">{item.movie.duration} • {item.movie.genre}</p>
                              </div>
                              <button 
                                onClick={() => handleRemoveSchedule(item.movie.id, item.time)}
                                className="text-red-500 hover:text-red-400 p-2" 
                                title="Xóa suất chiếu"
                              >
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                              </button>
                          </div>
                      ))
                  )}
               </div>
            </div>
        )}

        {/* --- USERS VIEW --- */}
        {activeTab === 'USERS' && (
           <div className="animate-fade-in space-y-6">
               <div className="flex gap-4">
                  <div className="flex-1 relative">
                     <input 
                       type="text" 
                       placeholder="Tìm kiếm thành viên (Tên, SĐT, Email)..." 
                       value={userSearch}
                       onChange={(e) => setUserSearch(e.target.value)}
                       className="w-full bg-gray-900 border border-gray-800 rounded-lg pl-10 pr-4 py-3 text-white focus:border-cinema-accent outline-none"
                     />
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500 absolute left-3 top-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                     </svg>
                  </div>
               </div>

               <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
                  <table className="w-full text-left">
                     <thead className="bg-gray-800 text-gray-400 text-xs uppercase">
                        <tr>
                           <th className="p-4">Thành Viên</th>
                           <th className="p-4">Ví & Điểm</th>
                           <th className="p-4">Hạng</th>
                           <th className="p-4">Ngày tham gia</th>
                           <th className="p-4 text-right">Thao tác</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-gray-800">
                        {filteredUsers.length === 0 ? (
                           <tr>
                              <td colSpan={5} className="p-8 text-center text-gray-500">Không tìm thấy thành viên nào.</td>
                           </tr>
                        ) : (
                           filteredUsers.map(user => (
                              <tr key={user.id} className="hover:bg-gray-800/50 transition-colors">
                                 <td className="p-4">
                                    <div className="font-bold text-white">{user.name}</div>
                                    <div className="text-xs text-gray-500">{user.phone} • {user.email}</div>
                                 </td>
                                 <td className="p-4">
                                    <div className="text-white font-mono">{user.walletBalance.toLocaleString()}đ</div>
                                    <div className="text-xs text-cinema-accent">{user.points} pts</div>
                                 </td>
                                 <td className="p-4">
                                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase 
                                          ${user.tier === 'DIAMOND' ? 'bg-cyan-900 text-cyan-200 border border-cyan-700' : 
                                            user.tier === 'VIP' ? 'bg-yellow-900 text-yellow-200 border border-yellow-700' : 
                                            'bg-gray-700 text-gray-300'}`}>
                                          {user.tier}
                                    </span>
                                 </td>
                                 <td className="p-4 text-sm text-gray-400">
                                    {new Date(user.memberSince).toLocaleDateString('vi-VN')}
                                 </td>
                                 <td className="p-4 text-right">
                                    <button 
                                      onClick={() => handleDeleteUser(user.id)}
                                      className="text-red-500 hover:text-white hover:bg-red-600 px-3 py-1 rounded text-xs transition-colors"
                                    >
                                       Xóa
                                    </button>
                                 </td>
                              </tr>
                           ))
                        )}
                     </tbody>
                  </table>
               </div>
               <div className="text-right text-xs text-gray-500">
                  Hiển thị {filteredUsers.length} / {users.length} thành viên
               </div>
           </div>
        )}

        {/* --- TRANSACTIONS VIEW --- */}
        {activeTab === 'TRANSACTIONS' && (
           <div className="animate-fade-in space-y-6">
               <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
                  <table className="w-full text-left">
                     <thead className="bg-gray-800 text-gray-400 text-xs uppercase">
                        <tr>
                           <th className="p-4">Mã GD</th>
                           <th className="p-4">Khách Hàng</th>
                           <th className="p-4">Loại GD</th>
                           <th className="p-4">Nội dung</th>
                           <th className="p-4 text-right">Số tiền</th>
                           <th className="p-4 text-right">Thời gian</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-gray-800">
                        {transactions.length === 0 ? (
                           <tr>
                              <td colSpan={6} className="p-8 text-center text-gray-500">Chưa có giao dịch nào.</td>
                           </tr>
                        ) : (
                           transactions.map(tx => (
                              <tr key={tx.id} className="hover:bg-gray-800/50 transition-colors">
                                 <td className="p-4 font-mono text-xs text-gray-500">{tx.id}</td>
                                 <td className="p-4 text-white font-bold">{tx.userName}</td>
                                 <td className="p-4">
                                     <span className={`text-[10px] px-2 py-1 rounded font-bold 
                                        ${tx.type === 'DEPOSIT' ? 'bg-green-900 text-green-200' : 
                                          tx.type === 'TICKET_PURCHASE' ? 'bg-blue-900 text-blue-200' :
                                          'bg-gray-700 text-gray-300'}`}>
                                         {tx.type}
                                     </span>
                                 </td>
                                 <td className="p-4 text-gray-300 text-sm">{tx.description}</td>
                                 <td className={`p-4 text-right font-mono font-bold ${tx.amount > 0 ? 'text-green-400' : 'text-red-400'}`}>
                                     {tx.amount > 0 ? '+' : ''}{tx.amount.toLocaleString()}
                                 </td>
                                 <td className="p-4 text-right text-xs text-gray-500">
                                     {new Date(tx.timestamp).toLocaleString('vi-VN')}
                                 </td>
                              </tr>
                           ))
                        )}
                     </tbody>
                  </table>
               </div>
           </div>
        )}
      </div>

      {/* --- MOVIE MODAL --- */}
      {isMovieModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
           <div className="bg-gray-900 border border-gray-700 w-full max-w-4xl h-[90vh] overflow-y-auto rounded-xl shadow-2xl">
              <div className="sticky top-0 bg-gray-900 border-b border-gray-800 p-6 flex justify-between items-center z-10">
                 <h2 className="text-xl font-bold text-white">
                   {editingMovie.id ? 'Chỉnh Sửa Phim' : 'Thêm Phim Mới'}
                 </h2>
                 <button onClick={() => setIsMovieModalOpen(false)} className="text-gray-500 hover:text-white text-2xl">×</button>
              </div>
              
              <form onSubmit={handleSaveMovie} className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="space-y-6">
                    <div>
                       <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Tên Phim</label>
                       <input 
                         className="w-full bg-black border border-gray-700 rounded p-3 text-white focus:border-cinema-accent outline-none"
                         value={editingMovie.title || ''}
                         onChange={e => setEditingMovie({...editingMovie, title: e.target.value})}
                         required
                       />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Trạng Thái</label>
                        <select
                            className="w-full bg-black border border-gray-700 rounded p-3 text-white focus:border-cinema-accent outline-none"
                            value={editingMovie.status || 'NOW_SHOWING'}
                            onChange={e => setEditingMovie({...editingMovie, status: e.target.value as any})}
                        >
                            <option value="NOW_SHOWING">Đang Chiếu</option>
                            <option value="COMING_SOON">Sắp Chiếu</option>
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Thể Loại</label>
                        <input 
                          className="w-full bg-black border border-gray-700 rounded p-3 text-white focus:border-cinema-accent outline-none"
                          value={editingMovie.genre || ''}
                          onChange={e => setEditingMovie({...editingMovie, genre: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Thời lượng</label>
                        <input 
                          className="w-full bg-black border border-gray-700 rounded p-3 text-white focus:border-cinema-accent outline-none"
                          value={editingMovie.duration || ''}
                          onChange={e => setEditingMovie({...editingMovie, duration: e.target.value})}
                        />
                      </div>
                    </div>
                    <div>
                       <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Mô tả</label>
                       <textarea 
                         rows={4}
                         className="w-full bg-black border border-gray-700 rounded p-3 text-white focus:border-cinema-accent outline-none"
                         value={editingMovie.description || ''}
                         onChange={e => setEditingMovie({...editingMovie, description: e.target.value})}
                       />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Trailer URL (YouTube Embed)</label>
                        <input 
                            className="w-full bg-black border border-gray-700 rounded p-3 text-white focus:border-cinema-accent outline-none mb-2"
                            placeholder="https://www.youtube.com/embed/..."
                            value={editingMovie.trailer || ''}
                            onChange={e => setEditingMovie({...editingMovie, trailer: e.target.value})}
                        />
                        {editingMovie.trailer && (
                            <div className="w-full h-32 bg-black rounded overflow-hidden">
                                <iframe 
                                    src={editingMovie.trailer} 
                                    className="w-full h-full" 
                                    frameBorder="0"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                                    allowFullScreen
                                ></iframe>
                            </div>
                        )}
                    </div>
                 </div>

                 <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Đạo diễn</label>
                        <input 
                          className="w-full bg-black border border-gray-700 rounded p-3 text-white focus:border-cinema-accent outline-none"
                          value={editingMovie.director || ''}
                          onChange={e => setEditingMovie({...editingMovie, director: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Điểm Rating</label>
                        <input 
                          type="number" step="0.1" max="10"
                          className="w-full bg-black border border-gray-700 rounded p-3 text-white focus:border-cinema-accent outline-none"
                          value={editingMovie.rating || 0}
                          onChange={e => setEditingMovie({...editingMovie, rating: parseFloat(e.target.value)})}
                        />
                      </div>
                    </div>

                    {/* Image Uploaders */}
                    <div>
                       <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Poster (Ảnh Dọc)</label>
                       <div className="flex items-start gap-4">
                          <div className="w-24 h-36 bg-gray-800 rounded border border-gray-700 flex items-center justify-center overflow-hidden">
                             {editingMovie.poster ? (
                               <img src={editingMovie.poster} className="w-full h-full object-cover" />
                             ) : (
                               <span className="text-xs text-gray-600">No Image</span>
                             )}
                          </div>
                          <div className="flex-1">
                             <input 
                               type="file" accept="image/*"
                               onChange={(e) => handleFileUpload(e, 'poster')}
                               className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-gray-800 file:text-white hover:file:bg-gray-700 cursor-pointer"
                             />
                             <p className="text-[10px] text-gray-600 mt-2">Upload ảnh từ máy tính. Hệ thống sẽ chuyển đổi thành Base64.</p>
                          </div>
                       </div>
                    </div>

                    <div>
                       <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Backdrop (Ảnh Ngang - Hero)</label>
                       <div className="w-full h-32 bg-gray-800 rounded border border-gray-700 flex items-center justify-center overflow-hidden mb-2">
                             {editingMovie.backdrop ? (
                               <img src={editingMovie.backdrop} className="w-full h-full object-cover" />
                             ) : (
                               <span className="text-xs text-gray-600">No Image</span>
                             )}
                       </div>
                       <input 
                          type="file" accept="image/*"
                          onChange={(e) => handleFileUpload(e, 'backdrop')}
                          className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-gray-800 file:text-white hover:file:bg-gray-700 cursor-pointer"
                       />
                    </div>
                    
                    <div className="pt-8 flex gap-4">
                       <button 
                         type="button"
                         onClick={() => setIsMovieModalOpen(false)}
                         className="flex-1 py-3 bg-gray-800 text-white rounded font-bold hover:bg-gray-700"
                       >
                         Hủy
                       </button>
                       <button 
                         type="submit"
                         className="flex-1 py-3 bg-cinema-accent text-white rounded font-bold hover:bg-purple-600 shadow-lg shadow-purple-600/30"
                       >
                         Lưu Thay Đổi
                       </button>
                    </div>
                 </div>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;