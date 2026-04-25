import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { query } from '@/lib/db';
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const cookieStore = await cookies();
  const isAuthenticated = cookieStore.get('auth')?.value === 'true';
  if (!isAuthenticated) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });

  try {
    const rows = await query('SELECT * FROM photos WHERE id = $1', [id]);
    const photo = rows[0] as any;
    if (!photo || !photo.public_id) return NextResponse.json({ error: 'Photo non trouvée' }, { status: 404 });

    // Rotation via Cloudinary : on re-upload l'image sur elle-même avec la rotation
    const result = await cloudinary.uploader.upload(photo.filename, {
      public_id: photo.public_id,
      overwrite: true,
      invalidate: true,
      angle: 90
    });

    // Mettre à jour les dimensions et potentiellement la nouvelle URL (invalidate cache)
    await query('UPDATE photos SET filename = $1, width = $2, height = $3 WHERE id = $4', 
      [result.secure_url, result.width, result.height, id]);

    return NextResponse.json({ success: true, newFilename: result.secure_url });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
