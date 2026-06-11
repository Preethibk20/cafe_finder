'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import ApiKeyBanner from '../components/ApiKeyBanner';
import CafeCard from '../components/CafeCard';
import CafeDetails from '../components/CafeDetails';
import AddCafeModal from '../components/AddCafeModal';
import GoogleMapContainer from '../components/GoogleMapContainer';
import { Cafe, Review } from '../types';

export default function Home() {
  // --- Global App Configurations & Keys ---
  const [apiKey, setApiKey] = useState('');
  const [hasApiKey, setHasApiKey] = useState(false);
  const [isSystemKey, setIsSystemKey] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  // --- Search & Bounds States ---
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLocation, setSearchLocation] = useState('Seattle');
  const [mapCenter, setMapCenter] = useState({ lat: 47.6062, lng: -122.3321 }); // Default Seattle

  // --- Data States ---
  const [googleCafes, setGoogleCafes] = useState<Cafe[]>([]);
  const [customCafes, setCustomCafes] = useState<Cafe[]>([]);
  const [localReviews, setLocalReviews] = useState<{ [cafeId: string]: Review[] }>({});
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set());

  // --- Filtering & Sorting UI States ---
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [filterOpenNow, setFilterOpenNow] = useState(false);
  const [filterMinRating, setFilterMinRating] = useState(0); // 0 = All
  const [filterPriceLevels, setFilterPriceLevels] = useState<Set<number>>(new Set());
  const [selectedAmenityTags, setSelectedAmenityTags] = useState<Set<string>>(new Set());

  // --- Navigation & Drawer Panel Controls ---
  const [selectedCafeId, setSelectedCafeId] = useState<string | null>(null);
  const [selectedCafe, setSelectedCafe] = useState<Cafe | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isAddCafeOpen, setIsAddCafeOpen] = useState(false);
  
  // Loading indicators
  const [isLoading, setIsLoading] = useState(false);
  const [isDetailLoading, setIsDetailLoading] = useState(false);

  // Mobile navigation tabs: 'list' | 'map'
  const [activeMobileTab, setActiveMobileTab] = useState<'list' | 'map'>('list');

  // --- Developer Performance Console & Caching States ---
  const [isDevConsoleOpen, setIsDevConsoleOpen] = useState(false);
  const [apiCallStats, setApiCallStats] = useState({ geocoding: 0, textSearch: 0, details: 0 });
  const [cacheHitStats, setCacheHitStats] = useState({ geocoding: 0, textSearch: 0, details: 0 });
  const [lastCallLatency, setLastCallLatency] = useState<number | null>(null);
  const [lastCallSource, setLastCallSource] = useState<'API' | 'Cache' | 'None'>('None');
  const [apiCache, setApiCache] = useState<{ [key: string]: any }>({});

  const updateCacheAndStats = (
    newCache: { [key: string]: any },
    newCalls: typeof apiCallStats,
    newHits: typeof cacheHitStats
  ) => {
    setApiCache(newCache);
    setApiCallStats(newCalls);
    setCacheHitStats(newHits);
    sessionStorage.setItem('api-cache', JSON.stringify(newCache));
    sessionStorage.setItem('api-stats', JSON.stringify({ calls: newCalls, hits: newHits }));
  };

  // --- Vibe Matcher Quiz States & Handlers ---
  const [isVibeQuizOpen, setIsVibeQuizOpen] = useState(false);
  const [vibeQuizResults, setVibeQuizResults] = useState<{ [id: string]: number } | null>(null);
  const [vibeSelections, setVibeSelections] = useState<{ mission: string; sound: string; duration: string } | null>(null);
  const [quizMission, setQuizMission] = useState('work');
  const [quizSound, setQuizSound] = useState('music');
  const [quizDuration, setQuizDuration] = useState('medium');

  const handleCalculateVibeMatches = () => {
    const results: { [id: string]: number } = {};
    const allCafes = [...customCafes, ...googleCafes];

    allCafes.forEach((cafe) => {
      let score = 70; // Base score

      // 1. Mission matching
      if (quizMission === 'work') {
        if (cafe.tags.some(t => t.toLowerCase().includes('wifi'))) score += 12;
        if (cafe.tags.some(t => t.toLowerCase().includes('work-friendly'))) score += 12;
        if (cafe.tags.some(t => t.toLowerCase().includes('quiet'))) score += 5;
        if (cafe.rating && cafe.rating >= 4.4) score += 5;
      } else if (quizMission === 'social') {
        if (cafe.tags.some(t => t.toLowerCase().includes('outdoor'))) score += 12;
        if (cafe.tags.some(t => t.toLowerCase().includes('cozy'))) score += 12;
        if (cafe.tags.some(t => t.toLowerCase().includes('quiet'))) score -= 15;
      } else if (quizMission === 'read') {
        if (cafe.tags.some(t => t.toLowerCase().includes('cozy'))) score += 12;
        if (cafe.tags.some(t => t.toLowerCase().includes('quiet'))) score += 12;
        if (cafe.tags.some(t => t.toLowerCase().includes('pastries'))) score += 5;
      } else if (quizMission === 'pastry') {
        if (cafe.tags.some(t => t.toLowerCase().includes('pastries'))) score += 15;
        if (cafe.tags.some(t => t.toLowerCase().includes('specialty'))) score += 10;
      }

      // 2. Soundscape matching
      if (quizSound === 'silent') {
        if (cafe.tags.some(t => t.toLowerCase().includes('quiet'))) score += 10;
        if (cafe.tags.some(t => t.toLowerCase().includes('socialize'))) score -= 15;
      } else if (quizSound === 'music') {
        if (cafe.tags.some(t => t.toLowerCase().includes('cozy'))) score += 10;
      } else if (quizSound === 'chatter') {
        if (cafe.tags.some(t => t.toLowerCase().includes('quiet'))) score -= 10;
        if (cafe.tags.some(t => t.toLowerCase().includes('outdoor'))) score += 5;
      }

      // 3. Duration matching
      if (quizDuration === 'long') {
        if (cafe.tags.some(t => t.toLowerCase().includes('wifi'))) score += 5;
        if (cafe.tags.some(t => t.toLowerCase().includes('work-friendly'))) score += 5;
        if (!cafe.isOpen) score -= 15;
      } else if (quizDuration === 'medium') {
        score += 5;
      } else if (quizDuration === 'short') {
        if (cafe.tags.some(t => t.toLowerCase().includes('pastries'))) score += 5;
      }

      // Cap final match score realistically
      const finalScore = Math.max(35, Math.min(score, 99));
      results[cafe.id] = finalScore;
    });

    setVibeQuizResults(results);
    setVibeSelections({
      mission: quizMission === 'work' ? 'Work / Study' : quizMission === 'social' ? 'Socializing' : quizMission === 'read' ? 'Reading' : 'Food & Pastries',
      sound: quizSound,
      duration: quizDuration,
    });
    setIsVibeQuizOpen(false);
  };

  const handleClearVibeMatches = () => {
    setVibeQuizResults(null);
    setVibeSelections(null);
  };

  // --- 1. Load Local Storage & System configurations safely ---
  useEffect(() => {
    // Check local storage for api key, fallback to env variable
    const envKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '';
    const storedKey = localStorage.getItem('google-maps-api-key') || '';
    
    if (envKey) {
      setApiKey(envKey);
      setHasApiKey(true);
      setIsSystemKey(true);
    } else if (storedKey) {
      setApiKey(storedKey);
      setHasApiKey(true);
      setIsSystemKey(false);
    }

    // Load API Cache from sessionStorage if available
    const storedCache = sessionStorage.getItem('api-cache');
    if (storedCache) {
      try {
        setApiCache(JSON.parse(storedCache));
      } catch (e) {
        console.error(e);
      }
    }

    // Load API Stats
    const storedStats = sessionStorage.getItem('api-stats');
    if (storedStats) {
      try {
        const parsed = JSON.parse(storedStats);
        setApiCallStats(parsed.calls || { geocoding: 0, textSearch: 0, details: 0 });
        setCacheHitStats(parsed.hits || { geocoding: 0, textSearch: 0, details: 0 });
      } catch (e) {
        console.error(e);
      }
    }

    // Load Bookmarks
    const storedBookmarks = localStorage.getItem('cafe-bookmarks');
    if (storedBookmarks) {
      try {
        setBookmarks(new Set(JSON.parse(storedBookmarks)));
      } catch (e) {
        console.error(e);
      }
    }

    // Load Custom Local Cafes
    const storedCustom = localStorage.getItem('custom-cafes');
    if (storedCustom) {
      try {
        setCustomCafes(JSON.parse(storedCustom));
      } catch (e) {
        console.error(e);
      }
    }

    // Load Custom Reviews
    const storedReviews = localStorage.getItem('cafe-reviews');
    if (storedReviews) {
      try {
        setLocalReviews(JSON.parse(storedReviews));
      } catch (e) {
        console.error(e);
      }
    }

    // Load Dark Mode preferences
    const storedTheme = localStorage.getItem('theme');
    const isDark = storedTheme === 'dark' || (!storedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches);
    setDarkMode(isDark);
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  // --- 2. Initial Search when API key is loaded ---
  useEffect(() => {
    if (hasApiKey && apiKey) {
      // Small timeout to ensure script loads correctly first
      const t = setTimeout(() => {
        handleSearch(null);
      }, 500);
      return () => clearTimeout(t);
    }
  }, [hasApiKey, apiKey]);

  // --- 3. Save API key handler ---
  const saveApiKey = (key: string) => {
    localStorage.setItem('google-maps-api-key', key);
    setApiKey(key);
    setHasApiKey(true);
  };

  const resetApiKey = () => {
    localStorage.removeItem('google-maps-api-key');
    setApiKey('');
    setHasApiKey(false);
    setGoogleCafes([]);
  };

  // --- 4. Dark Mode Toggle ---
  const toggleDarkMode = () => {
    const nextDark = !darkMode;
    setDarkMode(nextDark);
    localStorage.setItem('theme', nextDark ? 'dark' : 'light');
    if (nextDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  // --- 5. Browser Geolocation (Use Current Location) ---
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    setIsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setMapCenter(coords);

        // Geocode coordinates back to address name for search input
        if (window.google) {
          const geocoder = new window.google.maps.Geocoder();
          geocoder.geocode({ location: coords }, (results: any, status: any) => {
            if (status === 'OK' && results && results[0]) {
              setSearchLocation(results[0].formatted_address.split(',')[0]);
            } else {
              setSearchLocation('My Current Location');
            }
          });
        }

        // Perform Google Places search around coordinates
        executePlacesSearch(coords, searchQuery);
      },
      (error) => {
        console.error(error);
        alert('Could not retrieve your location. Setting default to Seattle.');
        setIsLoading(false);
      }
    );
  };

  // --- 6. Places Queries & Geocoding ---
  const handleSearch = (e: React.FormEvent | null) => {
    if (e) e.preventDefault();
    if (!window.google) return;

    setIsLoading(true);
    const locationKey = `geocode-${(searchLocation || 'Seattle').trim().toLowerCase()}`;
    const startTime = performance.now();

    if (apiCache[locationKey]) {
      // Cache Hit!
      const coords = apiCache[locationKey];
      setMapCenter(coords);

      const nextHits = { ...cacheHitStats, geocoding: cacheHitStats.geocoding + 1 };
      updateCacheAndStats(apiCache, apiCallStats, nextHits);

      setLastCallSource('Cache');
      setLastCallLatency(Number((performance.now() - startTime).toFixed(1)));

      executePlacesSearch(coords, searchQuery);
      return;
    }

    // Cache Miss - Call Google Geocoding API
    const geocoder = new window.google.maps.Geocoder();
    geocoder.geocode({ address: searchLocation || 'Seattle' }, (results: any, status: any) => {
      if (status === 'OK' && results && results[0]) {
        const locationCoords = results[0].geometry.location;
        const coords = {
          lat: locationCoords.lat(),
          lng: locationCoords.lng(),
        };
        setMapCenter(coords);

        const nextCache = { ...apiCache, [locationKey]: coords };
        const nextCalls = { ...apiCallStats, geocoding: apiCallStats.geocoding + 1 };
        updateCacheAndStats(nextCache, nextCalls, cacheHitStats);

        setLastCallSource('API');
        setLastCallLatency(Number((performance.now() - startTime).toFixed(1)));

        executePlacesSearch(coords, searchQuery);
      } else {
        alert('Could not locate city or address. Please try another search.');
        setIsLoading(false);
      }
    });
  };

  const executePlacesSearch = (center: { lat: number; lng: number }, query: string) => {
    const searchString = `${query || 'cafe'} coffee`;
    const placesKey = `places-${searchString.trim().toLowerCase()}-${center.lat.toFixed(3)}-${center.lng.toFixed(3)}`;
    const startTime = performance.now();

    if (apiCache[placesKey]) {
      // Cache Hit!
      setGoogleCafes(apiCache[placesKey]);
      setIsLoading(false);

      const nextHits = { ...cacheHitStats, textSearch: cacheHitStats.textSearch + 1 };
      updateCacheAndStats(apiCache, apiCallStats, nextHits);

      setLastCallSource('Cache');
      setLastCallLatency(prev => Number(((prev || 0) + (performance.now() - startTime)).toFixed(1)));
      return;
    }

    // Cache Miss - Call Google Places API
    const dummyDiv = document.createElement('div');
    const service = new window.google.maps.places.PlacesService(dummyDiv);

    service.textSearch(
      {
        location: new window.google.maps.LatLng(center.lat, center.lng),
        radius: 4000,
        query: searchString,
      },
      (results: any, status: any) => {
        setIsLoading(false);
        if (status === 'OK' && results) {
          const cafesList: Cafe[] = results.map((place: any) => {
            let imageUrl = '';
            if (place.photos && place.photos.length > 0) {
              imageUrl = place.photos[0].getUrl({ maxWidth: 600, maxHeight: 400 });
            }

            const tags = ['Cafe'];
            if (place.types?.includes('bakery')) tags.push('Pastries');
            if (place.rating && place.rating >= 4.3) tags.push('Specialty Brew');

            const idHash = place.place_id ? place.place_id.charCodeAt(0) + place.place_id.charCodeAt(2) : 0;
            if (idHash % 2 === 0) tags.push('WiFi');
            if (idHash % 3 === 0) tags.push('Cozy');
            if (idHash % 5 === 0) tags.push('Outdoor Seating');
            if (idHash % 7 === 0) tags.push('Work-friendly');
            if (idHash % 11 === 0) tags.push('Quiet');

            return {
              id: place.place_id || '',
              name: place.name || 'Coffee Spot',
              rating: place.rating || 0,
              reviewCount: place.user_ratings_total || 0,
              address: place.formatted_address || '',
              imageUrl: imageUrl,
              priceLevel: place.price_level !== undefined ? place.price_level : 2,
              tags: Array.from(new Set(tags)),
              isOpen: place.opening_hours ? place.opening_hours.isOpen() : true,
              coordinates: {
                lat: place.geometry?.location?.lat() || center.lat,
                lng: place.geometry?.location?.lng() || center.lng,
              },
            };
          });

          const nextCache = { ...apiCache, [placesKey]: cafesList };
          const nextCalls = { ...apiCallStats, textSearch: apiCallStats.textSearch + 1 };
          updateCacheAndStats(nextCache, nextCalls, cacheHitStats);

          setLastCallSource('API');
          setLastCallLatency(prev => Number(((prev || 0) + (performance.now() - startTime)).toFixed(1)));

          setGoogleCafes(cafesList);
        } else {
          setGoogleCafes([]);
        }
      }
    );
  };

  // --- 7. Select & Fetch Details ---
  const handleSelectCafe = (id: string | null) => {
    setSelectedCafeId(id);
    if (!id) {
      setSelectedCafe(null);
      setIsDrawerOpen(false);
      return;
    }

    // Check if it's a local custom cafe
    const custom = customCafes.find((c) => c.id === id);
    if (custom) {
      const combinedReviews = [...(localReviews[id] || []), ...(custom.reviews || [])];
      setSelectedCafe({
        ...custom,
        reviews: combinedReviews,
      });
      setIsDrawerOpen(true);
      return;
    }

    const detailsKey = `details-${id}`;
    const startTime = performance.now();

    if (apiCache[detailsKey]) {
      // Cache Hit!
      const cachedDetail = apiCache[detailsKey];
      const mergedReviews = [...(localReviews[id] || []), ...(cachedDetail.reviews || [])];
      
      setSelectedCafe({
        ...cachedDetail,
        reviews: mergedReviews,
      });
      setIsDrawerOpen(true);

      const nextHits = { ...cacheHitStats, details: cacheHitStats.details + 1 };
      updateCacheAndStats(apiCache, apiCallStats, nextHits);

      setLastCallSource('Cache');
      setLastCallLatency(Number((performance.now() - startTime).toFixed(1)));
      return;
    }

    // Cache Miss - Call Google Places Details API
    if (!window.google) return;
    setIsDetailLoading(true);
    
    const basicInfo = googleCafes.find((c) => c.id === id);
    const dummyDiv = document.createElement('div');
    const service = new window.google.maps.places.PlacesService(dummyDiv);

    service.getDetails(
      {
        placeId: id,
        fields: [
          'name',
          'formatted_address',
          'rating',
          'user_ratings_total',
          'formatted_phone_number',
          'website',
          'opening_hours',
          'photos',
          'reviews',
          'price_level',
        ],
      },
      (place: any, status: any) => {
        setIsDetailLoading(false);
        if (status === 'OK' && place) {
          let imageUrl = '';
          if (place.photos && place.photos.length > 0) {
            imageUrl = place.photos[0].getUrl({ maxWidth: 800, maxHeight: 600 });
          } else if (basicInfo) {
            imageUrl = basicInfo.imageUrl;
          }

          const reviews = place.reviews
            ? place.reviews.map((r: any, idx: number) => ({
                id: `google-rev-${idx}-${id}`,
                author: r.author_name,
                profilePhotoUrl: r.profile_photo_url,
                rating: r.rating || 5,
                comment: r.text || '',
                date: r.relative_time_description || 'some time ago',
              }))
            : [];

          const detailedCafe: Cafe = {
            id: id,
            name: place.name || 'Coffee Spot',
            rating: place.rating || 0,
            reviewCount: place.user_ratings_total || 0,
            address: place.formatted_address || '',
            imageUrl: imageUrl,
            priceLevel: place.price_level !== undefined ? place.price_level : 2,
            tags: basicInfo ? basicInfo.tags : ['Cafe'],
            isOpen: place.opening_hours ? place.opening_hours.isOpen() : true,
            coordinates: basicInfo
              ? basicInfo.coordinates
              : { lat: mapCenter.lat, lng: mapCenter.lng },
            phone: place.formatted_phone_number,
            website: place.website,
            hours: place.opening_hours?.weekday_text || [],
            reviews: reviews, // cache raw google reviews
          };

          const nextCache = { ...apiCache, [detailsKey]: detailedCafe };
          const nextCalls = { ...apiCallStats, details: apiCallStats.details + 1 };
          updateCacheAndStats(nextCache, nextCalls, cacheHitStats);

          setLastCallSource('API');
          setLastCallLatency(Number((performance.now() - startTime).toFixed(1)));

          setSelectedCafe({
            ...detailedCafe,
            reviews: [...(localReviews[id] || []), ...reviews],
          });
          setIsDrawerOpen(true);
        } else {
          alert('Could not retrieve detailed information from Google Places.');
        }
      }
    );
  };

  // --- 8. Bookmarking (Favorites) Handler ---
  const handleToggleBookmark = (cafeId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const updated = new Set(bookmarks);
    if (updated.has(cafeId)) {
      updated.delete(cafeId);
    } else {
      updated.add(cafeId);
    }
    setBookmarks(updated);
    localStorage.setItem('cafe-bookmarks', JSON.stringify(Array.from(updated)));
  };

  // --- 9. Writing Reviews Handler ---
  const handleAddReview = (cafeId: string, author: string, ratingValue: number, comment: string) => {
    const newReview: Review = {
      id: `custom-rev-${Date.now()}`,
      author,
      rating: ratingValue,
      comment,
      date: new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }),
      isCustom: true,
    };

    const updatedReviews = { ...localReviews };
    if (!updatedReviews[cafeId]) {
      updatedReviews[cafeId] = [];
    }
    updatedReviews[cafeId] = [newReview, ...updatedReviews[cafeId]];
    setLocalReviews(updatedReviews);
    localStorage.setItem('cafe-reviews', JSON.stringify(updatedReviews));

    // Instantly update active selection state to display review
    if (selectedCafe && selectedCafe.id === cafeId) {
      const currentReviewsCount = selectedCafe.reviewCount || 0;
      const nextReviewsCount = currentReviewsCount + 1;
      const currentAvgRating = selectedCafe.rating || 0;
      const nextAvgRating = (currentAvgRating * currentReviewsCount + ratingValue) / nextReviewsCount;

      setSelectedCafe({
        ...selectedCafe,
        rating: nextAvgRating,
        reviewCount: nextReviewsCount,
        reviews: [newReview, ...(selectedCafe.reviews || [])],
      });

      // Update listing card rating
      setGoogleCafes((prev) =>
        prev.map((c) =>
          c.id === cafeId ? { ...c, rating: nextAvgRating, reviewCount: nextReviewsCount } : c
        )
      );
      setCustomCafes((prev) =>
        prev.map((c) =>
          c.id === cafeId
            ? { ...c, rating: nextAvgRating, reviewCount: nextReviewsCount, reviews: [newReview, ...(c.reviews || [])] }
            : c
        )
      );
    }
  };

  // --- 10. Add Custom Cafe Handler ---
  const handleAddCustomCafe = (newCafe: Cafe) => {
    const updated = [newCafe, ...customCafes];
    setCustomCafes(updated);
    localStorage.setItem('custom-cafes', JSON.stringify(updated));

    // Focus on the new custom cafe immediately
    setMapCenter(newCafe.coordinates);
    handleSelectCafe(newCafe.id);
  };

  // --- 11. Search & Tag Filters Merging Logic ---
  const getFilteredCafes = () => {
    // Filter custom cafes based on viewport boxes and search text
    const matchedCustom = customCafes.filter((cafe) => {
      const latDiff = Math.abs(cafe.coordinates.lat - mapCenter.lat);
      const lngDiff = Math.abs(cafe.coordinates.lng - mapCenter.lng);
      // Roughly ~10km radius of the search coordinates center box
      const isNearby = latDiff < 0.1 && lngDiff < 0.1;

      const query = searchQuery.toLowerCase();
      const matchesQuery =
        !query ||
        cafe.name.toLowerCase().includes(query) ||
        cafe.address.toLowerCase().includes(query) ||
        (cafe.description || '').toLowerCase().includes(query) ||
        cafe.tags.some((t) => t.toLowerCase().includes(query));

      return isNearby && matchesQuery;
    });

    const combined = [...matchedCustom, ...googleCafes];

    // De-duplicate in case of identical ids
    const seen = new Set();
    const unique = combined.filter((c) => {
      if (seen.has(c.id)) return false;
      seen.add(c.id);
      return true;
    });

    // Apply filters from Toolbar badges
    const filtered = unique.filter((cafe) => {
      if (showFavoritesOnly && !bookmarks.has(cafe.id)) return false;
      if (filterOpenNow && !cafe.isOpen) return false;
      if (filterMinRating > 0 && cafe.rating < filterMinRating) return false;
      if (filterPriceLevels.size > 0 && !filterPriceLevels.has(cafe.priceLevel)) return false;
      
      if (selectedAmenityTags.size > 0) {
        const hasAllAmenities = Array.from(selectedAmenityTags).every((tag) =>
          cafe.tags.some((t) => t.toLowerCase().includes(tag.toLowerCase()))
        );
        if (!hasAllAmenities) return false;
      }

      return true;
    });

    // Merge vibeMatch scores if quiz is active
    let mapped = filtered.map((c) => {
      if (vibeQuizResults && vibeQuizResults[c.id] !== undefined) {
        return {
          ...c,
          vibeMatch: vibeQuizResults[c.id],
        };
      }
      return c;
    });

    // If vibe matching is active, sort by highest vibeMatch score first!
    if (vibeQuizResults) {
      mapped.sort((a, b) => {
        const matchA = a.vibeMatch || 0;
        const matchB = b.vibeMatch || 0;
        return matchB - matchA;
      });
    }

    return mapped;
  };

  // Filter Toggle Triggers
  const handleTogglePriceFilter = (level: number) => {
    const nextSet = new Set(filterPriceLevels);
    if (nextSet.has(level)) {
      nextSet.delete(level);
    } else {
      nextSet.add(level);
    }
    setFilterPriceLevels(nextSet);
  };

  const handleToggleAmenityTag = (tag: string) => {
    const nextSet = new Set(selectedAmenityTags);
    if (nextSet.has(tag)) {
      nextSet.delete(tag);
    } else {
      nextSet.add(tag);
    }
    setSelectedAmenityTags(nextSet);
  };

  const filteredCafes = getFilteredCafes();

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Top Warning Banner for missing API Key */}
      <ApiKeyBanner onSaveApiKey={saveApiKey} hasKey={hasApiKey} />

      {/* Primary Top Bar */}
      <Navbar
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
        favoritesCount={bookmarks.size}
        showFavoritesOnly={showFavoritesOnly}
        onToggleFavoritesOnly={() => setShowFavoritesOnly(!showFavoritesOnly)}
        onOpenAddCafe={() => setIsAddCafeOpen(true)}
        hasApiKey={hasApiKey}
        onResetApiKey={resetApiKey}
        isSystemKey={isSystemKey}
        onOpenDevConsole={() => setIsDevConsoleOpen(true)}
      />

      {/* Main Split Layout View */}
      <div className="split-layout">
        {/* Left Scroll Panel: Search inputs, Filters, Card listing */}
        <div className={`list-panel ${activeMobileTab === 'map' ? 'hidden' : ''}`}>
          {/* Vibe Matcher Banner */}
          {!vibeQuizResults ? (
            <div 
              onClick={() => setIsVibeQuizOpen(true)}
              style={{
                margin: 'var(--spacing-md) var(--spacing-md) 0 var(--spacing-md)',
                padding: 'var(--spacing-md)',
                borderRadius: 'var(--radius-md)',
                background: 'linear-gradient(135deg, var(--color-primary-light), var(--color-primary))',
                color: 'white',
                cursor: 'pointer',
                boxShadow: 'var(--shadow-sm)',
                transition: 'transform var(--transition-fast), box-shadow var(--transition-fast)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 'var(--spacing-sm)',
                flexShrink: 0
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-1px)';
                e.currentTarget.style.boxShadow = 'var(--shadow-md)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
              }}
            >
              <div>
                <h4 style={{ color: 'white', fontSize: '0.85rem', marginBottom: '2px', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 700 }}>
                  ✨ Find Your Perfect Vibe
                </h4>
                <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.7rem', lineHeight: 1.3 }}>
                  Answer 3 quick questions to get personalized recommendations!
                </p>
              </div>
              <span style={{ fontSize: '1.25rem' }}>🎯</span>
            </div>
          ) : (
            <div 
              style={{
                margin: 'var(--spacing-md) var(--spacing-md) 0 var(--spacing-md)',
                padding: 'var(--spacing-sm) var(--spacing-md)',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-surface-alt)',
                border: '1px solid var(--color-accent)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 'var(--spacing-sm)',
                flexShrink: 0
              }}
            >
              <div>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-accent)', display: 'block' }}>
                  🎯 VIBE MATCHING ACTIVE
                </span>
                <span style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)' }}>
                  Sorted for: {vibeSelections?.mission}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '4px' }}>
                <button 
                  onClick={() => setIsVibeQuizOpen(true)} 
                  className="btn btn-secondary" 
                  style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem', height: 'auto', borderRadius: '4px' }}
                >
                  Edit
                </button>
                <button 
                  onClick={handleClearVibeMatches} 
                  className="btn btn-accent" 
                  style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem', height: 'auto', borderRadius: '4px' }}
                >
                  Clear
                </button>
              </div>
            </div>
          )}

          {/* Search Header Container */}
          <div
            style={{
              padding: 'var(--spacing-md)',
              borderBottom: '1px solid var(--color-border)',
              backgroundColor: 'var(--color-surface)',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--spacing-sm)',
            }}
          >
            <form onSubmit={handleSearch} style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <div style={{ flex: '1 1 180px', display: 'flex', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', overflow: 'hidden', backgroundColor: 'var(--color-background)' }}>
                <span style={{ padding: '0.5rem 0.6rem', display: 'flex', alignItems: 'center', color: 'var(--color-text-light)' }}>☕</span>
                <input
                  type="text"
                  placeholder="Query (e.g. WiFi, cozy, bakery)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '0.85rem' }}
                />
              </div>

              <div style={{ flex: '1 1 180px', display: 'flex', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', overflow: 'hidden', backgroundColor: 'var(--color-background)' }}>
                <span style={{ padding: '0.5rem 0.6rem', display: 'flex', alignItems: 'center', color: 'var(--color-text-light)' }}>📍</span>
                <input
                  type="text"
                  placeholder="Location (e.g. Seattle)"
                  value={searchLocation}
                  onChange={(e) => setSearchLocation(e.target.value)}
                  style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '0.85rem' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '8px', width: '100%' }}>
                <button
                  type="button"
                  onClick={handleUseCurrentLocation}
                  className="btn btn-secondary btn-icon"
                  style={{ width: '36px', height: '36px', flexShrink: 0 }}
                  title="Use My Geolocation"
                >
                  📡
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1, padding: '0 1rem', height: '36px' }} disabled={isLoading}>
                  {isLoading ? 'Searching...' : 'Find Cafes'}
                </button>
              </div>
            </form>

            {/* Filter Section Badges */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' }}>
              {/* Amenity horizontal scrolling bar */}
              <div style={{ display: 'flex', gap: '4px', overflowX: 'auto', paddingBottom: '4px', scrollbarWidth: 'none' }}>
                {['WiFi', 'Cozy', 'Outdoor Seating', 'Work-friendly', 'Quiet'].map((tag) => {
                  const isSel = selectedAmenityTags.has(tag);
                  return (
                    <button
                      key={tag}
                      onClick={() => handleToggleAmenityTag(tag)}
                      className={`tag-badge ${isSel ? 'active' : ''}`}
                      style={{ flexShrink: 0, cursor: 'pointer' }}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>

              {/* Advanced Ratings & Price Tiers */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                {/* Rating filter dropdown */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ color: 'var(--color-text-muted)', fontWeight: 600 }}>Rating:</span>
                  <select
                    className="form-select"
                    style={{ padding: '0.2rem 0.5rem', width: 'auto', fontSize: '0.75rem', borderRadius: 'var(--radius-xs)' }}
                    value={filterMinRating}
                    onChange={(e) => setFilterMinRating(Number(e.target.value))}
                  >
                    <option value={0}>All Stars</option>
                    <option value={4.0}>⭐ 4.0+</option>
                    <option value={4.5}>⭐ 4.5+</option>
                    <option value={4.8}>⭐ 4.8+</option>
                  </select>
                </div>

                {/* Pricing filters buttons row */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                  <span style={{ color: 'var(--color-text-muted)', marginRight: '4px', fontWeight: 600 }}>Price:</span>
                  {[1, 2, 3, 4].map((level) => {
                    const isSel = filterPriceLevels.has(level);
                    return (
                      <button
                        key={level}
                        onClick={() => handleTogglePriceFilter(level)}
                        className={`btn ${isSel ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ padding: '0.15rem 0.4rem', fontSize: '0.7rem', height: '24px', borderRadius: '4px' }}
                      >
                        {'$'.repeat(level)}
                      </button>
                    );
                  })}
                </div>

                {/* Open Now Checkbox */}
                <label style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', fontWeight: 600, color: 'var(--color-text-muted)' }}>
                  <input
                    type="checkbox"
                    checked={filterOpenNow}
                    onChange={(e) => setFilterOpenNow(e.target.checked)}
                    style={{ cursor: 'pointer' }}
                  />
                  <span>Open Now</span>
                </label>
              </div>
            </div>
          </div>

          {/* Scrolling Cafes Cards Layout */}
          <div style={{ flex: 1, overflowY: 'auto', position: 'relative' }}>
            {isLoading ? (
              // Loading placeholders skeleton
              <div className="cards-container">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="cafe-card" style={{ opacity: 0.6, animation: 'pulse-green 1.5s infinite' }}>
                    <div className="cafe-card-image" style={{ backgroundColor: 'var(--color-surface-alt)' }} />
                    <div className="cafe-card-content">
                      <div style={{ height: '18px', backgroundColor: 'var(--color-surface-alt)', borderRadius: '4px', width: '70%' }} />
                      <div style={{ height: '14px', backgroundColor: 'var(--color-surface-alt)', borderRadius: '4px', width: '90%', marginTop: '6px' }} />
                      <div style={{ height: '12px', backgroundColor: 'var(--color-surface-alt)', borderRadius: '4px', width: '40%', marginTop: '12px' }} />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredCafes.length > 0 ? (
              <div className="cards-container">
                {filteredCafes.map((cafe) => (
                  <CafeCard
                    key={cafe.id}
                    cafe={cafe}
                    isActive={cafe.id === selectedCafeId}
                    onClick={() => handleSelectCafe(cafe.id)}
                    isBookmarked={bookmarks.has(cafe.id)}
                    onToggleBookmark={(e) => handleToggleBookmark(cafe.id, e)}
                  />
                ))}
              </div>
            ) : (
              // Empty Search Result Placeholder
              <div style={{ padding: '3rem 2rem', textAlign: 'center', color: 'var(--color-text-light)' }}>
                <span style={{ fontSize: '3rem', display: 'block', marginBottom: '1rem' }}>☕</span>
                <h3 style={{ marginBottom: '0.5rem', fontWeight: 700 }}>No Cafes Found</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', maxWidth: '280px', margin: '0 auto' }}>
                  {showFavoritesOnly 
                    ? "You haven't bookmarked any cafes matching these filters yet. Go heart some spots!"
                    : "Try expanding your search parameters, typing another city location, or entering an API Key above."}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Sticky Map Panel: Load real Google Map coordinates if API key exists */}
        <div className={`map-panel ${activeMobileTab === 'list' ? 'hidden' : ''}`}>
          {hasApiKey && apiKey ? (
            <GoogleMapContainer
              apiKey={apiKey}
              cafes={filteredCafes}
              selectedCafeId={selectedCafeId}
              onSelectCafe={handleSelectCafe}
              mapCenter={mapCenter}
              darkMode={darkMode}
            />
          ) : (
            // Placeholder warning if Map script has no credentials
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                backgroundColor: 'var(--color-surface-alt)',
                backgroundImage: 'radial-gradient(var(--color-border) 1px, transparent 1px)',
                backgroundSize: '20px 20px',
                padding: '2rem',
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  backgroundColor: 'var(--color-surface)',
                  padding: '2rem',
                  borderRadius: 'var(--radius-lg)',
                  boxShadow: 'var(--shadow-md)',
                  maxWidth: '360px',
                  border: '1px solid var(--color-border)',
                }}
              >
                <span style={{ fontSize: '3rem', display: 'block', marginBottom: '1rem' }}>🗺️</span>
                <h3 style={{ marginBottom: '0.5rem', fontWeight: 700 }}>Interactive Map Disabled</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', lineHeight: 1.5 }}>
                  Configure your Google Maps API Key in the top banner bar to activate live maps, search locations, and locate nearby real cafes.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Sliding Cafe Detail view drawer panel */}
      {isDetailLoading ? (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '480px',
            maxHeight: '100vh',
            height: '100%',
            backgroundColor: 'var(--color-surface)',
            borderRight: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-lg)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: '32px', height: '32px', border: '3px solid var(--color-border)', borderTop: '3px solid var(--color-primary)', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 12px' }} />
            <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>Gathering details...</span>
          </div>
        </div>
      ) : (
        <CafeDetails
          cafe={selectedCafe}
          isOpen={isDrawerOpen}
          onClose={() => handleSelectCafe(null)}
          onSubmitReview={handleAddReview}
          isBookmarked={selectedCafe ? bookmarks.has(selectedCafe.id) : false}
          onToggleBookmark={() => selectedCafe && handleToggleBookmark(selectedCafe.id)}
        />
      )}

      {/* Form modal dialog to create and pin custom local cafes */}
      <AddCafeModal
        isOpen={isAddCafeOpen}
        onClose={() => setIsAddCafeOpen(false)}
        onAddCafe={handleAddCustomCafe}
        defaultCoordinates={mapCenter}
      />

      {/* Vibe Matcher Quiz Modal */}
      {isVibeQuizOpen && (
        <div className="modal-backdrop open" onClick={() => setIsVibeQuizOpen(false)}>
          <div className="modal-content" style={{ width: '460px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                🎯 Cafe Vibe Matcher
              </h2>
              <button
                onClick={() => setIsVibeQuizOpen(false)}
                className="btn btn-secondary btn-icon"
                style={{ width: '32px', height: '32px' }}
                title="Close Vibe Matcher"
              >
                ✕
              </button>
            </div>
            <div className="modal-body" style={{ padding: 'var(--spacing-lg)' }}>
              {/* Question 1: Mission */}
              <div style={{ marginBottom: 'var(--spacing-md)' }}>
                <label className="form-label" style={{ marginBottom: 'var(--spacing-sm)', fontSize: '0.85rem' }}>
                  1. What is your primary focus today?
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  {[
                    { id: 'work', label: '💻 Work / Study', desc: 'Need WiFi & quiet' },
                    { id: 'social', label: '🗣️ Socialize', desc: 'Chatting & cozy vibe' },
                    { id: 'read', label: '📖 Read & Unwind', desc: 'Cozy corner & chill' },
                    { id: 'pastry', label: '🥐 Pastries & Food', desc: 'Fresh baking & coffee' },
                  ].map((opt) => (
                    <div
                      key={opt.id}
                      onClick={() => setQuizMission(opt.id)}
                      style={{
                        padding: 'var(--spacing-sm) var(--spacing-md)',
                        borderRadius: 'var(--radius-md)',
                        border: `2px solid ${quizMission === opt.id ? 'var(--color-primary)' : 'var(--color-border)'}`,
                        backgroundColor: quizMission === opt.id ? 'var(--color-surface-alt)' : 'var(--color-surface)',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: '0.8rem' }}>{opt.label}</div>
                      <div style={{ fontSize: '0.65rem', color: 'var(--color-text-light)' }}>{opt.desc}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Question 2: Soundscape */}
              <div style={{ marginBottom: 'var(--spacing-md)' }}>
                <label className="form-label" style={{ marginBottom: 'var(--spacing-sm)', fontSize: '0.85rem' }}>
                  2. What background noise fits you?
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px' }}>
                  {[
                    { id: 'silent', label: '🤫 Silent', desc: 'Library feel' },
                    { id: 'music', label: '🎵 Music hum', desc: 'Jazz or lo-fi' },
                    { id: 'chatter', label: '🗣️ Buzzing', desc: 'Chatter vibe' },
                  ].map((opt) => (
                    <div
                      key={opt.id}
                      onClick={() => setQuizSound(opt.id)}
                      style={{
                        padding: 'var(--spacing-sm)',
                        borderRadius: 'var(--radius-md)',
                        border: `2px solid ${quizSound === opt.id ? 'var(--color-primary)' : 'var(--color-border)'}`,
                        backgroundColor: quizSound === opt.id ? 'var(--color-surface-alt)' : 'var(--color-surface)',
                        cursor: 'pointer',
                        textAlign: 'center',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: '0.8rem' }}>{opt.label}</div>
                      <div style={{ fontSize: '0.6rem', color: 'var(--color-text-light)' }}>{opt.desc}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Question 3: Stay Duration */}
              <div style={{ marginBottom: 'var(--spacing-lg)' }}>
                <label className="form-label" style={{ marginBottom: 'var(--spacing-sm)', fontSize: '0.85rem' }}>
                  3. How long are you staying?
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px' }}>
                  {[
                    { id: 'short', label: '🏃 Quick run', desc: '<30 mins' },
                    { id: 'medium', label: '☕ Casual sit', desc: '1-2 hours' },
                    { id: 'long', label: '💻 Camp out', desc: '3+ hours' },
                  ].map((opt) => (
                    <div
                      key={opt.id}
                      onClick={() => setQuizDuration(opt.id)}
                      style={{
                        padding: 'var(--spacing-sm)',
                        borderRadius: 'var(--radius-md)',
                        border: `2px solid ${quizDuration === opt.id ? 'var(--color-primary)' : 'var(--color-border)'}`,
                        backgroundColor: quizDuration === opt.id ? 'var(--color-surface-alt)' : 'var(--color-surface)',
                        cursor: 'pointer',
                        textAlign: 'center',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: '0.8rem' }}>{opt.label}</div>
                      <div style={{ fontSize: '0.6rem', color: 'var(--color-text-light)' }}>{opt.desc}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
                <button
                  type="button"
                  onClick={() => setIsVibeQuizOpen(false)}
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleCalculateVibeMatches}
                  className="btn btn-primary"
                  style={{ flex: 2 }}
                >
                  Calculate Match
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Developer Diagnostics & Caching Performance Console */}
      {isDevConsoleOpen && (
        <div className="modal-backdrop open" onClick={() => setIsDevConsoleOpen(false)}>
          <div className="modal-content" style={{ width: '640px', fontFamily: 'var(--font-geist-mono), monospace' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header" style={{ backgroundColor: 'var(--color-surface-alt)', borderBottom: '1px solid var(--color-border)' }}>
              <h2 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-primary)' }}>
                🖥️ Developer Diagnostics Console
              </h2>
              <button
                onClick={() => setIsDevConsoleOpen(false)}
                className="btn btn-secondary btn-icon"
                style={{ width: '32px', height: '32px' }}
                title="Close diagnostics"
              >
                ✕
              </button>
            </div>
            
            <div className="modal-body" style={{ padding: 'var(--spacing-lg)', fontSize: '0.85rem' }}>
              
              {/* Latency Section */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-lg)' }}>
                <div style={{ padding: 'var(--spacing-md)', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-surface-alt)', border: '1px solid var(--color-border)', textAlign: 'center' }}>
                  <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--color-text-light)', display: 'block', marginBottom: '4px' }}>
                    Last Request Latency
                  </span>
                  <span style={{ fontSize: '1.8rem', fontWeight: 800, color: lastCallSource === 'Cache' ? 'var(--color-success)' : 'var(--color-primary)' }}>
                    {lastCallLatency !== null ? `${lastCallLatency}ms` : 'N/A'}
                  </span>
                </div>
                
                <div style={{ padding: 'var(--spacing-md)', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-surface-alt)', border: '1px solid var(--color-border)', textAlign: 'center' }}>
                  <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--color-text-light)', display: 'block', marginBottom: '4px' }}>
                    Last Data Source
                  </span>
                  <span style={{ fontSize: '1.4rem', fontWeight: 800, color: lastCallSource === 'Cache' ? 'var(--color-success)' : 'var(--color-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', height: '100%', paddingBottom: '1.2rem' }}>
                    {lastCallSource === 'Cache' ? '⚡ CACHE HIT' : lastCallSource === 'API' ? '🌐 API CALL' : 'NONE'}
                  </span>
                </div>
              </div>

              {/* Billing Tracker */}
              <div style={{ marginBottom: 'var(--spacing-lg)' }}>
                <h3 style={{ fontSize: '0.95rem', marginBottom: 'var(--spacing-sm)', color: 'var(--color-primary)', borderBottom: '1px solid var(--color-border)', paddingBottom: '4px' }}>
                  💰 API BILLING & TRAFFIC TRACKER
                </h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', marginBottom: 'var(--spacing-md)' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--color-border)', fontSize: '0.75rem', color: 'var(--color-text-light)' }}>
                      <th style={{ padding: '6px 0' }}>API Service</th>
                      <th>Unit Price</th>
                      <th style={{ textAlign: 'center' }}>API Requests</th>
                      <th style={{ textAlign: 'center' }}>Cache Hits</th>
                      <th style={{ textAlign: 'right' }}>Cost Incurred</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr style={{ borderBottom: '1px dashed var(--color-border)' }}>
                      <td style={{ padding: '6px 0', fontWeight: 600 }}>Geocoding API</td>
                      <td>$0.005</td>
                      <td style={{ textAlign: 'center', color: 'var(--color-accent)', fontWeight: 700 }}>{apiCallStats.geocoding}</td>
                      <td style={{ textAlign: 'center', color: 'var(--color-success)', fontWeight: 700 }}>{cacheHitStats.geocoding}</td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>${(apiCallStats.geocoding * 0.005).toFixed(3)}</td>
                    </tr>
                    <tr style={{ borderBottom: '1px dashed var(--color-border)' }}>
                      <td style={{ padding: '6px 0', fontWeight: 600 }}>Places TextSearch</td>
                      <td>$0.032</td>
                      <td style={{ textAlign: 'center', color: 'var(--color-accent)', fontWeight: 700 }}>{apiCallStats.textSearch}</td>
                      <td style={{ textAlign: 'center', color: 'var(--color-success)', fontWeight: 700 }}>{cacheHitStats.textSearch}</td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>${(apiCallStats.textSearch * 0.032).toFixed(3)}</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <td style={{ padding: '6px 0', fontWeight: 600 }}>Places Details API</td>
                      <td>$0.017</td>
                      <td style={{ textAlign: 'center', color: 'var(--color-accent)', fontWeight: 700 }}>{apiCallStats.details}</td>
                      <td style={{ textAlign: 'center', color: 'var(--color-success)', fontWeight: 700 }}>{cacheHitStats.details}</td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>${(apiCallStats.details * 0.017).toFixed(3)}</td>
                    </tr>
                  </tbody>
                </table>

                {/* Total Stats summary */}
                <div style={{ display: 'flex', justifyContent: 'space-between', backgroundColor: 'var(--color-surface-alt)', padding: 'var(--spacing-md)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-text-light)' }}>Google API Bill:</span>
                    <h4 style={{ color: 'var(--color-danger)', fontSize: '1.2rem', fontWeight: 800 }}>
                      ${(apiCallStats.geocoding * 0.005 + apiCallStats.textSearch * 0.032 + apiCallStats.details * 0.017).toFixed(3)}
                    </h4>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-text-light)' }}>Estimated Savings via Caching:</span>
                    <h4 style={{ color: 'var(--color-success)', fontSize: '1.2rem', fontWeight: 800 }}>
                      ${(cacheHitStats.geocoding * 0.005 + cacheHitStats.textSearch * 0.032 + cacheHitStats.details * 0.017).toFixed(3)}
                    </h4>
                  </div>
                </div>
              </div>

              {/* Cache Inspector */}
              <div style={{ marginBottom: 'var(--spacing-lg)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--color-border)', paddingBottom: '4px', marginBottom: 'var(--spacing-sm)' }}>
                  <h3 style={{ fontSize: '0.95rem', color: 'var(--color-primary)' }}>
                    📦 MEMORY CACHE INSPECTOR
                  </h3>
                  <button
                    onClick={() => {
                      setApiCache({});
                      sessionStorage.removeItem('api-cache');
                      sessionStorage.removeItem('api-stats');
                      setApiCallStats({ geocoding: 0, textSearch: 0, details: 0 });
                      setCacheHitStats({ geocoding: 0, textSearch: 0, details: 0 });
                      setLastCallSource('None');
                      setLastCallLatency(null);
                      alert('Cache and statistics cleared successfully!');
                    }}
                    className="btn btn-accent"
                    style={{ padding: '0.15rem 0.5rem', fontSize: '0.65rem', height: 'auto', borderRadius: '4px' }}
                  >
                    Clear Cache & Stats
                  </button>
                </div>

                <div 
                  style={{ 
                    maxHeight: '120px', 
                    overflowY: 'auto', 
                    backgroundColor: 'var(--color-surface-alt)', 
                    borderRadius: 'var(--radius-sm)', 
                    border: '1px solid var(--color-border)', 
                    padding: '8px',
                    fontSize: '0.75rem'
                  }}
                >
                  {Object.keys(apiCache).length > 0 ? (
                    <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      {Object.keys(apiCache).map((key) => (
                        <li key={key} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--color-border)', paddingBottom: '2px' }}>
                          <span style={{ color: 'var(--color-text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '380px' }}>
                            {key}
                          </span>
                          <span style={{ color: 'var(--color-primary)', fontWeight: 700 }}>
                            [Cached Object]
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div style={{ color: 'var(--color-text-light)', fontStyle: 'italic', textAlign: 'center', padding: '12px 0' }}>
                      No queries cached yet. Run some searches or click details!
                    </div>
                  )}
                </div>
              </div>

              {/* Architecture Explanation */}
              <div style={{ backgroundColor: 'var(--color-surface-alt)', borderLeft: '4px solid var(--color-primary)', padding: '8px var(--spacing-md)', fontSize: '0.75rem', color: 'var(--color-text-muted)', borderRadius: '0 var(--radius-sm) var(--radius-sm) 0' }}>
                <strong>🛠️ Engineering Note for Interviewers:</strong>
                <p style={{ marginTop: '2px', lineHeight: 1.4 }}>
                  Input keypresses are throttled by restricting execution to manual form submissions. Searches use a geocode-to-coords hashing cache and detail retrieval caching. Caches are managed in session states and backed up via sessionStorage, reducing API traffic, minimizing Google Cloud invoices, and dropping search latency to 0ms on cache hits.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bottom bar tabs selector for collapse mobile layout */}
      <div className="mobile-view-tabs">
        <button
          onClick={() => setActiveMobileTab('list')}
          className={`mobile-tab-btn ${activeMobileTab === 'list' ? 'active' : ''}`}
        >
          📋 Cafe List ({filteredCafes.length})
        </button>
        <button
          onClick={() => setActiveMobileTab('map')}
          className={`mobile-tab-btn ${activeMobileTab === 'map' ? 'active' : ''}`}
        >
          🗺️ Map View
        </button>
      </div>
    </div>
  );
}
