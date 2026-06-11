'use client';

import React, { useState } from 'react';
import { Cafe } from '../types';

interface CafeDetailsProps {
  cafe: Cafe | null;
  isOpen: boolean;
  onClose: () => void;
  onSubmitReview: (cafeId: string, author: string, rating: number, comment: string) => void;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
}

export default function CafeDetails({
  cafe,
  isOpen,
  onClose,
  onSubmitReview,
  isBookmarked,
  onToggleBookmark,
}: CafeDetailsProps) {
  const [authorName, setAuthorName] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  if (!cafe) return null;

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !comment.trim()) return;

    onSubmitReview(cafe.id, authorName.trim(), rating, comment.trim());
    
    // Reset form
    setAuthorName('');
    setRating(5);
    setComment('');
  };

  const renderStars = (count: number) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <svg
          key={i}
          className="star-icon"
          viewBox="0 0 24 24"
          style={{ color: i <= count ? '#f5a623' : 'var(--color-border)' }}
        >
          <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
        </svg>
      );
    }
    return stars;
  };

  const displayImage = cafe.imageUrl || 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?q=80&w=800&auto=format&fit=crop';

  return (
    <>
      {/* Backdrop overlay */}
      <div className={`drawer-backdrop ${isOpen ? 'open' : ''}`} onClick={onClose} />

      {/* Slide-out Drawer */}
      <div className={`details-drawer ${isOpen ? 'open' : ''}`}>
        {/* Drawer Header */}
        <div className="drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <button
              onClick={onToggleBookmark}
              className="btn btn-secondary btn-icon"
              style={{ width: '36px', height: '36px', color: isBookmarked ? 'var(--color-danger)' : 'var(--color-text-muted)' }}
              title={isBookmarked ? 'Remove Bookmark' : 'Add Bookmark'}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill={isBookmarked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
              </svg>
            </button>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>
              {isBookmarked ? 'Saved to Favorites' : 'Save to Favorites'}
            </span>
          </div>

          <button
            onClick={onClose}
            className="btn btn-secondary btn-icon"
            style={{ width: '36px', height: '36px' }}
            title="Close details"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Drawer Scrollable Content */}
        <div className="drawer-content">
          {/* Large Hero Image */}
          <div className="drawer-hero">
            <img src={displayImage} alt={cafe.name} />
            <div
              style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                width: '100%',
                background: 'linear-gradient(transparent, rgba(0, 0, 0, 0.8))',
                padding: 'var(--spacing-md) var(--spacing-lg)',
                color: 'white',
              }}
            >
              <h2 style={{ color: 'white', fontSize: '1.5rem', marginBottom: '0.2rem' }}>{cafe.name}</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)' }}>
                <span className="status-indicator" style={{ color: 'white' }}>
                  <span className={`status-dot ${cafe.isOpen ? 'open' : 'closed'}`} />
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'white', textTransform: 'uppercase' }}>
                    {cafe.isOpen ? 'Open Now' : 'Closed'}
                  </span>
                </span>
                {cafe.rating && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.85rem' }}>
                    <div style={{ display: 'inline-flex' }}>{renderStars(cafe.rating)}</div>
                    <span style={{ fontWeight: 700 }}>{cafe.rating.toFixed(1)}</span>
                    <span style={{ opacity: 0.8 }}>({cafe.reviewCount})</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Body */}
          <div className="drawer-body">
            {/* Overview / Description */}
            {cafe.description && (
              <div className="drawer-section">
                <p style={{ fontStyle: 'italic', color: 'var(--color-text-muted)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                  "{cafe.description}"
                </p>
              </div>
            )}

            {/* Quick Information */}
            <div className="drawer-section">
              <h3 className="drawer-section-title">Location & Contact</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-sm)', fontSize: '0.875rem' }}>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                  <span style={{ flexShrink: 0 }}>📍</span>
                  <span>{cafe.address}</span>
                </div>
                {cafe.phone && (
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <span>📞</span>
                    <a href={`tel:${cafe.phone}`} style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
                      {cafe.phone}
                    </a>
                  </div>
                )}
                {cafe.website && (
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <span>🌐</span>
                    <a href={cafe.website} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-primary)', fontWeight: 600, wordBreak: 'break-all' }}>
                      Visit Website
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Opening Hours */}
            {cafe.hours && cafe.hours.length > 0 && (
              <div className="drawer-section">
                <h3 className="drawer-section-title">Hours</h3>
                <ul style={{ listStyle: 'none', fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {cafe.hours.map((hour, idx) => (
                    <li key={idx} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--color-surface-alt)', paddingBottom: '4px' }}>
                      {hour}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Curated Special Menu */}
            <div className="drawer-section">
              <h3 className="drawer-section-title">Popular Items</h3>
              <div className="menu-grid">
                {(cafe.menu || [
                  { name: 'House Espresso Blend', price: '$3.50', category: 'Coffee' },
                  { name: 'Pour Over (Single Origin)', price: '$4.75', category: 'Coffee' },
                  { name: 'Foamy Latte Macchiato', price: '$4.50', category: 'Coffee' },
                  { name: 'Buttery Almond Croissant', price: '$4.25', category: 'Pastries' },
                  { name: 'Avocado Sourdough Toast', price: '$8.50', category: 'Food' },
                  { name: 'Cold Brew Coffee', price: '$4.00', category: 'Cold Drinks' }
                ]).map((item, idx) => (
                  <div key={idx} className="menu-card">
                    <div className="menu-card-header">
                      <span>{item.name}</span>
                      <span className="menu-card-price">{item.price}</span>
                    </div>
                    {item.category && <span className="menu-card-category">{item.category}</span>}
                  </div>
                ))}
              </div>
            </div>

            {/* Reviews Section */}
            <div className="drawer-section">
              <h3 className="drawer-section-title">Customer Reviews</h3>
              
              {/* Reviews List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-lg)' }}>
                {cafe.reviews && cafe.reviews.length > 0 ? (
                  cafe.reviews.map((rev) => (
                    <div key={rev.id} className="review-item">
                      <div className="review-header">
                        <div className="review-avatar">
                          {rev.profilePhotoUrl ? (
                            <img src={rev.profilePhotoUrl} alt={rev.author} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                          ) : (
                            rev.author.charAt(0).toUpperCase()
                          )}
                        </div>
                        <div>
                          <div className="review-author">{rev.author}</div>
                          <div style={{ display: 'flex', gap: '2px' }}>{renderStars(rev.rating)}</div>
                        </div>
                        <span className="review-date">{rev.date}</span>
                      </div>
                      <p className="review-text">{rev.comment}</p>
                    </div>
                  ))
                ) : (
                  <p style={{ fontSize: '0.85rem', color: 'var(--color-text-light)', fontStyle: 'italic', textAlign: 'center', padding: '1rem 0' }}>
                    No reviews yet. Be the first to share your experience!
                  </p>
                )}
              </div>

              {/* Add a Review Form */}
              <div
                style={{
                  backgroundColor: 'var(--color-surface-alt)',
                  borderRadius: 'var(--radius-md)',
                  padding: 'var(--spacing-md)',
                  border: '1px solid var(--color-border)',
                }}
              >
                <h4 style={{ fontSize: '0.95rem', marginBottom: 'var(--spacing-sm)', fontWeight: 700 }}>Write a Review</h4>
                <form onSubmit={handleSubmitReview}>
                  <div className="form-group">
                    <label className="form-label">Your Name</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Preethi"
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Rating</label>
                    <div className="star-rating-select">
                      {[1, 2, 3, 4, 5].map((num) => (
                        <label key={num}>
                          <input
                            type="radio"
                            name="rating"
                            value={num}
                            checked={rating === num}
                            onChange={() => setRating(num)}
                            style={{ display: 'none' }}
                          />
                          <svg
                            className="star-icon"
                            viewBox="0 0 24 24"
                            style={{
                              width: '28px',
                              height: '28px',
                              cursor: 'pointer',
                              color: num <= rating ? '#f5a623' : 'var(--color-border)',
                              transition: 'transform 0.1s ease',
                            }}
                          >
                            <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                          </svg>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Review Comment</label>
                    <textarea
                      className="form-textarea"
                      placeholder="Share your thoughts about their coffee, vibe, or seating..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      required
                    />
                  </div>

                  <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                    Submit Review
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
