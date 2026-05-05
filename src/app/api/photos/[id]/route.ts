import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { query } from '@/lib/db';
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const cookieStore = await cookies();
  const isAuthenticated = cookieStore.get('auth')?.value === 'true';
  if (!isAuthenticated) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });

  try {
    const { keywords, device, date, isFavorite } = await request.json();
    await query(
      'UPDATE photos SET keywords = $1, device = $2, date = $3, is_favorite = $4 WHERE id = $5',
      [keywords, device || 'camera', date || '', isFavorite || false, id]
    );
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const cookieStore = await cookies();
  const isAuthenticated = cookieStore.get('auth')?.value === 'true';
  if (!isAuthenticated) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });

  try {
    const rows = await query('SELECT public_id FROM photos WHERE id = $1', [id]);
    const photo = rows[0] as { public_id: string } | undefined;
    
    if (photo && photo.public_id) {
      await cloudinary.uploader.destroy(photo.public_id);
    }

    await query('DELETE FROM photos WHERE id = $1', [id]);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
