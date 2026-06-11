'use client';

import React, { useState } from 'react';
import { Cafe } from '../types';

interface AddCafeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddCafe: (cafe: Cafe) => void;
  defaultCoordinates: { lat: number; lng: number };
}

export default function AddCafeModal({
  isOpen,
  onClose,
  onAddCafe,
  defaultCoordinates,
}: AddCafeModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [priceLevel, setPriceLevel] = useState(2); // Default $$
  const [imageUrl, setImageUrl] = useState('');
  const [phone, setPhone] = useState('');
  const [website, setWebsite] = useState('');
  const [hoursText, setHoursText] = useState('Monday - Friday: 7 AM - 6 PM, Saturday - Sunday: 8 AM - 5 PM');
  
  // Coordinates defaults
  const [lat, setLat] = useState(defaultCoordinates.lat);
  const [lng, setLng] = useState(defaultCoordinates.lng);

  // Selected tags checklist
  const availableTags = ['WiFi', 'Work-friendly', 'Outdoor Seating', 'Cozy', 'Specialty Brew', 'Quiet', 'Pastries'];
  const [selectedTags, setSelectedTags] = useState<string[]>(['WiFi', 'Cozy']);

  // Sync coords when coordinates change
  React.useEffect(() => {
    if (isOpen) {
      setLat(defaultCoordinates.lat);
      setLng(defaultCoordinates.lng);
    }
  }, [isOpen, defaultCoordinates]);

  if (!isOpen) return null;

  const handleToggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !address.trim()) return;

    // Create a new custom Cafe object
    const newCafe: Cafe = {
      id: `custom-${Date.now()}`, // uniquely identify custom cafes
      name: name.trim(),
      rating: 5.0, // default rating
      reviewCount: 1,
      address: address.trim(),
      imageUrl: imageUrl.trim() || 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=600&auto=format&fit=crop',
      priceLevel: priceLevel,
      tags: selectedTags,
      isOpen: true, // default to open
      description: description.trim() || 'A beautiful local coffee shop.',
      coordinates: {
        lat: Number(lat) || defaultCoordinates.lat,
        lng: Number(lng) || defaultCoordinates.lng,
      },
      phone: phone.trim() || undefined,
      website: website.trim() || undefined,
      hours: hoursText.split(',').map(h => h.trim()).filter(Boolean),
      reviews: [
        {
          id: `review-${Date.now()}`,
          author: 'System Creator',
          rating: 5,
          comment: 'Added this awesome spot to the map!',
          date: new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }),
          isCustom: true,
        }
      ],
      menu: [
        { name: 'House Drip Coffee', price: '$3.00', category: 'Coffee' },
        { name: 'Espresso', price: '$3.25', category: 'Coffee' },
        { name: 'Fresh Pastry of the Day', price: '$4.00', category: 'Pastries' }
      ]
    };

    onAddCafe(newCafe);
    
    // Reset Form
    setName('');
    setDescription('');
    setAddress('');
    setPriceLevel(2);
    setImageUrl('');
    setPhone('');
    setWebsite('');
    setHoursText('Monday - Friday: 7 AM - 6 PM, Saturday - Sunday: 8 AM - 5 PM');
    setSelectedTags(['WiFi', 'Cozy']);

    onClose();
  };

  return (
    <div className="modal-backdrop open" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 style={{ fontSize: '1.25rem' }}>+ Add New Coffee Spot</h2>
          <button
            onClick={onClose}
            className="btn btn-secondary btn-icon"
            style={{ width: '32px', height: '32px' }}
            title="Close modal"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="modal-body">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Cafe Name *</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Artisan Roast House"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Address *</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. 123 Espresso Blvd, Seattle"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)' }}>
              <div className="form-group">
                <label className="form-label">Latitude</label>
                <input
                  type="number"
                  step="any"
                  className="form-input"
                  value={lat}
                  onChange={(e) => setLat(Number(e.target.value))}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Longitude</label>
                <input
                  type="number"
                  step="any"
                  className="form-input"
                  value={lng}
                  onChange={(e) => setLng(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea
                className="form-textarea"
                placeholder="Briefly describe the cafe vibe, seating capacity, or signature coffee..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)' }}>
              <div className="form-group">
                <label className="form-label">Price Level</label>
                <select
                  className="form-select"
                  value={priceLevel}
                  onChange={(e) => setPriceLevel(Number(e.target.value))}
                >
                  <option value={0}>Free / Ultra Cheap</option>
                  <option value={1}>$ (Inexpensive)</option>
                  <option value={2}>$$ (Moderate)</option>
                  <option value={3}>$$$ (Expensive)</option>
                  <option value={4}>$$$$ (Very Expensive)</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Image URL (Optional)</label>
                <input
                  type="url"
                  className="form-input"
                  placeholder="https://unsplash.com/..."
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Hours (separated by commas)</label>
              <input
                type="text"
                className="form-input"
                placeholder="Mon-Fri: 7 AM - 6 PM, Sat-Sun: 8 AM - 5 PM"
                value={hoursText}
                onChange={(e) => setHoursText(e.target.value)}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)' }}>
              <div className="form-group">
                <label className="form-label">Phone (Optional)</label>
                <input
                  type="tel"
                  className="form-input"
                  placeholder="e.g. (206) 555-0143"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Website URL (Optional)</label>
                <input
                  type="url"
                  className="form-input"
                  placeholder="e.g. https://mycafe.com"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Tags / Amenities</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-xs)', marginTop: '4px' }}>
                {availableTags.map((tag) => {
                  const isSel = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => handleToggleTag(tag)}
                      className={`tag-badge ${isSel ? 'active' : ''}`}
                      style={{ cursor: 'pointer', transition: 'all 0.15s ease' }}
                    >
                      {isSel ? '✓ ' : ''}{tag}
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 'var(--spacing-sm)', marginTop: 'var(--spacing-lg)' }}>
              <button
                type="button"
                onClick={onClose}
                className="btn btn-secondary"
                style={{ flex: 1 }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                style={{ flex: 2 }}
              >
                Publish Spot
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
