import { useSession, signIn, signOut } from "next-auth/react";
import { Activity, Users, FileText, LogOut, Menu } from 'lucide-react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { Calendar } from 'lucide-react';

export default function Layout({ children }) {
  const { data: session, status } = useSession();
  const router = useRouter();

  // Loading state
  if (status === "loading") return <div style={styles.center}>Loading...</div>;

  // Not Logged In? Show Login Screen
  if (!session) {
    return (
      <div style={styles.loginContainer}>
        <div style={styles.loginCard}>
          <h1 style={{ color: '#1e293b' }}>PraxiaOne</h1>
          <p style={{ color: '#64748b' }}>Healthcare Intelligence Platform</p>
          <button style={styles.googleButton} onClick={() => signIn("google")}>
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  // Helper to highlight active menu item
  const isActive = (path) => router.pathname === path;

  return (
    <div style={styles.dashboardContainer}>
      {/* SIDEBAR */}
      <aside style={styles.sidebar}>
        <div style={styles.logo}>PraxiaOne</div>
        <nav style={styles.nav}>
          
          <Link href="/" style={{ textDecoration: 'none' }}>
            <div style={isActive('/') ? styles.navItemActive : styles.navItem}>
              <Activity size={20} /> Dashboard
            </div>
          </Link>

          <Link href="/patients" style={{ textDecoration: 'none' }}>
            <div style={isActive('/patients') ? styles.navItemActive : styles.navItem}>
              <Users size={20} /> Patients
            </div>
          </Link>

          <Link href="/history" style={{ textDecoration: 'none' }}>
            <div style={isActive('/history') ? styles.navItemActive : styles.navItem}>
              <FileText size={20} /> History
            </div>
          </Link>
          <Link href="/appointments" style={{ textDecoration: 'none' }}>
                <div style={isActive('/appointments') ? styles.navItemActive : styles.navItem}>
                    <Calendar size={20} /> Appointments
                </div>
            </Link>

        </nav>

        <div style={styles.userSection}>
           <img src={session.user.image} style={styles.avatar} alt="Profile" />
           <div style={{fontSize: '12px', overflow: 'hidden'}}>{session.user.email}</div>
        </div>
        
        <button style={styles.logoutButton} onClick={() => signOut()}>
          <LogOut size={18} /> Sign Out
        </button>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main style={styles.mainContent}>
        {children}
      </main>
    </div>
  );
}

const styles = {
  center: { height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  loginContainer: { height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#f8fafc' },
  loginCard: { background: 'white', padding: '40px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', textAlign: 'center', width: '350px' },
  googleButton: { marginTop: '20px', padding: '12px', width: '100%', background: '#2563eb', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '16px' },
  
  dashboardContainer: { display: 'flex', height: '100vh', fontFamily: "'Inter', sans-serif", background: '#f1f5f9' },
  sidebar: { width: '260px', background: '#0f172a', color: 'white', display: 'flex', flexDirection: 'column', padding: '24px', flexShrink: 0 },
  logo: { fontSize: '24px', fontWeight: 'bold', marginBottom: '40px', color: '#38bdf8' },
  nav: { flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' },
  navItem: { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', cursor: 'pointer', color: '#94a3b8', borderRadius: '8px', transition: 'all 0.2s' },
  navItemActive: { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', cursor: 'pointer', background: '#334155', color: 'white', borderRadius: '8px', fontWeight: '500' },
  userSection: { display: 'flex', alignItems: 'center', gap: '10px', padding: '15px 0', borderTop: '1px solid #334155', marginTop: 'auto', color: '#94a3b8' },
  avatar: { width: '32px', height: '32px', borderRadius: '50%' },
  logoutButton: { display: 'flex', alignItems: 'center', gap: '10px', background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '10px', fontSize: '14px', marginTop: '10px' },
  mainContent: { flex: 1, overflowY: 'auto', padding: '32px' },
};