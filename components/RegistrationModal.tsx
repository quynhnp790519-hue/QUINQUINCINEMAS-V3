import React, { useState } from 'react';

interface RegistrationModalProps {
  onClose: () => void;
  onRegister: (data: { name: string; phone: string; email: string }) => void;
}

const RegistrationModal: React.FC<RegistrationModalProps> = ({ onClose, onRegister }) => {
  const [step, setStep] = useState<1 | 2>(1); // 1: Form, 2: Success
  const [formData, setFormData] = useState({ name: '', phone: '', email: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate API call and state update
    onRegister(formData);
    setTimeout(() => setStep(2), 500);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gradient-to-b from-gray-900 to-black border border-cinema-gold/30 p-1 rounded-2xl w-full max-w-lg shadow-[0_0_50px_rgba(251,191,36,0.2)] relative">
        <div className="bg-gray-900 rounded-xl p-8 h-full">
            <button 
            onClick={onClose}
            className="absolute top-6 right-6 text-gray-500 hover:text-white"
            >
            ✕
            </button>

            {step === 1 ? (
                <>
                    <div className="text-center mb-8">
                        <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cinema-gold to-yellow-200 mb-2">
                            QUINQUIN+
                        </h2>
                        <p className="text-gray-400 text-sm">Đăng ký thành viên - Nhận ngàn ưu đãi</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                             <div>
                                <label className="block text-cinema-gold text-xs font-bold mb-1">Họ Tên</label>
                                <input 
                                    required
                                    type="text" 
                                    className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white focus:border-cinema-gold outline-none"
                                    placeholder="Nguyễn Văn A"
                                    value={formData.name}
                                    onChange={e => setFormData({...formData, name: e.target.value})}
                                />
                             </div>
                             <div>
                                <label className="block text-cinema-gold text-xs font-bold mb-1">Số điện thoại</label>
                                <input 
                                    required
                                    type="tel" 
                                    className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white focus:border-cinema-gold outline-none"
                                    placeholder="0909 xxx xxx"
                                    value={formData.phone}
                                    onChange={e => setFormData({...formData, phone: e.target.value})}
                                />
                             </div>
                        </div>
                        <div>
                            <label className="block text-cinema-gold text-xs font-bold mb-1">Email</label>
                            <input 
                                required
                                type="email" 
                                className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white focus:border-cinema-gold outline-none"
                                placeholder="example@email.com"
                                value={formData.email}
                                onChange={e => setFormData({...formData, email: e.target.value})}
                            />
                        </div>

                        <div className="pt-4">
                            <button className="w-full bg-gradient-to-r from-yellow-600 to-yellow-400 text-black font-bold py-3 rounded shadow-lg hover:shadow-yellow-500/50 transition-all">
                                ĐĂNG KÝ NGAY
                            </button>
                        </div>
                        <p className="text-xs text-center text-gray-500 mt-4">
                            Bằng cách đăng ký, bạn đồng ý với các điều khoản dịch vụ của Quin Quin Cinemas.
                        </p>
                    </form>
                </>
            ) : (
                <div className="text-center py-10 animate-fade-in">
                    <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-2">Đăng Ký Thành Công!</h3>
                    <p className="text-gray-400 mb-6">Chào mừng {formData.name} gia nhập QuinQuin+.</p>
                    <button 
                        onClick={onClose}
                        className="bg-gray-800 hover:bg-gray-700 text-white px-6 py-2 rounded-full font-medium transition-colors"
                    >
                        Đóng
                    </button>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default RegistrationModal;