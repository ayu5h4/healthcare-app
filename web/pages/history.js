import Layout from '../components/Layout';
import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { FileText, Activity, Calendar } from 'lucide-react';

export default function History() {
  const { data: session } = useSession();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch all medical records from Django
  useEffect(() => {
    async function fetchHistory() {
      if (!session?.accessToken) return;
      
      try {
        const res = await fetch("http://localhost:8000/history/", {
          headers: { "Authorization": `Token ${session.accessToken}` }
        });
        if (res.ok) {
          const data = await res.json();
          // Sort by newest first
          setRecords(data.reverse());
        }
      } catch (e) {
        console.error("Failed to load history", e);
      } finally {
        setLoading(false);
      }
    }
    fetchHistory();
  }, [session]);

  if (loading) return <Layout><div style={{padding:'40px'}}>Loading logs...</div></Layout>;

  return (
    <Layout>
      <h2 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '24px' }}>Medical Logs</h2>
      
      <div style={styles.container}>
        {records.length === 0 ? (
          <div style={{padding:'20px', color:'#888'}}>No records found. Submit some vitals from the Dashboard!</div>
        ) : (
          records.map((item, i) => (
            <div key={i} style={styles.logItem}>
              {/* Left: Date Box */}
              <div style={styles.dateBox}>
                 <Calendar size={14} style={{marginBottom:'4px'}}/>
                 <span>{item.date}</span>
              </div>

              {/* Right: Details */}
              <div style={{ flex: 1 }}>
                <div style={styles.headerRow}>
                   <div style={styles.type}>
                     <Activity size={16} color="#2563eb" style={{marginRight:'8px'}} />
                     {item.report_type}
                   </div>
                   <span style={styles.patientName}>Patient ID: {item.patient}</span>
                </div>
                <div style={styles.details}>{item.details}</div>
              </div>
            </div>
          ))
        )}
      </div>
    </Layout>
  );
}

const styles = {
  container: { background: 'white', borderRadius: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' },
  logItem: { display: 'flex', gap: '24px', padding: '24px', borderBottom: '1px solid #f1f5f9' },
  dateBox: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minWidth: '100px', background: '#f8fafc', borderRadius: '8px', padding: '10px', fontSize: '13px', color: '#64748b', fontWeight: '600' },
  headerRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' },
  type: { display: 'flex', alignItems: 'center', fontWeight: 'bold', color: '#1e293b', fontSize: '16px' },
  patientName: { fontSize: '12px', background: '#e2e8f0', padding: '2px 8px', borderRadius: '12px', color: '#475569' },
  details: { color: '#475569', fontSize: '15px', lineHeight: '1.5' }
};