import { GoogleGenAI } from "@google/genai";
import { Movie } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateMovieInsight = async (movies: Movie[], query: string): Promise<string> => {
  if (!apiKey) return "Chưa cấu hình API Key.";

  try {
    const context = `
      Bạn là trợ lý AI cho hệ thống rạp chiếu phim "Quin Quin Cinemas V3".
      Đây là danh sách phim hiện tại:
      ${JSON.stringify(movies.map(m => ({ 
        title: m.title, 
        genre: m.genre, 
        price: m.price,
        rating: m.rating,
        director: m.director
      })))}
      
      Câu hỏi của người dùng: "${query}"
      
      Hãy trả lời hữu ích, thân thiện và ngắn gọn (dưới 60 từ) bằng Tiếng Việt. Bạn có thể gợi ý phim dựa trên điểm đánh giá (rating) cao.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: context,
    });
    
    return response.text || "Xin lỗi, tôi không thể tạo phản hồi lúc này.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Dịch vụ AI hiện không khả dụng.";
  }
};

export const generateAdminReport = async (revenue: number, occupancy: number): Promise<string> => {
  if (!apiKey) return "Chưa cấu hình API Key.";
  
  try {
    const context = `
      Bạn là AI quản lý rạp phim chuyên nghiệp của Quin Quin Cinemas.
      Trạng thái hiện tại:
      - Tổng doanh thu: ${revenue.toLocaleString()} VND
      - Tỷ lệ lấp đầy: ${occupancy}%
      
      Đưa ra 1 nhận xét hoặc lời khuyên chiến lược ngắn gọn (1 câu) bằng Tiếng Việt.
    `;
     const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: context,
    });
    return response.text || "Không có báo cáo.";
  } catch (error) {
    return "Báo cáo không khả dụng.";
  }
}