import { Movie, Seat, SeatStatus, FoodItem, Transaction } from './types';

export const MOVIES: Movie[] = [
  {
    id: 'm1',
    title: 'Cyberpunk: Edgerunners The Movie',
    poster: 'https://picsum.photos/300/450?random=1',
    backdrop: 'https://picsum.photos/1200/600?random=10',
    trailer: 'https://www.youtube.com/embed/JtqIas3bYhg?si=T-b1k-u0o9Q-JtqI',
    genre: 'Viễn Tưởng / Hành Động',
    duration: '120 phút',
    price: 100000,
    description: 'Trong một thế giới tương lai đầy rẫy tham nhũng và cấy ghép công nghệ, một đứa trẻ đường phố tài năng nhưng liều lĩnh phấn đấu trở thành một lính đánh thuê. Một hành trình đầy màu sắc neon và bạo lực.',
    showtimes: ['18:00', '20:30', '23:00'],
    director: 'Hiroyuki Imaishi',
    cast: ['KENN', 'Aoi Yuki', 'Hiroki Touchi'],
    rating: 9.2,
    releaseYear: 2024,
    status: 'NOW_SHOWING'
  },
  {
    id: 'm2',
    title: 'The Last Samurai: Remastered',
    poster: 'https://picsum.photos/300/450?random=2',
    backdrop: 'https://picsum.photos/1200/600?random=20',
    trailer: 'https://www.youtube.com/embed/T50_qHEOahQ?si=T50_qHEOahQ',
    genre: 'Lịch Sử / Chính Kịch',
    duration: '154 phút',
    price: 90000,
    description: 'Một cố vấn quân sự người Mỹ chấp nhận văn hóa Samurai mà anh ta được thuê để tiêu diệt sau khi bị bắt trong trận chiến. Bản phục dựng 4K sắc nét.',
    showtimes: ['19:00', '21:45'],
    director: 'Edward Zwick',
    cast: ['Tom Cruise', 'Ken Watanabe', 'Koyuki'],
    rating: 8.9,
    releaseYear: 2003,
    status: 'NOW_SHOWING'
  },
  {
    id: 'm3',
    title: 'Neon Genesis',
    poster: 'https://picsum.photos/300/450?random=3',
    backdrop: 'https://picsum.photos/1200/600?random=30',
    trailer: 'https://www.youtube.com/embed/13nSISwxrY4?si=13nSISwxrY4',
    genre: 'Anime / Mecha',
    duration: '95 phút',
    price: 110000,
    description: 'Những thiếu niên phải điều khiển các cỗ máy sinh học khổng lồ để bảo vệ nhân loại khỏi những sinh vật bí ẩn được gọi là Angels. Tác phẩm kinh điển trở lại màn ảnh rộng.',
    showtimes: ['17:30', '19:30', '22:00'],
    director: 'Hideaki Anno',
    cast: ['Megumi Ogata', 'Megumi Hayashibara'],
    rating: 9.5,
    releaseYear: 1997,
    status: 'NOW_SHOWING'
  },
  {
    id: 'm4',
    title: 'Interstellar: Director Cut',
    poster: 'https://picsum.photos/300/450?random=4',
    backdrop: 'https://picsum.photos/1200/600?random=40',
    trailer: 'https://www.youtube.com/embed/zSWdZVtXT7E?si=zSWdZVtXT7E',
    genre: 'Khoa Học / Phiêu Lưu',
    duration: '169 phút',
    price: 120000,
    description: 'Một nhóm nhà thám hiểm sử dụng lỗ sâu mới được phát hiện để vượt qua các giới hạn của việc du hành không gian của con người và chinh phục những khoảng cách to lớn trong một chuyến hành trình giữa các vì sao.',
    showtimes: ['16:00', '20:00'],
    director: 'Christopher Nolan',
    cast: ['Matthew McConaughey', 'Anne Hathaway'],
    rating: 9.8,
    releaseYear: 2014,
    status: 'COMING_SOON'
  }
];

export const FOOD_ITEMS: FoodItem[] = [
  {
    id: 'f1',
    name: 'Bắp Ngọt (L)',
    description: 'Bắp rang bơ vị ngọt truyền thống, size Lớn.',
    price: 65000,
    image: '🍿'
  },
  {
    id: 'f2',
    name: 'Bắp Phô Mai (L)',
    description: 'Bắp rang lắc bột phô mai đậm đà.',
    price: 75000,
    image: '🧀'
  },
  {
    id: 'f3',
    name: 'Coca-Cola Tươi (L)',
    description: 'Nước ngọt có gas mát lạnh, size Lớn.',
    price: 35000,
    image: '🥤'
  },
  {
    id: 'f4',
    name: 'COMBO SOLO',
    description: '1 Bắp Ngọt (M) + 1 Nước (M)',
    price: 85000,
    image: '🥡'
  },
  {
    id: 'f5',
    name: 'COMBO COUPLE',
    description: '1 Bắp Lớn + 2 Nước Lớn',
    price: 120000,
    image: '❤️'
  }
];

export const ROWS = ['A', 'B', 'C', 'D', 'E', 'F'];
export const COLS = 10;

export const generateInitialSeats = (): Seat[] => {
  const seats: Seat[] = [];
  ROWS.forEach((row, rIndex) => {
    for (let c = 1; c <= COLS; c++) {
      let type: 'STANDARD' | 'VIP' = 'STANDARD';
      let priceMod = 1;
      
      // Rows D and E are VIP
      if (row === 'D' || row === 'E') {
        type = 'VIP';
        priceMod = 1.5;
      }

      seats.push({
        id: `${row}${c}`,
        row,
        col: c,
        status: SeatStatus.AVAILABLE,
        type,
        priceModifier: priceMod
      });
    }
  });
  return seats;
};

// Mock Initial Transactions
export const INITIAL_TRANSACTIONS: Transaction[] = [
    { id: 'tx1', userId: 'u1', userName: 'Nguyễn Văn A', type: 'DEPOSIT', amount: 500000, description: 'Nạp tiền vào ví MoMo', timestamp: '2024-05-19T10:00:00', status: 'SUCCESS' },
    { id: 'tx2', userId: 'u1', userName: 'Nguyễn Văn A', type: 'TICKET_PURCHASE', amount: -240000, description: 'Mua vé Cyberpunk (x2)', timestamp: '2024-05-20T18:30:00', status: 'SUCCESS' },
    { id: 'tx3', userId: 'u3', userName: 'Lê Hoàng C', type: 'DEPOSIT', amount: 2000000, description: 'Nạp tiền Banking', timestamp: '2024-05-21T09:15:00', status: 'SUCCESS' }
];