'use client';

import { useState, useEffect } from 'react';
import { LogOut, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import UploadForm from './UploadForm';
import PhotoTable from './PhotoTable';
import SettingsPanel from './SettingsPanel';

interface AdminDashboardProps {
  onLogout: () => void;
}

export default function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [photos, setPhotos] = useState<any[]>([]);

  const fetchPhotos = async () => {
    const res = await fetch('/api/photos');
    if (res.ok) {
      const data = await res.json();
      setPhotos(data);
    }
  };

  useEffect(() => {
    fetchPhotos();
  }, []);

  return (
    <div className="admin-container">
      <header className="admin-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Link href="/" className="btn btn-secondary">
            <ArrowLeft size={18} /> Accueil
          </Link>
          <h1 className="admin-title" style={{ margin: 0 }}>Administration</h1>
        </div>
        <button onClick={() => onLogout()} className="btn btn-secondary">
          <LogOut size={18} /> Déconnexion
        </button>
      </header>
      
      <div className="admin-card">
        <h2>Paramètres du Portfolio</h2>
        <SettingsPanel />
      </div>

      <div className="admin-card">
        <h2>Nouvelle Photographie</h2>
        <UploadForm onUploadSuccess={fetchPhotos} />
      </div>

      <div className="admin-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 style={{ margin: 0 }}>Galerie ({photos.length})</h2>
          <a href="/api/export" target="_blank" className="btn btn-secondary">
            📦 Exporter toutes mes photos
          </a>
        </div>
        <PhotoTable photos={photos} onRefresh={fetchPhotos} />
      </div>
    </div>
  );
}
