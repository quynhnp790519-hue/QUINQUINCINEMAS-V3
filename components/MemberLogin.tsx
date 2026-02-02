import React, { useState } from 'react';
import { User } from '../types';

interface MemberLoginProps {
  users: User[];
  onLoginSuccess: (user: User) => void;
  onClose: () => void;
  onSwitchToRegister: () => void;
}

const MemberLogin: React.FC<MemberLoginProps> = ({ users, onLoginSuccess, onClose, onSwitchToRegister }) => {
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = users.find(u => u.phone === phone);
    
    if (user) {
      onLoginSuccess(user);
    } else {
      setError('Số điện thoại chưa được đăng ký thành viên.');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 border border-cinema-gold/30 p-8 rounded-2xl w-full max-w-md shadow-2xl relative">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-white"
        >
          ✕
        </button>
        
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-cinema-gold">Đăng Nhập Thành Viên</h2>
          <p className="text-gray-400 text-sm mt-1">Chào mừng bạn quay trở lại Quin Quin Cinemas</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          {error && (
            <div className="bg-red-900/30 text-red-400 text-sm p-3 rounded border border-red-900/50 text-center">
              {error}
            </div>
          )}
          
          <div>
            <label className="block text-gray-400 text-xs uppercase font-bold mb-2">Số điện thoại</label>
            <input 
              type="tel" 
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-cinema-gold transition-colors"
              placeholder="09xx xxx xxx"
              required
            />
          </div>

          <button 
            type="submit"
            className="w-full bg-cinema-gold hover:bg-yellow-400 text-black font-bold py-3 rounded-lg transition-transform active:scale-95 shadow-lg"
          >
            ĐĂNG NHẬP
          </button>
        </form>
        
        <div className="mt-6 text-center text-sm text-gray-400">
          Chưa là thành viên? {' '}
          <button onClick={onSwitchToRegister} className="text-cinema-gold hover:underline font-bold">
            Đăng ký ngay
          </button>
        </div>
      </div>
    </div>
  );
};

export default MemberLogin;