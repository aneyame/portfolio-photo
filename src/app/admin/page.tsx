import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import AdminDashboard from './components/AdminDashboard';

export const dynamic = 'force-dynamic';

async function login(formData: FormData) {
  'use server';
  const password = formData.get('password') as string;
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin';
  
  if (password === adminPassword) {
    const cookieStore = await cookies();
    cookieStore.set('auth', 'true', { httpOnly: true, path: '/' });
    revalidatePath('/admin');
  }
}

async function logout() {
  'use server';
  const cookieStore = await cookies();
  cookieStore.delete('auth');
  revalidatePath('/admin');
}

export default async function AdminPage() {
  const cookieStore = await cookies();
  const isAuthenticated = cookieStore.get('auth')?.value === 'true';

  if (!isAuthenticated) {
    return (
      <div className="auth-wrapper">
        <form action={login} className="auth-form">
          <h2>Administration</h2>
          <div className="input-group">
            <input 
              type="password" 
              name="password" 
              placeholder="Mot de passe" 
              className="text-input"
              required 
            />
          </div>
          <button type="submit" className="btn" style={{ marginTop: '1.5rem', width: '100%' }}>
            Se connecter
          </button>
        </form>
      </div>
    );
  }

  return <AdminDashboard onLogout={logout} />;
}
