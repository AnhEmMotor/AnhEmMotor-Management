import request from '@/common/utils/http';

export interface NewsCommentResponse {
  id: number;
  newsId: number;
  newsTitle?: string;
  userId?: string;
  authorName?: string;
  authorEmail?: string;
  content: string;
  isApproved: boolean;
  createdAt: string;
}

export const commentApi = {
  getAll() {
    return request.get<NewsCommentResponse[]>({
      url: '/NewsComments/GetAll',
    });
  },
  getByNewsId(newsId: number) {
    return request.get<NewsCommentResponse[]>({
      url: `/NewsComments/GetByNewsId?newsId=${encodeURIComponent(newsId)}`,
    });
  },
};
