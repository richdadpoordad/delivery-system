'use client';

import { useState } from 'react';
import { Star, Edit, Trash2, Image as ImageIcon, ThumbsUp } from 'lucide-react';
import CustomerHeader from '@/components/dashboard/CustomerHeader';
import CustomerSidebar from '@/components/dashboard/CustomerSidebar';

interface Review {
  id: string;
  orderId: string;
  vendorName: string;
  vendorImage: string;
  items: string[];
  rating: number;
  comment: string;
  images?: string[];
  date: string;
  helpful: number;
  status: 'published' | 'pending';
}

export default function ReviewsPage() {
  const [activeTab, setActiveTab] = useState<'published' | 'pending'>('published');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    rating: 5,
    comment: ''
  });

  const [reviews, setReviews] = useState<Review[]>([
    {
      id: '1',
      orderId: 'ORD-20261103-001',
      vendorName: 'Pizza Heaven',
      vendorImage: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400',
      items: ['Margherita Pizza', 'Garlic Bread'],
      rating: 5,
      comment: 'Amazing pizza! Perfectly cooked with fresh ingredients. The delivery was fast and the food arrived hot. Will definitely order again!',
      images: ['https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400'],
      date: '2026-11-03',
      helpful: 12,
      status: 'published'
    },
    {
      id: '2',
      orderId: 'ORD-20261102-015',
      vendorName: 'Burger Palace',
      vendorImage: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=400',
      items: ['Classic Cheeseburger', 'French Fries'],
      rating: 4,
      comment: 'Good burger, but the fries were a bit cold. Overall satisfied with the taste and portion size.',
      date: '2026-11-02',
      helpful: 8,
      status: 'published'
    },
    {
      id: '3',
      orderId: 'ORD-20261101-023',
      vendorName: 'Noodle House',
      vendorImage: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400',
      items: ['Pad Thai', 'Spring Rolls'],
      rating: 5,
      comment: 'Best Pad Thai in town! Authentic flavors and generous portions. The spring rolls were crispy and delicious.',
      images: [
        'https://images.unsplash.com/photo-1559314809-0d155014e29e?w=400',
        'https://images.unsplash.com/photo-1529042410759-befb1204b468?w=400'
      ],
      date: '2026-11-01',
      helpful: 15,
      status: 'published'
    },
    {
      id: '4',
      orderId: 'ORD-20261104-007',
      vendorName: 'Fresh Salads Co',
      vendorImage: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400',
      items: ['Caesar Salad', 'Green Smoothie'],
      rating: 0,
      comment: '',
      date: '2026-11-04',
      helpful: 0,
      status: 'pending'
    },
    {
      id: '5',
      orderId: 'ORD-20261103-019',
      vendorName: 'Sushi Express',
      vendorImage: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400',
      items: ['California Roll', 'Salmon Nigiri'],
      rating: 0,
      comment: '',
      date: '2026-11-03',
      helpful: 0,
      status: 'pending'
    }
  ]);

  const publishedReviews = reviews.filter(r => r.status === 'published');
  const pendingReviews = reviews.filter(r => r.status === 'pending');

  const handleEdit = (review: Review) => {
    setEditingId(review.id);
    setEditForm({
      rating: review.rating,
      comment: review.comment
    });
  };

  const handleSaveEdit = (id: string) => {
    setReviews(reviews.map(r =>
      r.id === id
        ? { ...r, rating: editForm.rating, comment: editForm.comment }
        : r
    ));
    setEditingId(null);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this review?')) {
      setReviews(reviews.filter(r => r.id !== id));
    }
  };

  const handleSubmitPending = (id: string) => {
    const review = reviews.find(r => r.id === id);
    if (!review) return;

    if (editForm.rating === 0) {
      alert('Please select a rating');
      return;
    }
    if (editForm.comment.trim().length < 10) {
      alert('Please write at least 10 characters in your review');
      return;
    }

    setReviews(reviews.map(r =>
      r.id === id
        ? { ...r, rating: editForm.rating, comment: editForm.comment, status: 'published' as const }
        : r
    ));
    setEditingId(null);
    setEditForm({ rating: 5, comment: '' });
  };

  const renderStars = (rating: number, interactive: boolean = false, onChange?: (rating: number) => void) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => interactive && onChange?.(star)}
            disabled={!interactive}
            className={`transition-all ${interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'}`}
          >
            <Star
              className={`w-6 h-6 ${
                star <= rating
                  ? 'fill-yellow-400 text-yellow-400'
                  : 'text-gray-300'
              }`}
            />
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-slate-900 font-sans">
      <CustomerSidebar />
      <div className="lg:pl-64 min-h-screen flex flex-col">
        <CustomerHeader cartItemCount={3} notificationCount={7} />
        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent mb-2">
                ⭐ My Reviews
              </h1>
              <p className="text-gray-600">Share your experience and help others</p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-yellow-600">{publishedReviews.length}</div>
              <div className="text-sm text-gray-500">Published Reviews</div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-yellow-500 to-orange-600 rounded-3xl shadow-2xl p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <Star className="w-10 h-10 fill-white" />
              <div className="text-3xl font-bold">{publishedReviews.length}</div>
            </div>
            <div className="text-yellow-100">Published Reviews</div>
          </div>

          <div className="bg-gradient-to-br from-blue-500 to-cyan-600 rounded-3xl shadow-2xl p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <ThumbsUp className="w-10 h-10" />
              <div className="text-3xl font-bold">
                {publishedReviews.reduce((sum, r) => sum + r.helpful, 0)}
              </div>
            </div>
            <div className="text-blue-100">Helpful Votes</div>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-3xl shadow-2xl p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <Edit className="w-10 h-10" />
              <div className="text-3xl font-bold">{pendingReviews.length}</div>
            </div>
            <div className="text-purple-100">Pending Reviews</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-6 border border-white/20">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('published')}
              className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                activeTab === 'published'
                  ? 'bg-gradient-to-r from-yellow-600 to-orange-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              ✅ Published ({publishedReviews.length})
            </button>
            <button
              onClick={() => setActiveTab('pending')}
              className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                activeTab === 'pending'
                  ? 'bg-gradient-to-r from-yellow-600 to-orange-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              ⏳ Pending ({pendingReviews.length})
            </button>
          </div>
        </div>

        {/* Published Reviews */}
        {activeTab === 'published' && (
          <div className="space-y-4">
            {publishedReviews.length === 0 ? (
              <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-12 border border-white/20 text-center">
                <div className="text-6xl mb-4">⭐</div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">No Published Reviews</h3>
                <p className="text-gray-600">Your reviews will appear here after you submit them</p>
              </div>
            ) : (
              publishedReviews.map((review) => (
                <div
                  key={review.id}
                  className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-6 border border-white/20"
                >
                  <div className="flex gap-4">
                    {/* Vendor Image */}
                    <img
                      src={review.vendorImage}
                      alt={review.vendorName}
                      className="w-20 h-20 rounded-2xl object-cover"
                    />

                    <div className="flex-1">
                      {/* Header */}
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="text-xl font-bold text-gray-800 mb-1">{review.vendorName}</h3>
                          <p className="text-sm text-gray-600 mb-2">
                            Order #{review.orderId} • {new Date(review.date).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric'
                            })}
                          </p>
                          <div className="flex flex-wrap gap-2 mb-3">
                            {review.items.map((item, idx) => (
                              <span key={idx} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold">
                                {item}
                              </span>
                            ))}
                          </div>
                        </div>

                        {editingId !== review.id && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleEdit(review)}
                              className="p-2 hover:bg-gray-100 text-gray-600 rounded-xl transition-all"
                            >
                              <Edit className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => handleDelete(review.id)}
                              className="p-2 hover:bg-red-100 text-red-600 rounded-xl transition-all"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Rating & Comment */}
                      {editingId === review.id ? (
                        <div className="space-y-4 mt-4">
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Rating</label>
                            {renderStars(editForm.rating, true, (rating) => setEditForm({ ...editForm, rating }))}
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Your Review</label>
                            <textarea
                              value={editForm.comment}
                              onChange={(e) => setEditForm({ ...editForm, comment: e.target.value })}
                              rows={4}
                              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-yellow-500 focus:outline-none transition-colors resize-none"
                              placeholder="Share your experience..."
                            />
                          </div>
                          <div className="flex gap-3">
                            <button
                              onClick={() => handleSaveEdit(review.id)}
                              className="px-6 py-2 bg-gradient-to-r from-yellow-600 to-orange-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
                            >
                              💾 Save Changes
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              className="px-6 py-2 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300 transition-all"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="mb-3">{renderStars(review.rating)}</div>
                          <p className="text-gray-700 mb-4">{review.comment}</p>

                          {/* Review Images */}
                          {review.images && review.images.length > 0 && (
                            <div className="flex gap-2 mb-4">
                              {review.images.map((img, idx) => (
                                <img
                                  key={idx}
                                  src={img}
                                  alt={`Review ${idx + 1}`}
                                  className="w-24 h-24 rounded-xl object-cover"
                                />
                              ))}
                            </div>
                          )}

                          {/* Helpful Count */}
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <ThumbsUp className="w-4 h-4" />
                            <span>{review.helpful} people found this helpful</span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Pending Reviews */}
        {activeTab === 'pending' && (
          <div className="space-y-4">
            {pendingReviews.length === 0 ? (
              <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-12 border border-white/20 text-center">
                <div className="text-6xl mb-4">✅</div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">All Caught Up!</h3>
                <p className="text-gray-600">No pending reviews. Keep ordering to share more experiences!</p>
              </div>
            ) : (
              pendingReviews.map((review) => (
                <div
                  key={review.id}
                  className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-6 border-2 border-yellow-200"
                >
                  <div className="flex gap-4">
                    <img
                      src={review.vendorImage}
                      alt={review.vendorName}
                      className="w-20 h-20 rounded-2xl object-cover"
                    />

                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-800 mb-1">{review.vendorName}</h3>
                      <p className="text-sm text-gray-600 mb-3">
                        Order #{review.orderId} • {new Date(review.date).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </p>
                      <div className="flex flex-wrap gap-2 mb-4">
                        {review.items.map((item, idx) => (
                          <span key={idx} className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-semibold">
                            {item}
                          </span>
                        ))}
                      </div>

                      {editingId === review.id ? (
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Rating *</label>
                            {renderStars(editForm.rating, true, (rating) => setEditForm({ ...editForm, rating }))}
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Your Review *</label>
                            <textarea
                              value={editForm.comment}
                              onChange={(e) => setEditForm({ ...editForm, comment: e.target.value })}
                              rows={4}
                              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-yellow-500 focus:outline-none transition-colors resize-none"
                              placeholder="Tell us about your experience... (minimum 10 characters)"
                            />
                          </div>
                          <div className="flex gap-3">
                            <button
                              onClick={() => handleSubmitPending(review.id)}
                              className="px-6 py-3 bg-gradient-to-r from-yellow-600 to-orange-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
                            >
                              ⭐ Submit Review
                            </button>
                            <button
                              onClick={() => {
                                setEditingId(null);
                                setEditForm({ rating: 5, comment: '' });
                              }}
                              className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300 transition-all"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setEditingId(review.id);
                            setEditForm({ rating: 5, comment: '' });
                          }}
                          className="w-full py-3 bg-gradient-to-r from-yellow-600 to-orange-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
                        >
                          ✍️ Write Review
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </main>
      </div>
    </div>
  );
}
