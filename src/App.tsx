// src/App.tsx
import { useState, useEffect } from "react";
import { db, auth } from "./firebase";
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc
} from "firebase/firestore";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import type { User } from "firebase/auth"; // ✅ Type-only import

interface Lead {
  id: string;
  name: string;
  email: string;
  source: string;
  status: string;
  notes: string;
}

function App() {
  // -------- Auth State --------
  const [user, setUser] = useState<User | null>(null);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");

  // -------- CRM State --------
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [source, setSource] = useState("");
  const [notes, setNotes] = useState("");
  const [leads, setLeads] = useState<Lead[]>([]);

  const leadsCollection = collection(db, "leads");

  // -------- Auth Functions --------
  const signup = async () => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, authEmail, authPassword);
      setUser(userCredential.user);
      setAuthEmail("");
      setAuthPassword("");
    } catch (err: any) {
      alert(err.message);
    }
  };

  const login = async () => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, authEmail, authPassword);
      setUser(userCredential.user);
      setAuthEmail("");
      setAuthPassword("");
    } catch (err: any) {
      alert(err.message);
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
  };

  // -------- CRM Functions --------
  const fetchLeads = async () => {
    try {
      const data = await getDocs(leadsCollection);
      setLeads(data.docs.map(doc => ({ id: doc.id, ...(doc.data() as Lead) })));
    } catch (err) {
      console.error(err);
    }
  };

  const addLead = async () => {
    if (!name || !email || !source) return alert("Fill Name, Email, Source");
    await addDoc(leadsCollection, {
      name,
      email,
      source,
      status: "New",
      notes
    });
    setName("");
    setEmail("");
    setSource("");
    setNotes("");
    fetchLeads();
  };

  const deleteLead = async (id: string) => {
    const leadDoc = doc(db, "leads", id);
    await deleteDoc(leadDoc);
    fetchLeads();
  };

  const updateStatus = async (id: string, newStatus: string) => {
    const leadDoc = doc(db, "leads", id);
    await updateDoc(leadDoc, { status: newStatus });
    fetchLeads();
  };

  const updateNotes = async (id: string, newNotes: string) => {
    const leadDoc = doc(db, "leads", id);
    await updateDoc(leadDoc, { notes: newNotes });
    fetchLeads();
  };

  // -------- Effects --------
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u) fetchLeads();
    });
    return () => unsubscribe();
  }, []);

  // -------- Render --------
  if (!user) {
    return (
      <div style={{ padding: "20px", fontFamily: "sans-serif" }}>
        <h1>Mini CRM - Login / Sign Up</h1>
        <input
          placeholder="Email"
          value={authEmail}
          onChange={(e) => setAuthEmail(e.target.value)}
          style={{ marginRight: "5px" }}
        />
        <input
          type="password"
          placeholder="Password"
          value={authPassword}
          onChange={(e) => setAuthPassword(e.target.value)}
          style={{ marginRight: "5px" }}
        />
        <button onClick={signup} style={{ marginRight: "5px" }}>Sign Up</button>
        <button onClick={login}>Login</button>
      </div>
    );
  }

  return (
    <div style={{ padding: "20px", fontFamily: "sans-serif" }}>
      <h1>Mini CRM System</h1>
      <button onClick={logout} style={{ marginBottom: "20px" }}>Logout</button>

      {/* Add Lead Form */}
      <div style={{ marginBottom: "15px" }}>
        <input
          placeholder="Name"
          value={name}
          onChange={e => setName(e.target.value)}
          style={{ marginRight: "5px" }}
        />
        <input
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          style={{ marginRight: "5px" }}
        />
        <select
          value={source}
          onChange={e => setSource(e.target.value)}
          style={{ marginRight: "5px" }}
        >
          <option value="">Select Source</option>
          <option value="New">New</option>
          <option value="Contacted">Contacted</option>
          <option value="Converted">Converted</option>
        </select>
        <input
          placeholder="Notes"
          value={notes}
          onChange={e => setNotes(e.target.value)}
          style={{ marginRight: "5px" }}
        />
        <button onClick={addLead}>Add Lead</button>
      </div>

      {/* Leads List */}
      <h2>Leads List</h2>
      {leads.length === 0 && <p>No leads yet.</p>}
      {leads.map((lead) => (
        <div
          key={lead.id}
          style={{
            marginBottom: "10px",
            borderBottom: "1px solid #ccc",
            paddingBottom: "5px",
          }}
        >
          <strong>{lead.name}</strong> - {lead.email} - Source: {lead.source} - Status: {lead.status}
          <br />
          Notes: {lead.notes || "(No notes)"}
          <div style={{ marginTop: "5px" }}>
            <button
              onClick={() => deleteLead(lead.id)}
              style={{ marginRight: "5px" }}
            >
              Delete
            </button>
            <select
              value={lead.status}
              onChange={e => updateStatus(lead.id, e.target.value)}
              style={{ marginRight: "5px" }}
            >
              <option>New</option>
              <option>Contacted</option>
              <option>Converted</option>
            </select>
            <input
              placeholder="Update notes"
              onBlur={e => updateNotes(lead.id, e.target.value)}
              style={{ marginRight: "5px" }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export default App;
