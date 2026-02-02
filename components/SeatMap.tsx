import React, { useState } from 'react';
import { Seat, SeatStatus } from '../types';

interface SeatMapProps {
  seats: Seat[];
  onSeatClick: (seat: Seat) => void;
  isAdmin: boolean;
}

const SeatMap: React.FC<SeatMapProps> = ({ seats, onSeatClick, isAdmin }) => {
  const getSeatColor = (seat: Seat) => {
    if (seat.status === SeatStatus.SOLD) return 'bg-cinema-sold text-white cursor-not-allowed opacity-50';
    if (seat.status === SeatStatus.LOCKED) return 'bg-gray-700 text-gray-500 cursor-not-allowed border-2 border-red-900';
    if (seat.status === SeatStatus.SELECTED) return 'bg-cinema-selected text-white shadow-[0_0_10px_#3b82f6]';
    if (seat.type === 'VIP') return 'bg-cinema-vip text-black hover:bg-yellow-400';
    return 'bg-cinema-seat text-gray-300 hover:bg-gray-600';
  };

  return (
    <div className="flex flex-col items-center">
      {/* Screen */}
      <div className="w-full max-w-2xl mb-10 perspective-[500px]">
        <div className="h-4 bg-cinema-screen rounded-lg shadow-[0_10px_30px_rgba(255,255,255,0.3)] transform rotate-x-12"></div>
        <p className="text-center text-xs text-gray-500 mt-2 tracking-widest uppercase">Màn hình / Screen</p>
      </div>

      <div className="grid grid-cols-10 gap-2 sm:gap-3">
        {seats.map((seat) => (
          <button
            key={seat.id}
            onClick={() => onSeatClick(seat)}
            disabled={!isAdmin && (seat.status === SeatStatus.SOLD || seat.status === SeatStatus.LOCKED)}
            className={`
              w-8 h-8 sm:w-10 sm:h-10 rounded-t-lg text-[10px] sm:text-xs font-bold transition-all duration-200
              ${getSeatColor(seat)}
            `}
            title={`${seat.row}${seat.col} - ${seat.type} - ${seat.status}`}
          >
            {seat.row}{seat.col}
          </button>
        ))}
      </div>

      <div className="flex gap-4 mt-8 text-sm text-gray-400">
        <div className="flex items-center gap-2"><div className="w-4 h-4 bg-cinema-seat rounded"></div> Trống</div>
        <div className="flex items-center gap-2"><div className="w-4 h-4 bg-cinema-selected rounded"></div> Đang chọn</div>
        <div className="flex items-center gap-2"><div className="w-4 h-4 bg-cinema-sold rounded"></div> Đã bán</div>
        <div className="flex items-center gap-2"><div className="w-4 h-4 bg-cinema-vip rounded"></div> VIP</div>
      </div>
    </div>
  );
};

export default SeatMap;