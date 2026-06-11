'use client';

import React from 'react';
import { Cafe } from '../types';

interface CafeCardProps {
  cafe: Cafe;
  isActive: boolean;
  onClick: () => void;
  isBookmarked: boolean;
  onToggleBookmark: (e: React.MouseEvent) => void;
}

export default function CafeCard({
  cafe,
  isActive,
  onClick,
  isBookmarked,
  onToggleBookmark,
}: CafeCardProps) {
  // Convert priceLevel number to string representations ($ to $$$$)
  const renderPrice = (level: number) => {
    if (level <= 0) return '$';
    return '$'.repeat(Math.min(level, 4));
  };

  // Render yellow stars based on rating
  const renderStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const hasHalf = rating % 1 >= 0.4;
    const stars = [];

    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        stars.push(
          <svg key={i} className="star-icon" viewBox="0 0 24 24">
            <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
          </svg>
        );
      } else if (i === fullStars + 1 && hasHalf) {
        stars.push(
          <svg key={i} className="star-icon" viewBox="0 0 24 24" style={{ position: 'relative' }}>
            <defs>
              <linearGradient id={`halfGrad-${cafe.id}`}>
                <stop offset="50%" stopColor="#f5a623" />
                <stop offset="50%" stopColor="var(--color-border)" />
              </linearGradient>
            </defs>
            <path fill={`url(#halfGrad-${cafe.id})`} d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
          </svg>
        );
      } else {
        stars.push(
          <svg key={i} className="star-icon" viewBox="0 0 24 24" style={{ color: 'var(--color-border)' }}>
            <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
          </svg>
        );
      }
    }
    return stars;
  };

  // Fallback image for cafes without proper photos
  const displayImage = cafe.imageUrl || 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?q=80&w=400&auto=format&fit=crop';

  return (
    <div
      onClick={onClick}
      className={`cafe-card ${isActive ? 'active' : ''}`}
    >
      {/* Cafe Image Container */}
      <div className="cafe-card-image">
        <img
          src={displayImage}
          alt={cafe.name}
          loading="lazy"
        />
        {/* Bookmark heart icon overlayed */}
        <button
          onClick={onToggleBookmark}
          style={{
            position: 'absolute',
            top: '8px',
            left: '8px',
            width: '28px',
            height: '28px',
            borderRadius: '50%',
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
            color: isBookmarked ? 'var(--color-danger)' : '#8c716c',
            transition: 'transform 0.2s ease, color 0.2s ease',
            zIndex: 5,
          }}
          title={isBookmarked ? 'Remove Bookmark' : 'Add Bookmark'}
          onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.15)')}
          onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1.0)')}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill={isBookmarked ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
          </svg>
        </button>
      </div>

      {/* Cafe Card Details */}
      <div className="cafe-card-content">
        <div>
          <div className="cafe-card-header">
            <div style={{ minWidth: 0, flex: 1 }}>
              <h3 className="cafe-card-title" title={cafe.name}>{cafe.name}</h3>
              {cafe.vibeMatch !== undefined && (
                <div style={{ marginTop: '2px' }}>
                  <span 
                    className="tag-badge active" 
                    style={{ 
                      backgroundColor: 'var(--color-accent)', 
                      borderColor: 'var(--color-accent)', 
                      color: 'white',
                      fontWeight: 700,
                      fontSize: '0.65rem',
                      padding: '0.1rem 0.4rem',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '2px',
                    }}
                  >
                    ✨ {cafe.vibeMatch}% Match
                  </span>
                </div>
              )}
            </div>
            <span className="status-indicator" style={{ flexShrink: 0 }}>
              <span className={`status-dot ${cafe.isOpen ? 'open' : 'closed'}`} />
              <span style={{ fontSize: '0.65rem', color: 'var(--color-text-light)', textTransform: 'uppercase' }}>
                {cafe.isOpen ? 'Open' : 'Closed'}
              </span>
            </span>
          </div>

          <p className="cafe-card-address" title={cafe.address}>{cafe.address}</p>

          <div className="cafe-card-rating">
            <div style={{ display: 'inline-flex' }}>{renderStars(cafe.rating || 0)}</div>
            <span style={{ fontWeight: 600, color: 'var(--color-text-main)' }}>{cafe.rating ? cafe.rating.toFixed(1) : '0.0'}</span>
            <span>({cafe.reviewCount || 0})</span>
          </div>
        </div>

        <div className="cafe-card-footer">
          {/* Tags list */}
          <div className="cafe-card-tags">
            {cafe.tags.slice(0, 2).map((tag, idx) => (
              <span key={idx} className="tag-badge">
                {tag}
              </span>
            ))}
          </div>

          {/* Pricing indicator */}
          <span
            style={{
              fontSize: '0.8rem',
              fontWeight: 700,
              color: 'var(--color-primary)',
              letterSpacing: '0.05em',
            }}
          >
            {renderPrice(cafe.priceLevel)}
          </span>
        </div>
      </div>
    </div>
  );
}
