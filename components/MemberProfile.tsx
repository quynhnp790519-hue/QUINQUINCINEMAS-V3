import React, { useState } from 'react';
import { User, Voucher, Transaction } from '../types';
import { socketService } from '../services/mockSocketService';

interface MemberProfileProps {
  user: User;
  userTransactions: Transaction[];
  onLogout: () => void;
  onClose: () => void;
  onUpdateUser: (updatedUser: User) => void;
  onDeposit: (amount: number) => void;
  onRedeem: (cost: number, title: string) => void;
}

const REWARDS: Voucher[] = [
  { id: 'v1', title: 'Free Popcorn (M)', cost: 500, description: 'Đổi 500 điểm lấy 1 Bắp ngọt size M', image: '🍿' },
  { id: 'v2', title: 'Vé 2D Miễn Phí', cost: 1000, description: 'Đổi 1000 điểm lấy 1 vé xem phim 2D bất kỳ', image: '🎟️' },
  { id: 'v3', title: 'Giảm 50% Combo', cost: 300, description: 'Giảm 50% khi mua Combo Solo hoặc Couple', image: '🥤' },
];

const MemberProfile: React.FC<MemberProfileProps> = ({ user, userTransactions, onLogout, onClose, onUpdateUser, onDeposit, onRedeem }) => {
  const [activeTab, setActiveTab] = useState<'INFO' | 'WALLET' | 'HISTORY' | 'REWARDS' | 'GAME'>('INFO');
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ name: user.name, email: user.email });
  
  // Wallet State
  const [depositAmount, setDepositAmount] = useState<number | ''>('');
  
  // Game State
  const [isSpinning, setIsSpinning] = useState(false);
  const [gameResult, setGameResult] = useState<string | null>(null);

  const handleSave = () => {
    onUpdateUser({ ...user, ...editForm });
    setIsEditing(false);
  };

  const handleDepositSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (typeof depositAmount === 'number' && depositAmount > 0) {
          onDeposit(depositAmount);
          setDepositAmount('');
          alert("Nạp tiền thành công!");
      }
  };

  const handleSpinWheel = () => {
      if (user.points < 100) {
          alert("Bạn cần 100 điểm để quay!");
          return;
      }
      
      // Deduct points immediately
      onRedeem(100, "Lucky Spin Ticket");
      
      setIsSpinning(true);
      setGameResult(null);
      
      setTimeout(() => {
          setIsSpinning(false);
          const prizes = ["Vé 2D Free", "Bắp Rang Bơ", "Voucher 50%", "Chúc may mắn lần sau", "10 Điểm", "100 Điểm"];
          const result = prizes[Math.floor(Math.random() * prizes.length)];
          setGameResult(result);
          
          if (result !== "Chúc may mắn lần sau") {
             // Broadcast win via socket
             socketService.emit('LUCKY_SPIN_WINNER', { userName: user.name, prize: result });
          }
      }, 3000);
  };

  const getTierColor = (tier: string) => {
    if (tier === 'DIAMOND') return 'from-cyan-400 to-blue-600';
    if (tier === 'VIP') return 'from-yellow-300 to-yellow-600';
    return 'from-gray-300 to-gray-500';
  };

  const nextTierPoints = user.tier === 'STANDARD' ? 1000 : user.tier === 'VIP' ? 5000 : 99999;
  const progress = Math.min((user.points / nextTierPoints) * 100, 100);

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-gray-900 w-full max-w-6xl rounded-3xl border border-gray-800 shadow-2xl overflow-hidden flex flex-col md:flex-row min-h-[700px]">
        
        {/* LEFT SIDEBAR (Card Info) */}
        <div className="w-full md:w-80 bg-gray-800 p-6 flex flex-col items-center border-r border-gray-700 relative">
          <button onClick={onClose} className="absolute top-4 left-4 text-gray-400 hover:text-white md:hidden">✕</button>
          
          <div className={`w-full aspect-[1.58] rounded-xl bg-gradient-to-br ${getTierColor(user.tier)} p-4 mb-6 shadow-lg relative overflow-hidden group hover:scale-105 transition-transform duration-500`}>
            {/* Glossy effect */}
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-white/20 to-transparent opacity-50"></div>
            <div className="relative z-10 flex flex-col h-full justify-between text-black/80">
               <div className="flex justify-between items-start">
                  <span className="font-bold tracking-widest text-xs opacity-70">QUINQUIN MEMBER</span>
                  <span className="font-extrabold italic text-lg">{user.tier}</span>
               </div>
               <div>
                  <div className="text-xl font-mono tracking-wider mb-1">{user.phone.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3')}</div>
                  <div className="text-xs uppercase font-bold">{user.name}</div>
               </div>
            </div>
             {/* QR Code Placeholder */}
            <div className="absolute bottom-4 right-4 bg-white p-1 rounded">
               <div className="w-10 h-10 bg-black opacity-80 grid grid-cols-2 gap-0.5 p-0.5">
                   <div className="bg-white"></div><div className="bg-white"></div>
                   <div className="bg-white"></div><div className="bg-white"></div>
               </div>
            </div>
          </div>

          <div className="w-full mb-6 text-center">
            <div className="text-xs text-gray-400 mb-1">Số dư Ví</div>
            <div className="text-2xl font-bold text-white mb-4">{user.walletBalance.toLocaleString()} VND</div>
            
            <div className="flex justify-between text-xs text-gray-400 mb-1">
               <span>Điểm tích lũy</span>
               <span>{user.points} / {nextTierPoints}</span>
            </div>
            <div className="w-full bg-gray-700 h-2 rounded-full overflow-hidden">
               <div className="bg-cinema-gold h-full transition-all duration-1000" style={{ width: `${progress}%` }}></div>
            </div>
          </div>

          <nav className="w-full space-y-2 flex-1">
             <button onClick={() => setActiveTab('INFO')} className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-colors ${activeTab === 'INFO' ? 'bg-gray-700 text-white font-bold' : 'text-gray-400 hover:bg-gray-700/50'}`}>
                <span>👤</span> Thông tin tài khoản
             </button>
             <button onClick={() => setActiveTab('WALLET')} className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-colors ${activeTab === 'WALLET' ? 'bg-gray-700 text-white font-bold' : 'text-gray-400 hover:bg-gray-700/50'}`}>
                <span>💳</span> Ví & Nạp tiền
             </button>
             <button onClick={() => setActiveTab('HISTORY')} className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-colors ${activeTab === 'HISTORY' ? 'bg-gray-700 text-white font-bold' : 'text-gray-400 hover:bg-gray-700/50'}`}>
                <span>🕒</span> Lịch sử Giao dịch
             </button>
             <button onClick={() => setActiveTab('REWARDS')} className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-colors ${activeTab === 'REWARDS' ? 'bg-gray-700 text-white font-bold' : 'text-gray-400 hover:bg-gray-700/50'}`}>
                <span>🎁</span> Đổi Quà
             </button>
             <button onClick={() => setActiveTab('GAME')} className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-colors ${activeTab === 'GAME' ? 'bg-purple-900/50 text-purple-200 font-bold border border-purple-500/30' : 'text-gray-400 hover:bg-gray-700/50'}`}>
                <span>🎰</span> Mini Game <span className="text-[10px] bg-red-600 text-white px-1 rounded ml-auto">HOT</span>
             </button>
          </nav>

          <button onClick={onLogout} className="w-full mt-6 border border-red-900 text-red-500 py-2 rounded hover:bg-red-900/20 transition-colors">
             Đăng Xuất
          </button>
        </div>

        {/* MAIN CONTENT */}
        <div className="flex-1 p-8 bg-gray-900 relative overflow-y-auto">
          <button onClick={onClose} className="absolute top-6 right-6 text-gray-500 hover:text-white text-xl hidden md:block">✕</button>
          
          {/* TAB: INFO */}
          {activeTab === 'INFO' && (
             <div className="animate-fade-in max-w-lg">
                <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-cinema-gold pl-3">Thông Tin Cá Nhân</h2>
                <div className="space-y-6">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                         <label className="block text-gray-500 text-xs uppercase mb-1">Họ và tên</label>
                         {isEditing ? (
                            <input 
                              className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-white"
                              value={editForm.name}
                              onChange={e => setEditForm({...editForm, name: e.target.value})}
                            />
                         ) : (
                            <div className="text-lg font-medium text-white">{user.name}</div>
                         )}
                      </div>
                      <div>
                         <label className="block text-gray-500 text-xs uppercase mb-1">Số điện thoại</label>
                         <div className="text-lg font-medium text-gray-400">{user.phone} <span className="text-xs text-gray-600">(Không thể đổi)</span></div>
                      </div>
                   </div>
                   
                   <div>
                      <label className="block text-gray-500 text-xs uppercase mb-1">Email</label>
                      {isEditing ? (
                            <input 
                              className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-white"
                              value={editForm.email}
                              onChange={e => setEditForm({...editForm, email: e.target.value})}
                            />
                         ) : (
                            <div className="text-lg font-medium text-white">{user.email}</div>
                         )}
                   </div>

                   <div className="pt-4">
                      {isEditing ? (
                         <div className="flex gap-4">
                            <button onClick={handleSave} className="px-6 py-2 bg-cinema-gold text-black font-bold rounded hover:bg-yellow-400">Lưu thay đổi</button>
                            <button onClick={() => setIsEditing(false)} className="px-6 py-2 bg-gray-700 text-white rounded hover:bg-gray-600">Hủy</button>
                         </div>
                      ) : (
                         <button onClick={() => setIsEditing(true)} className="px-6 py-2 border border-cinema-gold text-cinema-gold rounded hover:bg-cinema-gold/10">
                            Chỉnh sửa thông tin
                         </button>
                      )}
                   </div>
                </div>
             </div>
          )}

          {/* TAB: WALLET */}
          {activeTab === 'WALLET' && (
              <div className="animate-fade-in">
                  <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-cinema-gold pl-3">Ví Điện Tử QuinQuin</h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {/* Deposit Form */}
                      <div className="bg-gray-800 p-6 rounded-2xl border border-gray-700">
                          <h3 className="font-bold text-lg mb-4 text-white">Nạp Tiền Vào Ví</h3>
                          <form onSubmit={handleDepositSubmit} className="space-y-4">
                              <div>
                                  <label className="block text-gray-400 text-xs uppercase mb-2">Số tiền muốn nạp (VND)</label>
                                  <input 
                                    type="number"
                                    min="10000"
                                    step="10000"
                                    className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 text-white focus:border-green-500 outline-none text-xl font-mono"
                                    value={depositAmount}
                                    onChange={(e) => setDepositAmount(parseInt(e.target.value))}
                                    placeholder="50,000"
                                  />
                              </div>
                              
                              <div className="grid grid-cols-3 gap-2 mb-4">
                                  {[50000, 100000, 200000, 500000].map(amt => (
                                      <button 
                                        key={amt}
                                        type="button"
                                        onClick={() => setDepositAmount(amt)}
                                        className="bg-gray-700 hover:bg-gray-600 text-xs py-2 rounded text-gray-300"
                                      >
                                          {amt.toLocaleString()}
                                      </button>
                                  ))}
                              </div>

                              <button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg shadow-lg shadow-green-600/20">
                                  XÁC NHẬN NẠP TIỀN
                              </button>
                              <p className="text-xs text-gray-500 text-center mt-2">Hỗ trợ thanh toán qua MoMo, ZaloPay, Visa (Giả lập)</p>
                          </form>
                      </div>

                      {/* Payment Methods Info */}
                      <div className="space-y-4">
                          <h3 className="font-bold text-gray-400 text-sm uppercase">Phương thức liên kết</h3>
                          <div className="flex items-center gap-4 bg-gray-800 p-4 rounded-xl border border-gray-700 opacity-50 cursor-not-allowed">
                              <div className="w-12 h-12 bg-pink-600 rounded flex items-center justify-center font-bold text-white">MoMo</div>
                              <div>
                                  <div className="font-bold text-white">Ví MoMo</div>
                                  <div className="text-xs text-gray-500">Chưa liên kết</div>
                              </div>
                              <button className="ml-auto text-sm text-blue-400">Liên kết</button>
                          </div>
                          <div className="flex items-center gap-4 bg-gray-800 p-4 rounded-xl border border-gray-700 opacity-50 cursor-not-allowed">
                              <div className="w-12 h-12 bg-blue-900 rounded flex items-center justify-center font-bold text-white">VISA</div>
                              <div>
                                  <div className="font-bold text-white">Thẻ Visa/Mastercard</div>
                                  <div className="text-xs text-gray-500">**** **** **** ****</div>
                              </div>
                              <button className="ml-auto text-sm text-blue-400">Thêm thẻ</button>
                          </div>
                      </div>
                  </div>
              </div>
          )}

          {/* TAB: HISTORY */}
          {activeTab === 'HISTORY' && (
             <div className="animate-fade-in">
                <h2 className="text-2xl font-bold text-white mb-6 border-l-4 border-cinema-gold pl-3">Lịch Sử Giao Dịch</h2>
                <div className="space-y-4">
                   {userTransactions.length > 0 ? userTransactions.map(tx => (
                      <div key={tx.id} className="bg-gray-800/50 p-0 rounded-xl border border-gray-800 flex overflow-hidden group hover:border-gray-600 transition-colors">
                         {/* Status Strip */}
                         <div className={`w-2 ${tx.type === 'DEPOSIT' || tx.type === 'GAME_WIN' ? 'bg-green-500' : 'bg-red-500'}`}></div>
                         
                         <div className="p-4 flex-1 flex justify-between items-center">
                             <div>
                                <h3 className="font-bold text-white">{tx.description}</h3>
                                <div className="text-xs text-gray-500 mt-1">{new Date(tx.timestamp).toLocaleString('vi-VN')}</div>
                                <div className="text-xs text-gray-600 mt-0.5 uppercase tracking-wider">{tx.id} • {tx.type}</div>
                             </div>
                             <div className={`text-lg font-mono font-bold ${tx.amount > 0 ? 'text-green-500' : 'text-red-400'}`}>
                                 {tx.amount > 0 ? '+' : ''}{tx.amount.toLocaleString()} 
                                 <span className="text-xs text-gray-500 ml-1">{tx.type === 'REWARD_REDEMPTION' ? 'PTS' : 'VND'}</span>
                             </div>
                         </div>
                      </div>
                   )) : (
                      <div className="text-center py-10 text-gray-500">Chưa có giao dịch nào.</div>
                   )}
                </div>
             </div>
          )}

          {/* TAB: REWARDS */}
          {activeTab === 'REWARDS' && (
             <div className="animate-fade-in">
                <div className="flex justify-between items-center mb-6">
                   <h2 className="text-2xl font-bold text-white border-l-4 border-cinema-gold pl-3">Đổi Quà & Ưu Đãi</h2>
                   <div className="bg-gray-800 px-4 py-2 rounded-full border border-cinema-gold/30">
                      <span className="text-gray-400 text-sm">Số dư: </span>
                      <span className="text-cinema-gold font-bold text-lg">{user.points} Pts</span>
                   </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                   {REWARDS.map(item => (
                      <div key={item.id} className="bg-gray-800 p-4 rounded-xl border border-gray-700 flex flex-col items-center text-center hover:border-cinema-gold transition-colors group">
                         <div className="text-4xl mb-3 bg-gray-900 w-16 h-16 flex items-center justify-center rounded-full shadow-inner">{item.image}</div>
                         <h3 className="font-bold text-white mb-1">{item.title}</h3>
                         <p className="text-xs text-gray-400 mb-4 h-8 line-clamp-2">{item.description}</p>
                         <button 
                           onClick={() => {
                               if(confirm(`Xác nhận đổi ${item.title} với giá ${item.cost} điểm?`)) {
                                   onRedeem(item.cost, item.title);
                               }
                           }}
                           disabled={user.points < item.cost}
                           className={`w-full py-2 rounded font-bold text-sm transition-colors ${
                              user.points >= item.cost 
                              ? 'bg-cinema-gold text-black hover:bg-yellow-400' 
                              : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                           }`}
                         >
                            {user.points >= item.cost ? `Đổi ngay (${item.cost} điểm)` : `Thiếu ${item.cost - user.points} điểm`}
                         </button>
                      </div>
                   ))}
                </div>
             </div>
          )}

          {/* TAB: MINI GAME */}
          {activeTab === 'GAME' && (
              <div className="animate-fade-in flex flex-col items-center justify-center min-h-[400px] text-center">
                  <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600 mb-2">VÒNG QUAY MAY MẮN</h2>
                  <p className="text-gray-400 mb-8">Thử vận may - Trúng quà liền tay (100 điểm/lượt)</p>

                  <div className="relative mb-8">
                      <div className={`w-64 h-64 rounded-full border-8 border-purple-600 flex items-center justify-center bg-gray-800 shadow-[0_0_50px_rgba(147,51,234,0.3)] ${isSpinning ? 'animate-spin' : ''}`} style={{ transition: 'all 3s ease-out' }}>
                          <span className="text-6xl">🎡</span>
                      </div>
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 text-white text-4xl">⬇️</div>
                  </div>

                  {gameResult ? (
                      <div className="animate-bounce mb-6">
                          <p className="text-gray-400">Kết quả:</p>
                          <p className="text-2xl font-bold text-yellow-400">{gameResult}</p>
                      </div>
                  ) : (
                      <div className="h-16"></div>
                  )}

                  <button 
                    onClick={handleSpinWheel}
                    disabled={isSpinning || user.points < 100}
                    className={`px-8 py-3 rounded-full font-bold text-lg shadow-xl transition-transform active:scale-95 ${
                        user.points < 100 
                        ? 'bg-gray-700 text-gray-500 cursor-not-allowed' 
                        : 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:brightness-110'
                    }`}
                  >
                      {isSpinning ? 'Đang quay...' : 'QUAY NGAY (100 điểm)'}
                  </button>
                  <p className="text-xs text-gray-500 mt-4 italic">
                      Lưu ý: Nếu trúng thưởng, hệ thống sẽ phát loa thông báo cho toàn rạp!
                  </p>
              </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default MemberProfile;