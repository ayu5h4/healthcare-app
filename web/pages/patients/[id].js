import Layout from '../../components/Layout';
import { useRouter } from 'next/router';
import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { User, Activity, ArrowLeft, BrainCircuit } from 'lucide-react';

export default function PatientDetail() {
  const router = useRouter();
  const { id } = router.query; // Get the patient ID from the URL (e.g., /patients/1)
  const { data: session } = useSession();
  
  const [patient, setPatient] = useState(null);
  const [aiResult, setAiResult] = useState(null); // Stores the AI prediction
  const [loadingAI, setLoadingAI] = useState(false);

  // 1. Fetch Patient Data when page loads
  useEffect(() => {
    if (id && session?.accessToken) {
      fetch(`http://localhost:8000/patients/${id}/`, {
        headers: { "Authorization": `Token ${session.accessToken}` }
      })
      .then(res => res.json())
      .then(data => setPatient(data))
      .catch(err => console.error(err));
    }
  }, [id, session]);

  // 2. Function to call the AI Backend
  async function runAIAnalysis() {
    if (!patient) return;
    setLoadingAI(true);
    
    // In a real app, you would fetch the latest vitals from the history.
    // Here we simulate "current" vitals that might trigger a risk.
    const payload = {
      age: patient.age,
      heart_rate: 110, // Simulated High Heart Rate
      bp_systolic: 145 // Simulated High BP
    };

    try {
      const res = await fetch("http://localhost:8000/predict/", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Token ${session.accessToken}` 
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      setAiResult(data);
    } catch (e) {
      alert("Failed to connect to AI Engine");
    } finally {
      setLoadingAI(false);
    }
  }

  if (!patient) return <Layout><div style={{padding:'40px'}}>Loading profile...</div></Layout>;

  return (
    <Layout>
      <button onClick={() => router.back()} style={styles.backBtn}>
        <ArrowLeft size={16} /> Back to Directory
      </button>

      {/* HEADER SECTION */}
      <div style={styles.header}>
        <div style={styles.avatarPlaceholder}><User size={40} color="#fff" /></div>
        <div>
          <h1 style={styles.name}>{patient.name}</h1>
          <p style={styles.meta}>ID: #{patient.id} • {patient.gender} • {patient.age} Years Old</p>
        </div>
        <div style={styles.statusBadge}>{patient.status}</div>
      </div>

      {/* DETAILS GRID */}
      <div style={styles.grid}>
        <div style={styles.card}>
            <h3>Primary Condition</h3>
            <p style={{fontSize: '18px', color: '#334155'}}>{patient.condition}</p>
        </div>
        <div style={styles.card}>
            <h3>Assigned Doctor</h3>
            <p style={{fontSize: '18px', color: '#334155'}}>Dr. {session?.user?.name || "Unknown"}</p>
        </div>
      </div>

      {/* --- NEW: AI ANALYSIS SECTION --- */}
      <div style={{marginTop: '40px', marginBottom: '30px'}}>
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'15px'}}>
           <h3 style={{margin:0}}>AI Health Insights</h3>
           <button onClick={runAIAnalysis} style={styles.aiButton} disabled={loadingAI}>
             <BrainCircuit size={18} /> {loadingAI ? "Analyzing..." : "Run Risk Analysis"}
           </button>
        </div>

        {aiResult && (
          <div style={{
            padding: '20px', 
            borderRadius: '12px', 
            background: aiResult.category === 'High Risk' ? '#fee2e2' : '#f0f9ff',
            border: aiResult.category === 'High Risk' ? '1px solid #ef4444' : '1px solid #0ea5e9'
          }}>
            <h4 style={{margin: '0 0 10px 0', color: '#1e293b', fontSize: '18px'}}>
               Assessment: {aiResult.category} (Risk Score: {aiResult.risk_score}/100)
            </h4>
            <p style={{margin: 0, color: '#475569', fontWeight: '500'}}>{aiResult.recommendation}</p>
            
            {aiResult.reasons.length > 0 && (
              <div style={{marginTop: '15px'}}>
                <span style={{fontSize:'12px', color:'#64748b', fontWeight:'bold'}}>DETECTED FACTORS:</span>
                <ul style={{marginTop: '5px', color: '#64748b', paddingLeft: '20px'}}>
                  {aiResult.reasons.map(r => <li key={r}>{r}</li>)}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* MEDICAL HISTORY LIST */}
      <h3>Medical History</h3>
      <div style={styles.historyCard}>
        {patient.records && patient.records.length > 0 ? (
           patient.records.map((record, index) => (
             <div key={index} style={styles.recordItem}>
                <div style={styles.iconBox}><Activity size={18} color="#2563eb"/></div>
                <div>
                   <div style={styles.recordType}>{record.report_type}</div>
                   <div style={styles.recordDate}>{record.date}</div>
                   <div style={styles.recordDetails}>{record.details}</div>
                </div>
             </div>
           ))
        ) : (
            <div style={{padding: '20px', color: '#94a3b8'}}>No medical records found.</div>
        )}
      </div>
    </Layout>
  );
}

// --- STYLES ---
const styles = {
  backBtn: { display: 'flex', alignItems: 'center', gap: '8px', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', marginBottom: '20px' },
  header: { display: 'flex', alignItems: 'center', gap: '20px', background: 'white', padding: '30px', borderRadius: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '30px' },
  avatarPlaceholder: { width: '80px', height: '80px', borderRadius: '50%', background: '#cbd5e1', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  name: { margin: 0, fontSize: '28px', color: '#1e293b' },
  meta: { margin: '5px 0 0 0', color: '#64748b' },
  statusBadge: { marginLeft: 'auto', background: '#dcfce7', color: '#166534', padding: '8px 16px', borderRadius: '20px', fontWeight: 'bold' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' },
  card: { background: 'white', padding: '24px', borderRadius: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
  
  // AI Button Style
  aiButton: { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', background: 'linear-gradient(45deg, #4f46e5, #9333ea)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', boxShadow: '0 4px 12px rgba(147, 51, 234, 0.3)' },

  historyCard: { background: 'white', borderRadius: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden', marginTop: '15px' },
  recordItem: { display: 'flex', gap: '15px', padding: '20px', borderBottom: '1px solid #f1f5f9' },
  iconBox: { width: '40px', height: '40px', borderRadius: '8px', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  recordType: { fontWeight: 'bold', color: '#1e293b' },
  recordDate: { fontSize: '12px', color: '#94a3b8', marginBottom: '4px' },
  recordDetails: { color: '#475569' }
};