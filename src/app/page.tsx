import { query } from '@/lib/db';
import Link from 'next/link';
import GalleryClient from './components/GalleryClient';

export const dynamic = 'force-dynamic';

export default async function Home() {
  let photos: any[] = [];
  try {
    photos = await query('SELECT * FROM photos ORDER BY RANDOM()');
  } catch (e) {
    console.error("Erreur chargement photos:", e);
  }
  
  let quickFilters: string[] = ["NYC", "Nature", "Macro", "Animaux"];
  try {
    const rows = await query("SELECT value FROM settings WHERE key = 'quick_filters'");
    const setting = rows[0] as { value: string } | undefined;
    if (setting && setting.value) {
      quickFilters = setting.value.split(',').map(f => f.trim()).filter(f => f);
    }
  } catch (e) {
    console.error("Erreur chargement settings:", e);
  }

  return (
    <main>
      <GalleryClient initialPhotos={photos} initialQuickFilters={quickFilters}>
        <header className="home-header">
          <Link href="/admin" className="admin-link-top-right">
            Admin
          </Link>
          <h1 className="title-huge">Photographie</h1>
          <p className="subtitle">par candice caussade</p>
        </header>
      </GalleryClient>
    </main>
  );
}
