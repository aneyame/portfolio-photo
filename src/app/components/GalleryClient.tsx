'use client';

import { useState, useMemo, useEffect } from 'react';
import Image from 'next/image';
import { X } from 'lucide-react';
import { motion, useScroll, useTransform } from 'framer-motion';

interface Photo {
  id: string;
  filename: string;
  keywords: string;
  width: number;
  height: number;
  created_at: string;
  device?: string;
  date?: string;
  is_favorite?: boolean;
}

interface GalleryClientProps {
  initialPhotos: Photo[];
  initialQuickFilters: string[];
  children?: React.ReactNode;
}

function GalleryColumn({ 
  photos, 
  colIndex,
  columnsCount,
  onPhotoSelect 
}: { 
  photos: Photo[], 
  colIndex: number, 
  columnsCount: number,
  onPhotoSelect: (p: Photo) => void 
}) {
  const { scrollY } = useScroll();
  
  // Parallax appliqué à toute la colonne
  const speed = (colIndex % 3 + 1) * 0.15; 
  const yParallax = useTransform(scrollY, [0, 3000], [0, -3000 * speed]);

  // Décalage initial sur mesure
  let initialOffset = '0';
  if (columnsCount >= 3) {
    if (colIndex === 0) initialOffset = '3rem';  // Descend un peu la 1ère colonne
    if (colIndex === 1) initialOffset = '8rem';  // Descend plus la 2e colonne
    if (colIndex === 2) initialOffset = '0';     // La 3e colonne démarre en haut
  } else if (columnsCount === 2) {
    if (colIndex === 0) initialOffset = '8rem';
  }

  return (
    <motion.div 
      className="masonry-column"
      style={{ y: yParallax, marginTop: initialOffset }}
    >
      <motion.div
        animate={{ y: [0, -15, 0] }}
        transition={{ 
          duration: 5 + (colIndex % 3), 
          repeat: Infinity, 
          ease: "easeInOut",
          delay: colIndex * 0.2
        }}
        style={{ display: 'flex', flexDirection: 'column' }}
      >
        {photos.map((photo) => {
          // Calcul d'un espacement aléatoire mais stable (pseudo-random)
          let charSum = 0;
          for (let i = 0; i < photo.id.length; i++) {
            charSum += photo.id.charCodeAt(i);
          }
          // L'espacement variera entre 2rem (minimum) et 8rem (maximum)
          const randomExtraMargin = (charSum % 7) + 2; 

          return (
            <div 
              key={photo.id}
              className="masonry-item masonry-item-visible"
              onClick={() => onPhotoSelect(photo)}
              style={{ cursor: 'pointer', marginBottom: `${randomExtraMargin}rem` }}
            >
              <Image
                src={photo.filename.startsWith('http') ? photo.filename : `/uploads/${photo.filename}`}
                alt={photo.keywords}
                width={photo.width || 800}
                height={photo.height || 600}
                loading="lazy"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />
            </div>
          );
        })}
      </motion.div>
    </motion.div>
  );
}

export default function GalleryClient({ initialPhotos, initialQuickFilters, children }: GalleryClientProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [columnsCount, setColumnsCount] = useState(3);
  const [sortOrder, setSortOrder] = useState<'random' | 'newest' | 'oldest'>('random');
  const [deviceFilter, setDeviceFilter] = useState<'all' | 'camera' | 'iphone'>('all');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  useEffect(() => {
    const updateCols = () => {
      if (window.innerWidth >= 1536) setColumnsCount(4);
      else if (window.innerWidth >= 1024) setColumnsCount(3);
      else if (window.innerWidth >= 640) setColumnsCount(2);
      else setColumnsCount(1);
    };
    updateCols();
    window.addEventListener('resize', updateCols);
    return () => window.removeEventListener('resize', updateCols);
  }, []);

  const filteredPhotos = useMemo(() => {
    let result = initialPhotos;
    if (deviceFilter !== 'all') {
      result = result.filter(photo => (photo.device || 'camera') === deviceFilter);
    }
    if (showFavoritesOnly) {
      result = result.filter(photo => photo.is_favorite);
    }
    if (searchTerm.trim()) {
      const lowerSearch = searchTerm.toLowerCase();
      result = result.filter(photo => photo.keywords.toLowerCase().includes(lowerSearch));
    }
    return result;
  }, [initialPhotos, searchTerm, deviceFilter, showFavoritesOnly]);

  const sortedAndFilteredPhotos = useMemo(() => {
    if (sortOrder === 'random') return filteredPhotos;
    let sorted = [...filteredPhotos];
    if (sortOrder === 'newest') {
      sorted.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    } else if (sortOrder === 'oldest') {
      sorted.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    }
    return sorted;
  }, [filteredPhotos, sortOrder]);

  // Répartition des photos dans les colonnes
  const columns = useMemo(() => {
    const cols: Photo[][] = Array.from({ length: columnsCount }, () => []);
    sortedAndFilteredPhotos.forEach((photo, idx) => {
      cols[idx % columnsCount].push(photo);
    });
    return cols;
  }, [sortedAndFilteredPhotos, columnsCount]);

  return (
    <>
      <div className="top-section-wrapper">
        {children}
        <div className="search-container">
          <input
            type="text"
            placeholder="Rechercher par mot clé"
            className="search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filters-container" style={{ flexDirection: 'column', gap: '1rem' }}>
          
          {/* LIGNE 1 : Mots-clés suggérés */}
          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            {initialQuickFilters.map(filter => (
              <button 
                key={filter} 
                className={`filter-btn ${searchTerm.toLowerCase() === filter.toLowerCase() ? 'active' : ''}`}
                onClick={() => setSearchTerm(searchTerm.toLowerCase() === filter.toLowerCase() ? '' : filter)}
              >
                {filter}
              </button>
            ))}
          </div>

          {/* LIGNE 2 : Filtres de tri et d'appareil */}
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: '0.5rem', borderRight: '1px solid var(--border-color)', paddingRight: '1rem' }}>
              <button 
                className={`tech-filter-btn ${sortOrder === 'newest' ? 'active' : ''}`}
                onClick={() => setSortOrder(sortOrder === 'newest' ? 'random' : 'newest')}
              >
                + Récent
              </button>
              <button 
                className={`tech-filter-btn ${sortOrder === 'oldest' ? 'active' : ''}`}
                onClick={() => setSortOrder(sortOrder === 'oldest' ? 'random' : 'oldest')}
              >
                - Récent
              </button>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button 
                className={`tech-filter-btn ${deviceFilter === 'camera' ? 'active' : ''}`}
                onClick={() => setDeviceFilter(deviceFilter === 'camera' ? 'all' : 'camera')}
              >
                📷 Camera
              </button>
              <button 
                className={`tech-filter-btn ${deviceFilter === 'iphone' ? 'active' : ''}`}
                onClick={() => setDeviceFilter(deviceFilter === 'iphone' ? 'all' : 'iphone')}
              >
                📱 iPhone
              </button>
            </div>
          </div>

          {/* LIGNE 3 : Favoris */}
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1.5rem' }}>
            <button 
              className={`filter-btn ${showFavoritesOnly ? 'active' : ''}`}
              onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
              style={{
                background: showFavoritesOnly ? 'var(--text-color)' : 'transparent',
                color: showFavoritesOnly ? 'var(--bg-color)' : 'var(--text-color)',
                border: '1px solid var(--border-color)',
                padding: '0.5rem 1rem',
                borderRadius: '99px',
                cursor: 'pointer',
                transition: 'all 0.2s',
                fontWeight: '500'
              }}
            >
              ⭐️ favoris
            </button>
          </div>

        </div>
      </div>

      <div className="masonry-grid">
        {columns.map((colPhotos, idx) => (
          <GalleryColumn 
            key={idx} 
            photos={colPhotos} 
            colIndex={idx} 
            columnsCount={columnsCount}
            onPhotoSelect={setSelectedPhoto} 
          />
        ))}
      </div>
      
      {filteredPhotos.length === 0 && (
        <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '2rem' }}>
          Aucune photographie ne correspond à cette recherche.
        </div>
      )}

      {selectedPhoto && (
        <div className="lightbox-overlay" onClick={() => setSelectedPhoto(null)}>
          <button className="lightbox-close" onClick={() => setSelectedPhoto(null)}>
            <X size={32} />
          </button>
          
          <div className="lightbox-content" onClick={e => e.stopPropagation()}>
            <div className="lightbox-image-container">
              <Image
                src={selectedPhoto.filename.startsWith('http') ? selectedPhoto.filename : `/uploads/${selectedPhoto.filename}`}
                alt={selectedPhoto.keywords}
                width={selectedPhoto.width || 1200}
                height={selectedPhoto.height || 800}
                className="lightbox-image"
                priority
              />
            </div>
            <div className="lightbox-keywords">
              {selectedPhoto.is_favorite && (
                <span className="keyword-bubble" style={{ border: '1px solid #ffd700', color: '#ffd700' }}>⭐️ Favori</span>
              )}
              {selectedPhoto.device === 'iphone' ? (
                <span className="keyword-bubble" style={{ border: '1px solid #ffffff' }}>📱 Shot on iPhone</span>
              ) : (
                <span className="keyword-bubble" style={{ border: '1px solid #ffffff' }}>📷 Camera</span>
              )}
              {selectedPhoto.date && (
                <span className="keyword-bubble" style={{ border: '1px solid #ffffff' }}>🗓️ {selectedPhoto.date}</span>
              )}
              {selectedPhoto.keywords.split(',').map((keyword, idx) => {
                const kw = keyword.trim();
                return kw ? <span key={idx} className="keyword-bubble">{kw}</span> : null;
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
