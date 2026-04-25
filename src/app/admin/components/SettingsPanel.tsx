'use client';

import { useState, useEffect } from 'react';
import { Save, Loader } from 'lucide-react';

export default function SettingsPanel() {
  const [quickFilters, setQuickFilters] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch('/api/settings');
        if (res.ok) {
          const data = await res.json();
          setQuickFilters(data.quick_filters || '');
        }
      } catch (e) {
        console.error("Erreur chargement paramètres", e);
      }
    };
    fetchSettings();
  }, []);

  const saveSettings = async () => {
    setIsSaving(true);
    setSaveSuccess(false);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quick_filters: quickFilters })
      });
      if (res.ok) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (e) {
      console.error("Erreur sauvegarde paramètres", e);
    }
    setIsSaving(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div>
        <label style={{ display: 'block', fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
          Mots-clés mis en avant (séparés par des virgules)
        </label>
        <input 
          type="text" 
          className="text-input" 
          value={quickFilters}
          onChange={(e) => setQuickFilters(e.target.value)}
          placeholder="ex: NYC, Nature, Macro, Animaux"
        />
        <small style={{ color: 'var(--text-muted)', display: 'block', marginTop: '0.5rem' }}>
          Ces mots-clés s'afficheront sous forme de boutons rapides sous la barre de recherche.
        </small>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '1rem' }}>
        {saveSuccess && <span style={{ color: '#4CAF50', fontSize: '0.9rem' }}>Enregistré !</span>}
        <button className="btn" onClick={saveSettings} disabled={isSaving}>
          {isSaving ? <Loader className="animate-spin" size={18} /> : <Save size={18} />}
          {isSaving ? ' Enregistrement...' : ' Enregistrer les paramètres'}
        </button>
      </div>
    </div>
  );
}
