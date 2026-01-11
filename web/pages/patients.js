import Layout from '../components/Layout';
import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { useRouter } from 'next/router';
import { Eye, UserPlus } from 'lucide-react';

export default function Patients() {
  const { data: session } = useSession();
  const router = useRouter();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch from Django
  useEffect(() => {
    async function fetchPatients() {
      if (!session?.accessToken) return;
      try {
        const res = await fetch("http://localhost:8000/patients/", {
          headers: { "Authorization": `Token ${session.accessToken}` }
        });
        if (res.ok) setPatients(await res.json());
      } catch (e) { console.error(e); } 
      finally { setLoading(false); }
    }
    fetchPatients();
  }, [session]);

  if (loading) return <Layout><div style={{padding:'40px'}}>Loading database...</div></Layout>;

  return (
    <Layout>
      <div style={styles.header}>
        <div>
           <h2 style={styles.title}>Patients Directory</h2>
           <span style={{color:'#64748b', fontSize:'14px'}}>{patients.length} records found</span>
        </div>
        
        {/* NEW ADD BUTTON */}
        <button style={styles.addBtn} onClick={() => router.push('/patients/add')}>
            <UserPlus size={18} /> Add Patient
        </button>
      </div>
      
      {patients.length === 0 ? (
        <div style={styles.emptyState}>
           <p>No patients found.</p>
           <button style={styles.linkBtn} onClick={() => router.push('/patients/add')}>Add your first patient</button>
        </div>
      ) : (
        <div style={styles.tableContainer}>
          <table style={styles.table}>
            <thead>
              <tr style={{ background: '#f8fafc', textAlign: 'left' }}>
                <th style={styles.th}>Name</th>
                <th style={styles.th}>Age</th>
                <th style={styles.th}>Condition</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Action</th>
              </tr>
            </thead>
            <tbody>
              {patients.map(p => (
                <tr key={p.id} style={styles.row}>
                  <td style={styles.td}><strong>{p.name}</strong></td>
                  <td style={styles.td}>{p.age}</td>
                  <td style={styles.td}>{p.condition}</td>
                  <td style={styles.td}>
                    <span style={p.status === 'Critical' ? styles.badgeRed : styles.badgeGreen}>
                      {p.status}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <button style={styles.viewBtn} onClick={() => router.push(`/patients/${p.id}`)}>
                      <Eye size={16} /> View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
}

const styles = {
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
  title: { fontSize: '28px', fontWeight: 'bold', margin: 0, color: '#1e293b' },
  
  // Buttons
  addBtn: { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', boxShadow: '0 2px 5px rgba(37, 99, 235, 0.2)' },
  viewBtn: { display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 12px', border: '1px solid #cbd5e1', background: 'white', borderRadius: '6px', cursor: 'pointer', fontSize: '14px', color: '#475569' },
  linkBtn: { background:'none', border:'none', color:'#2563eb', textDecoration:'underline', cursor:'pointer' },

  // Table
  tableContainer: { background: 'white', borderRadius: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '16px', fontSize: '14px', color: '#64748b', fontWeight: '600' },
  td: { padding: '16px', fontSize: '15px', color: '#334155' },
  row: { borderTop: '1px solid #e2e8f0' },
  emptyState: { padding:'60px', textAlign:'center', background:'white', borderRadius:'12px', border: '2px dashed #e2e8f0' },
  
  // Badges
  badgeGreen: { background: '#dcfce7', color: '#166534', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' },
  badgeRed: { background: '#fee2e2', color: '#991b1b', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' },
};