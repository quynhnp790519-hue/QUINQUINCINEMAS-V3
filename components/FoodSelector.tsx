import React from 'react';
import { FOOD_ITEMS } from '../constants';

interface FoodSelectorProps {
  quantities: { [key: string]: number };
  onUpdateQuantity: (id: string, delta: number) => void;
}

const FoodSelector: React.FC<FoodSelectorProps> = ({ quantities, onUpdateQuantity }) => {
  return (
    <div className="mt-8">
      <div className="flex items-center gap-3 mb-4">
        <h3 className="text-lg font-bold text-white uppercase tracking-wider">Combo Ưu Đãi & Đồ Ăn</h3>
        <div className="h-px bg-gray-800 flex-1"></div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {FOOD_ITEMS.map((item) => {
          const qty = quantities[item.id] || 0;
          return (
            <div 
              key={item.id} 
              className={`
                flex items-center justify-between p-3 rounded-xl border transition-all
                ${qty > 0 ? 'bg-gray-800 border-cinema-accent' : 'bg-gray-900/50 border-gray-800 hover:border-gray-700'}
              `}
            >
              <div className="flex items-center gap-3">
                <div className="text-2xl w-10 h-10 flex items-center justify-center bg-gray-800 rounded-lg">
                  {item.image}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">{item.name}</h4>
                  <p className="text-xs text-gray-500 line-clamp-1">{item.description}</p>
                  <p className="text-sm text-cinema-accent font-mono mt-1">{item.price.toLocaleString()}đ</p>
                </div>
              </div>

              <div className="flex items-center gap-3 bg-black/30 rounded-lg p-1">
                <button 
                  onClick={() => onUpdateQuantity(item.id, -1)}
                  disabled={qty === 0}
                  className="w-6 h-6 flex items-center justify-center rounded bg-gray-700 hover:bg-gray-600 disabled:opacity-30 disabled:cursor-not-allowed text-white text-xs"
                >
                  -
                </button>
                <span className="w-4 text-center text-sm font-bold">{qty}</span>
                <button 
                  onClick={() => onUpdateQuantity(item.id, 1)}
                  className="w-6 h-6 flex items-center justify-center rounded bg-cinema-accent hover:bg-purple-500 text-white text-xs"
                >
                  +
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FoodSelector;