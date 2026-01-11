import Layout from '../components/Layout';
import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { Heart, Activity, Zap } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const { data: session } = useSession();
  const [status, setStatus] = useState("");
  const [chartData, setChartData] = useState([]); // Real Data State

  // 1. Fetch History for the Chart
  useEffect(() => {
    async function loadChartData() {
      if (!session?.accessToken) return;
      try {
        const res = await fetch("http://localhost:8000/history/", {
            headers: { "Authorization": `Token ${session.accessToken}` }
        });
        const data = await res.json();
        
        // Transform backend data for the Chart
        // We filter for "Vitals Sync" records and grab the Heart Rate
        const graphPoints = data
          .filter(r => r.details.includes("Heart Rate"))
          .map((r, index) => {
             // Extract BPM from string "Heart Rate: 72 BPM..."
             const bpm = r.details.match(/Heart Rate: (\d+)/)?.[1] || 0;
             return { name: `Log ${index + 1}`, bpm: parseInt(bpm) };
          });

        setChartData(graphPoints);
      } catch (e) {
        console.error("Chart error", e);
      }
    }
    loadChartData();
  }, [session, status]); // Reload chart when status changes (after a new submit)

  // 2. Submit New Vitals
  async function syncVitals() {
    setStatus("Syncing...");
    const token = session?.accessToken;
    
    // Generate random realistic vitals
    const randomHR = Math.floor(Math.random() * (100 - 60) + 60);
    const randomBP = `${Math.floor(Math.random() * (140 - 110) + 110)}/80`;

    try {
      const res = await fetch("http://localhost:8000/vitals/", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Token ${token}` },
        body: JSON.stringify({ heart_rate: randomHR, bp: randomBP, source: "Manual Sync" })
      });
      
      if (res.ok) {
          setStatus("✅ Synced");
          setTimeout(() => setStatus(""), 2000);
      }
    } catch { setStatus("❌ Error"); }
  }

  return (
    <Layout>
      <header style={styles.header}>
        <h2 style={styles.title}>Dashboard</h2>
        <button style={styles.syncBtn} onClick={syncVitals}>
           <Zap size={16} /> {status || "Sync Vitals Now"}
        </button>
      </header>

      {/* STAT CARDS */}
      <div style={styles.grid}>
        <div style={styles.card}>
          <div style={styles.cardHead}><Heart size={20} color="#e11d48" /> Avg Heart Rate</div>
          <div style={styles.value}>
             {chartData.length > 0 ? Math.round(chartData.reduce((a, b) => a + b.bpm, 0) / chartData.length) : "--"} 
             <span style={styles.unit}> bpm</span>
          </div>
        </div>
        <div style={styles.card}>
          <div style={styles.cardHead}><Activity size={20} color="#0284c7" /> Total Records</div>
          <div style={styles.value}>{chartData.length} <span style={styles.unit}> logs</span></div>
        </div>
      </div>

      {/* CHART */}
      <div style={styles.chartCard}>
        <h3>Heart Rate Trends (Real-time)</h3>
        <div style={{ width: '100%', height: 300, marginTop: '20px' }}>
          {chartData.length > 0 ? (
            <ResponsiveContainer>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" hide />
                <YAxis domain={[40, 140]} />
                <Tooltip />
                <Line type="monotone" dataKey="bpm" stroke="#2563eb" strokeWidth={3} dot={{r:4}} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
             <div style={{color:'#999', marginTop:'50px', textAlign:'center'}}>
                No data yet. Click "Sync Vitals Now" to start tracking.
             </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

const styles = {
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' },
  title: { fontSize: '28px', fontWeight: 'bold', color: '#1e293b', margin: 0 },
  syncBtn: { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px', marginBottom: '24px' },
  card: { background: 'white', padding: '24px', borderRadius: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
  cardHead: { display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', fontSize: '14px', fontWeight: '600', marginBottom: '12px' },
  value: { fontSize: '36px', fontWeight: 'bold', color: '#0f172a' },
  unit: { fontSize: '16px', color: '#94a3b8', fontWeight: '400' },
  chartCard: { background: 'white', padding: '24px', borderRadius: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
};