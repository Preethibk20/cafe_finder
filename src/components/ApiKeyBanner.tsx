'use client';

import React, { useState } from 'react';

interface ApiKeyBannerProps {
  onSaveApiKey: (key: string) => void;
  hasKey: boolean;
}

export default function ApiKeyBanner({ onSaveApiKey, hasKey }: ApiKeyBannerProps) {
  const [inputValue, setInputValue] = useState('');

  if (hasKey) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onSaveApiKey(inputValue.trim());
    }
  };

  return (
    <div className="api-key-banner">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
        <span>⚠️ Google Maps API Key Required</span>
      </div>
      <p style={{ margin: '0.25rem 0', fontSize: '0.8rem', opacity: 0.9 }}>
        Please enter a valid key to fetch real cafes, use search & display the interactive styled map.
      </p>
      <form onSubmit={handleSubmit} className="api-key-form">
        <input
          type="password"
          placeholder="Paste API Key here..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          className="api-key-input"
          required
        />
        <button type="submit" className="btn btn-secondary" style={{ padding: '0.3rem 1rem', fontSize: '0.8rem' }}>
          Initialize Map
        </button>
      </form>
    </div>
  );
}
