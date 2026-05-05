import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import crypto from 'crypto';
import { query } from '@/lib/db';
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(request: Request) {
  // Vérification de l'authentification
  const cookieStore = await cookies();
  const isAuthenticated = cookieStore.get('auth')?.value === 'true';
  if (!isAuthenticated) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const keywords = formData.get('keywords') as string || '';
    const device = formData.get('device') as string || 'camera';
    const date = formData.get('date') as string || '';
    const isFavorite = formData.get('isFavorite') === 'true';

    if (!file) {
      return NextResponse.json({ error: 'Aucun fichier fourni' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    
    // Générer un UUID local pour la DB
    const id = crypto.randomUUID();

    // Upload vers Cloudinary via un stream
    const uploadResult = await new Promise<any>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { folder: 'portfolio', resource_type: 'image' },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      uploadStream.end(buffer);
    });

    // Enregistrement dans PostgreSQL
    await query(
      'INSERT INTO photos (id, filename, public_id, keywords, width, height, device, date, is_favorite) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)',
      [id, uploadResult.secure_url, uploadResult.public_id, keywords, uploadResult.width, uploadResult.height, device, date, isFavorite]
    );

    return NextResponse.json({ success: true, id, filename: uploadResult.secure_url });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
