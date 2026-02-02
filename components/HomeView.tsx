import React, { useState } from 'react';
import { Movie } from '../types';

interface HomeViewProps {
  movies: Movie[];
  onSelectMovie: (movie: Movie) => void;
  onRegisterClick: () => void;
}

const HomeView: React.FC<HomeViewProps> = ({ movies, onSelectMovie, onRegisterClick }) => {
  // Use the first movie as the "Hero" feature, or random
  const featuredMovie = movies[0];
  const [playingTrailer, setPlayingTrailer] = useState<string | null>(null);

  return (
    <div className="animate-fade-in pb-20">
      {/* Hero Section */}
      <div className="relative w-full h-[500px] md:h-[600px] overflow-hidden mb-12 group">
        <div className="absolute inset-0 bg-gradient-to-t from-cinema-dark via-cinema-dark/50 to-transparent z-10"></div>
        <img 
          src={featuredMovie.backdrop || featuredMovie.poster} 
          alt="Featured" 
          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-1000"
        />
        <div className="absolute bottom-0 left-0 z-20 p-8 md:p-16 max-w-4xl">
          <span className="bg-cinema-accent text-white px-3 py-1 rounded text-xs font-bold tracking-wider mb-4 inline-block">
            NỔI BẬT NHẤT
          </span>
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 text-shadow leading-tight">
            {featuredMovie.title}
          </h1>
          <div className="flex items-center gap-4 text-gray-300 text-sm md:text-base mb-6">
            <span className="flex items-center gap-1 text-yellow-400">
               ★ {featuredMovie.rating}
            </span>
            <span>•</span>
            <span>{featuredMovie.duration}</span>
            <span>•</span>
            <span>{featuredMovie.genre}</span>
            <span>•</span>
            <span>{featuredMovie.releaseYear}</span>
          </div>
          <p className="text-gray-200 mb-8 line-clamp-2 max-w-2xl text-lg hidden md:block">
            {featuredMovie.description}
          </p>
          
          <div className="flex gap-4">
            <button 
                onClick={() => onSelectMovie(featuredMovie)}
                className="bg-white text-black px-8 py-3 rounded-full font-bold hover:bg-cinema-accent hover:text-white transition-colors flex items-center gap-2"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" /></svg>
                ĐẶT VÉ NGAY
            </button>
            
            {featuredMovie.trailer && (
                <button 
                  onClick={() => setPlayingTrailer(featuredMovie.trailer!)}
                  className="bg-gray-800/80 backdrop-blur text-white px-8 py-3 rounded-full font-bold hover:bg-gray-700 transition-colors flex items-center gap-2 border border-gray-600"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  XEM TRAILER
                </button>
            )}
          </div>
        </div>
      </div>

      {/* Movies Grid */}
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-white border-l-4 border-cinema-accent pl-3">
            Phim Đề Xuất
          </h2>
          <button className="text-cinema-accent hover:text-white text-sm">Xem tất cả →</button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {movies.map((movie) => (
            <div 
              key={movie.id}
              onClick={() => onSelectMovie(movie)}
              className="bg-cinema-card rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-all hover:-translate-y-2 cursor-pointer group border border-gray-800 hover:border-cinema-accent"
            >
              <div className="relative aspect-[2/3] overflow-hidden">
                <img 
                  src={movie.poster} 
                  alt={movie.title} 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute top-2 right-2 bg-black/70 backdrop-blur text-yellow-400 px-2 py-1 rounded-md text-xs font-bold flex items-center gap-1">
                  ★ {movie.rating}
                </div>
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="border-2 border-white text-white px-4 py-2 rounded-full font-bold uppercase tracking-wider text-sm transform scale-90 group-hover:scale-100 transition-transform">
                    Đặt Vé
                  </span>
                </div>
              </div>
              
              <div className="p-4">
                <h3 className="font-bold text-white truncate mb-1 group-hover:text-cinema-accent transition-colors">
                  {movie.title}
                </h3>
                <div className="flex justify-between items-center text-xs text-gray-400">
                  <span>{movie.genre}</span>
                  <span>{movie.duration}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mini Promotion Section */}
      <div className="max-w-7xl mx-auto px-4 mt-16">
         <div className="bg-gradient-to-r from-purple-900 to-blue-900 rounded-2xl p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl border border-white/10">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">Đăng ký thành viên QuinQuin+</h2>
              <p className="text-purple-200">Nhận ưu đãi bỏng nước miễn phí và tích điểm đổi vé trọn đời!</p>
            </div>
            <button 
              onClick={onRegisterClick}
              className="bg-cinema-gold text-black font-bold px-6 py-3 rounded shadow-lg hover:bg-yellow-300 whitespace-nowrap transform transition-transform hover:scale-105"
            >
              Đăng Ký Ngay
            </button>
         </div>
      </div>

      {/* Trailer Modal Overlay */}
      {playingTrailer && (
        <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4" onClick={() => setPlayingTrailer(null)}>
            <div className="w-full max-w-5xl aspect-video bg-black rounded-xl overflow-hidden shadow-2xl relative">
                <button 
                  onClick={() => setPlayingTrailer(null)}
                  className="absolute top-4 right-4 text-white hover:text-red-500 z-50 bg-black/50 rounded-full p-2"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
                <iframe 
                    src={`${playingTrailer}?autoplay=1`}
                    className="w-full h-full" 
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                    allowFullScreen
                ></iframe>
            </div>
        </div>
      )}
    </div>
  );
};

export default HomeView;