import Layout from '../components/Layout';
import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { Calendar, Clock, Plus, CheckCircle, XCircle } from 'lucide-react';

export default function Appointments() {
  const { data: session } = useSession();
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]); // For dropdown
  
  // Form State
  const [showForm, setShowForm] = useState(false);
  const [newAppt, setNewAppt] = useState({ patient: "", date_time: "", reason: "" });

  // 1. Fetch Appointments & Patients
  useEffect(() => {
    if (session?.accessToken) {
      fetch("http://localhost:8000/appointments/", {
         headers: { "Authorization": `Token ${session.accessToken}` }
      }).then(res => res.json()).then(data => setAppointments(data));

      fetch("http://localhost:8000/patients/", {
         headers: { "Authorization": `Token ${session.accessToken}` }
      }).then(res => res.json()).then(data => setPatients(data));
    }
  }, [session]);

  // 2. Handle Booking
  async function bookAppointment(e) {
    e.preventDefault();
    const res = await fetch("http://localhost:8000/appointments/", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Token ${session.accessToken}` },
      body: JSON.stringify(newAppt)
    });
    
    if (res.ok) {
       const saved = await res.json();
       // Refresh list locally
       const patientName = patients.find(p => p.id == saved.patient)?.name || "Unknown";
       setAppointments([...appointments, { ...saved, patient_name: patientName }]);
       setShowForm(false);
    }
  }

  return (
    <Layout>
      <div style={styles.header}>
        <h2 style={{margin:0}}>Doctor Schedule</h2>
        <button style={styles.addBtn} onClick={() => setShowForm(!showForm)}>
          <Plus size={18} /> New Appointment
        </button>
      </div>

      {/* BOOKING FORM */}
      {showForm && (
        <form onSubmit={bookAppointment} style={styles.formCard}>
           <h3>Book Consultation</h3>
           <div style={styles.row}>
             <select 
                style={styles.input} 
                required 
                onChange={e => setNewAppt({...newAppt, patient: e.target.value})}
             >
                <option value="">Select Patient...</option>
                {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
             </select>
             
             <input 
                type="datetime-local" 
                style={styles.input} 
                required 
                onChange={e => setNewAppt({...newAppt, date_time: e.target.value})}
             />
           </div>
           <input 
              placeholder="Reason (e.g., Annual Checkup)" 
              style={styles.input} 
              required
              onChange={e => setNewAppt({...newAppt, reason: e.target.value})} 
           />
           <button type="submit" style={styles.submitBtn}>Confirm Booking</button>
        </form>
      )}

      {/* APPOINTMENT LIST */}
      <div style={styles.list}>
        {appointments.map(appt => (
           <div key={appt.id} style={styles.card}>
              <div style={styles.dateBox}>
                 <Calendar size={16} /> 
                 {new Date(appt.date_time).toLocaleDateString()}
                 <br/>
                 <small>{new Date(appt.date_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</small>
              </div>
              <div style={{flex:1}}>
                 <div style={styles.patientName}>{appt.patient_name}</div>
                 <div style={styles.reason}>{appt.reason}</div>
              </div>
              <div style={styles.status}>
                 {appt.status === 'Scheduled' ? <Clock size={18} color="#f59e0b"/> : <CheckCircle size={18} color="#10b981"/>}
                 {appt.status}
              </div>
           </div>
        ))}
        {appointments.length === 0 && <p style={{color:'#888', textAlign:'center'}}>No upcoming appointments.</p>}
      </div>
    </Layout>
  );
}

const styles = {
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
  addBtn: { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' },
  formCard: { background: 'white', padding: '20px', borderRadius: '12px', marginBottom: '30px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' },
  row: { display: 'flex', gap: '10px', marginBottom: '10px' },
  input: { flex: 1, padding: '10px', borderRadius: '6px', border: '1px solid #ddd', marginBottom: '10px', width: '100%' },
  submitBtn: { width: '100%', padding: '10px', background: '#10b981', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  list: { display: 'flex', flexDirection: 'column', gap: '15px' },
  card: { display: 'flex', alignItems: 'center', gap: '20px', background: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
  dateBox: { textAlign: 'center', background: '#f0f9ff', padding: '10px', borderRadius: '8px', color: '#0369a1', fontWeight: 'bold' },
  patientName: { fontSize: '18px', fontWeight: 'bold', color: '#333' },
  reason: { color: '#666' },
  status: { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', fontWeight: '600', color: '#555' }
};