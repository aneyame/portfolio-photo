'use client';

import { useState, useRef, useEffect } from 'react';
import { Upload, Loader, X } from 'lucide-react';

interface FileData {
  id: string;
  file: File;
  preview: string;
  keywords: string;
  device: string;
  date: string;
  isFavorite: boolean;
}

export default function UploadForm({ onUploadSuccess }: { onUploadSuccess: () => void }) {
  const [dragActive, setDragActive] = useState(false);
  const [filesData, setFilesData] = useState<FileData[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Cleanup blob URLs to avoid memory leaks
  useEffect(() => {
    return () => {
      filesData.forEach(fd => URL.revokeObjectURL(fd.preview));
    };
  }, [filesData]);

  const handleDrag = function(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFiles = (files: FileList | File[]) => {
    const newFilesData: FileData[] = Array.from(files).map(file => ({
      id: crypto.randomUUID(),
      file,
      preview: URL.createObjectURL(file),
      keywords: '',
      device: 'camera',
      date: '',
      isFavorite: false
    }));
    setFilesData(prev => [...prev, ...newFilesData]);
  };

  const handleDrop = function(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  };

  const handleChange = function(e: React.ChangeEvent<HTMLInputElement>) {
    e.preventDefault();
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
      e.target.value = ''; // Permet de sélectionner à nouveau le(s) même(s) fichier(s)
    }
  };

  const updateKeywords = (id: string, newKeywords: string) => {
    setFilesData(prev => prev.map(fd => fd.id === id ? { ...fd, keywords: newKeywords } : fd));
  };

  const updateDevice = (id: string, newDevice: string) => {
    setFilesData(prev => prev.map(fd => fd.id === id ? { ...fd, device: newDevice } : fd));
  };

  const updateDate = (id: string, newDate: string) => {
    setFilesData(prev => prev.map(fd => fd.id === id ? { ...fd, date: newDate } : fd));
  };

  const updateFavorite = (id: string, isFavorite: boolean) => {
    setFilesData(prev => prev.map(fd => fd.id === id ? { ...fd, isFavorite } : fd));
  };

  const removeFile = (id: string) => {
    setFilesData(prev => {
      const fileToRemove = prev.find(fd => fd.id === id);
      if (fileToRemove) URL.revokeObjectURL(fileToRemove.preview);
      return prev.filter(fd => fd.id !== id);
    });
  };

  const onUpload = async () => {
    if (filesData.length === 0) return;
    setIsUploading(true);
    
    let successCount = 0;

    for (const fd of filesData) {
      const formData = new FormData();
      formData.append('file', fd.file);
      formData.append('keywords', fd.keywords);
      formData.append('device', fd.device);
      formData.append('date', fd.date);
      formData.append('isFavorite', String(fd.isFavorite));

      try {
        const res = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        if (res.ok) {
          successCount++;
        } else {
          console.error('Erreur lors de l upload de', fd.file.name);
        }
      } catch (error) {
        console.error('Erreur réseau', error);
      }
    }

    setIsUploading(false);
    if (successCount > 0) {
      setFilesData(prev => prev.filter((_, idx) => idx >= successCount)); // Garde seulement les échoués s'il y en a
      if (successCount === filesData.length) {
        setFilesData([]); // Tout a réussi
      }
      onUploadSuccess();
    } else {
      alert('Erreur lors de l\'upload');
    }
  };

  return (
    <div>
      <div 
        className={`upload-zone ${dragActive ? 'active' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        style={{ marginBottom: filesData.length > 0 ? '2rem' : '0' }}
      >
        <Upload size={48} color="var(--text-muted)" />
        <p>Glissez-déposez des images ici ou cliquez pour parcourir (plusieurs possibles)</p>
        <input 
          ref={inputRef}
          type="file" 
          accept="image/*" 
          multiple
          onChange={handleChange} 
          style={{ display: 'none' }} 
        />
      </div>

      {filesData.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filesData.map((fd) => (
            <div key={fd.id} style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1rem', border: '1px solid var(--border-color)', borderRadius: '8px', position: 'relative' }}>
              <img src={fd.preview} alt="preview" style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '4px' }} />
              
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                  Mots-clés pour cette photo
                </label>
                <input 
                  type="text" 
                  className="text-input" 
                  placeholder="ex: portrait, nature, noir et blanc"
                  value={fd.keywords}
                  onChange={(e) => updateKeywords(fd.id, e.target.value)}
                  disabled={isUploading}
                />
                
                <div style={{ marginTop: '0.8rem' }}>
                  <label style={{ display: 'block', fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                    Date (ex: Avril 2024)
                  </label>
                  <input 
                    type="text" 
                    className="text-input" 
                    placeholder="Mois et Année"
                    value={fd.date}
                    onChange={(e) => updateDate(fd.id, e.target.value)}
                    disabled={isUploading}
                  />
                </div>

                <div style={{ marginTop: '0.8rem', display: 'flex', gap: '1.5rem' }}>
                  <label style={{ color: 'var(--text-color)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                    <input 
                      type="radio" 
                      name={`device-${fd.id}`} 
                      value="camera" 
                      checked={fd.device === 'camera'} 
                      onChange={() => updateDevice(fd.id, 'camera')} 
                      disabled={isUploading}
                      style={{ marginRight: '0.5rem', cursor: 'pointer' }}
                    />
                    Appareil Photo (Camera)
                  </label>
                  <label style={{ color: 'var(--text-color)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                    <input 
                      type="radio" 
                      name={`device-${fd.id}`} 
                      value="iphone" 
                      checked={fd.device === 'iphone'} 
                      onChange={() => updateDevice(fd.id, 'iphone')} 
                      disabled={isUploading}
                      style={{ marginRight: '0.5rem', cursor: 'pointer' }}
                    />
                    iPhone
                  </label>
                </div>

                <div style={{ marginTop: '0.8rem' }}>
                  <label style={{ color: 'var(--text-color)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                    <input 
                      type="checkbox" 
                      checked={fd.isFavorite} 
                      onChange={(e) => updateFavorite(fd.id, e.target.checked)} 
                      disabled={isUploading}
                      style={{ marginRight: '0.5rem', cursor: 'pointer' }}
                    />
                    ⭐️ Marquer comme favori
                  </label>
                </div>
              </div>

              <button 
                onClick={() => removeFile(fd.id)} 
                style={{ background: 'transparent', border: 'none', color: '#ff4a4a', cursor: 'pointer', padding: '0.5rem' }}
                disabled={isUploading}
                title="Retirer cette photo"
              >
                <X size={24} />
              </button>
            </div>
          ))}

          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', justifyContent: 'flex-end' }}>
            <button className="btn btn-secondary" onClick={() => setFilesData([])} disabled={isUploading}>
              Tout effacer
            </button>
            <button className="btn" onClick={onUpload} disabled={isUploading}>
              {isUploading ? <Loader className="animate-spin" size={18} /> : <Upload size={18} />}
              {isUploading ? ' Traitement...' : ` Uploader les ${filesData.length} photo(s)`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
