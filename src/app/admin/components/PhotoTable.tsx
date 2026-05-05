'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Edit2, Trash2, Check, X, RotateCw } from 'lucide-react';

export default function PhotoTable({ photos, onRefresh }: { photos: any[], onRefresh: () => void }) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editKeywords, setEditKeywords] = useState('');
  const [editDevice, setEditDevice] = useState('camera');
  const [editDate, setEditDate] = useState('');
  const [editFavorite, setEditFavorite] = useState(false);
  const [photoToDelete, setPhotoToDelete] = useState<string | null>(null);

  const startEdit = (photo: any) => {
    setEditingId(photo.id);
    setEditKeywords(photo.keywords);
    setEditDevice(photo.device || 'camera');
    setEditDate(photo.date || '');
    setEditFavorite(photo.is_favorite || false);
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const saveEdit = async (id: string) => {
    try {
      const res = await fetch(`/api/photos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keywords: editKeywords, device: editDevice, date: editDate, isFavorite: editFavorite })
      });
      if (res.ok) {
        setEditingId(null);
        onRefresh();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const rotatePhoto = async (id: string) => {
    try {
      const res = await fetch(`/api/photos/${id}/rotate`, { method: 'POST' });
      if (res.ok) {
        onRefresh();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const confirmDelete = async () => {
    if (!photoToDelete) return;
    try {
      const res = await fetch(`/api/photos/${photoToDelete}`, { method: 'DELETE' });
      if (res.ok) {
        onRefresh();
        setPhotoToDelete(null);
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (photos.length === 0) {
    return <p style={{ color: 'var(--text-muted)' }}>Aucune photo en ligne pour le moment.</p>;
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <table>
        <thead>
          <tr>
            <th>Aperçu</th>
            <th>Mots-clés</th>
            <th>Date d'ajout</th>
            <th style={{ textAlign: 'right' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {photos.map(photo => (
            <tr key={photo.id}>
              <td style={{ width: '150px' }}>
                <div style={{ position: 'relative', width: '100px', height: '60px', borderRadius: '4px', overflow: 'hidden' }}>
                  <Image 
                    src={photo.filename.startsWith('http') ? photo.filename : `/uploads/${photo.filename}`} 
                    alt={photo.keywords}
                    fill
                    style={{ objectFit: 'cover' }}
                  />
                </div>
              </td>
              <td>
                {editingId === photo.id ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <input 
                      type="text" 
                      className="text-input" 
                      value={editKeywords}
                      onChange={(e) => setEditKeywords(e.target.value)}
                    />
                    <select 
                      className="text-input"
                      value={editDevice}
                      onChange={(e) => setEditDevice(e.target.value)}
                      style={{ padding: '0.5rem', background: 'var(--bg-color)' }}
                    >
                      <option value="camera">Appareil Photo</option>
                      <option value="iphone">iPhone</option>
                    </select>
                    <input 
                      type="text" 
                      className="text-input" 
                      placeholder="Mois et Année (ex: Avril 2024)"
                      value={editDate}
                      onChange={(e) => setEditDate(e.target.value)}
                    />
                    <label style={{ color: 'var(--text-color)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', cursor: 'pointer', marginTop: '0.2rem' }}>
                      <input 
                        type="checkbox" 
                        checked={editFavorite} 
                        onChange={(e) => setEditFavorite(e.target.checked)} 
                        style={{ marginRight: '0.5rem', cursor: 'pointer' }}
                      />
                      ⭐️ Favori
                    </label>
                  </div>
                ) : (
                  <div>
                    <div style={{ marginBottom: '0.2rem' }}>
                      {photo.is_favorite && <span style={{ marginRight: '0.5rem' }}>⭐️</span>}
                      {photo.keywords}
                    </div>
                    <small style={{ color: 'var(--text-muted)' }}>
                      {photo.device === 'iphone' ? '📱 iPhone' : '📷 Appareil Photo'}
                      {photo.date ? ` • ${photo.date}` : ''}
                    </small>
                  </div>
                )}
              </td>
              <td>
                {new Date(photo.created_at).toLocaleDateString('fr-FR')}
              </td>
              <td style={{ textAlign: 'right' }}>
                {editingId === photo.id ? (
                  <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                    <button onClick={() => saveEdit(photo.id)} className="btn" style={{ padding: '0.5rem' }}>
                      <Check size={16} />
                    </button>
                    <button onClick={cancelEdit} className="btn btn-secondary" style={{ padding: '0.5rem' }}>
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                    <button onClick={() => rotatePhoto(photo.id)} className="btn btn-secondary" style={{ padding: '0.5rem' }} title="Tourner à droite">
                      <RotateCw size={16} />
                    </button>
                    <button onClick={() => startEdit(photo)} className="btn btn-secondary" style={{ padding: '0.5rem' }} title="Éditer les mots-clés">
                      <Edit2 size={16} />
                    </button>
                    <button onClick={(e) => { e.preventDefault(); setPhotoToDelete(photo.id); }} className="btn btn-danger" style={{ padding: '0.5rem' }} title="Supprimer">
                      <Trash2 size={16} />
                    </button>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {photoToDelete && (
        <div className="lightbox-overlay" style={{ zIndex: 1000 }}>
          <div style={{ background: 'var(--bg-color)', padding: '2.5rem', borderRadius: '12px', border: '1px solid var(--border-color)', textAlign: 'center', maxWidth: '400px', width: '90%' }}>
            <h3 style={{ marginBottom: '1rem', fontSize: '1.25rem' }}>Confirmer la suppression</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Êtes-vous sûr de vouloir supprimer cette photographie ? Cette action est irréversible.</p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <button onClick={() => setPhotoToDelete(null)} className="btn btn-secondary">Annuler</button>
              <button onClick={confirmDelete} className="btn btn-danger" style={{ background: '#ff4a4a', color: 'white' }}>Supprimer définitivement</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
