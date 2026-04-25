import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const rows = await query("SELECT value FROM settings WHERE key = 'quick_filters'");
    const setting = rows[0] as { value: string } | undefined;
    return NextResponse.json({ quick_filters: setting?.value || '' });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const cookieStore = await cookies();
  const isAuthenticated = cookieStore.get('auth')?.value === 'true';
  if (!isAuthenticated) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });

  try {
    const { quick_filters } = await request.json();
    await query("UPDATE settings SET value = $1 WHERE key = 'quick_filters'", [quick_filters]);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
