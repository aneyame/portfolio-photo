import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import fs from 'fs';
import path from 'path';
import archiver from 'archiver';

export async function GET() {
  const cookieStore = await cookies();
  const isAuthenticated = cookieStore.get('auth')?.value === 'true';
  if (!isAuthenticated) return new NextResponse('Non autorisé', { status: 401 });

  const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    return new NextResponse('Aucun fichier à exporter', { status: 404 });
  }

  const tempZipPath = path.join(process.cwd(), 'temp-backup.zip');
  const output = fs.createWriteStream(tempZipPath);
  const archive = archiver('zip', { zlib: { level: 9 } });

  try {
    await new Promise<void>((resolve, reject) => {
      output.on('close', () => resolve());
      archive.on('error', (err) => reject(err));
      archive.pipe(output);
      archive.directory(uploadsDir, false);
      archive.finalize();
    });

    const fileBuffer = fs.readFileSync(tempZipPath);
    // Nettoyer le fichier temporaire
    fs.unlinkSync(tempZipPath);

    const headers = new Headers();
    headers.set('Content-Type', 'application/zip');
    headers.set('Content-Disposition', 'attachment; filename="mes_photos_sauvegarde.zip"');

    return new NextResponse(fileBuffer, { headers });
  } catch (error) {
    console.error("Erreur lors de la création du ZIP :", error);
    return new NextResponse('Erreur lors de la création de la sauvegarde', { status: 500 });
  }
}
