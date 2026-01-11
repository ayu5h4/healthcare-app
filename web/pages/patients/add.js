import Layout from '../../components/Layout';
import { useRouter } from 'next/router';
import { useSession } from "next-auth/react";
import { useState } from "react";
import { UserPlus, Save, X } from 'lucide-react';

export default function AddPatient() {
  const router = useRouter();
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    gender: "Male",
    condition: "",
    status: "Stable"
  });

  // Handle Input Changes
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Submit to Backend
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("http://localhost:8000/patients/", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Token ${session.accessToken}` 
        },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        alert("Patient Added Successfully!");
        router.push("/patients"); // Go back to list
      } else {
        const error = await res.json();
        alert("Error: " + JSON.stringify(error));
      }
    } catch (err) {
      console.error(err);
      alert("Failed to connect to server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div style={styles.container}>
        <div style={styles.header}>
            <h2 style={{margin:0, display:'flex', alignItems:'center', gap:'10px'}}>
               <UserPlus size={24} color="#2563eb"/> Add New Patient
            </h2>
            <button onClick={() => router.back()} style={styles.cancelBtn}>
                <X size={18} /> Cancel
            </button>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
            {/* Name */}
            <div style={styles.group}>
                <label style={styles.label}>Full Name</label>
                <input 
                  name="name" 
                  required 
                  style={styles.input} 
                  placeholder="e.g. John Doe"
                  onChange={handleChange}
                />
            </div>

            {/* Age & Gender Row */}
            <div style={styles.row}>
                <div style={styles.group}>
                    <label style={styles.label}>Age</label>
                    <input 
                      name="age" 
                      type="number" 
                      required 
                      style={styles.input} 
                      placeholder="e.g. 45"
                      onChange={handleChange}
                    />
                </div>
                <div style={styles.group}>
                    <label style={styles.label}>Gender</label>
                    <select name="gender" style={styles.select} onChange={handleChange}>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                    </select>
                </div>
            </div>

            {/* Condition */}
            <div style={styles.group}>
                <label style={styles.label}>Primary Condition / Diagnosis</label>
                <input 
                  name="condition" 
                  required 
                  style={styles.input} 
                  placeholder="e.g. Hypertension, Diabetes Type 2..."
                  onChange={handleChange}
                />
            </div>

            {/* Status */}
            <div style={styles.group}>
                <label style={styles.label}>Current Status</label>
                <select name="status" style={styles.select} onChange={handleChange}>
                    <option value="Stable">Stable</option>
                    <option value="Recovering">Recovering</option>
                    <option value="Critical">Critical</option>
                </select>
            </div>

            <hr style={{border:'0', borderTop:'1px solid #eee', margin:'20px 0'}}/>

            <button type="submit" style={styles.submitBtn} disabled={loading}>
                <Save size={18} /> {loading ? "Saving..." : "Save Patient Record"}
            </button>
        </form>
      </div>
    </Layout>
  );
}

const styles = {
  container: { maxWidth: '600px', margin: '0 auto', background: 'white', borderRadius: '16px', padding: '30px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' },
  form: { display: 'flex', flexDirection: 'column', gap: '20px' },
  row: { display: 'flex', gap: '20px' },
  group: { flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' },
  label: { fontSize: '14px', fontWeight: 'bold', color: '#475569' },
  input: { padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '16px', outline: 'none' },
  select: { padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '16px', background: 'white', cursor: 'pointer' },
  
  submitBtn: { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', padding: '14px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', transition: '0.2s' },
  cancelBtn: { display: 'flex', alignItems: 'center', gap: '5px', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }
};