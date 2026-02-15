import { useState } from "react";
import { auth } from "./firebase";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from "firebase/auth";

function Auth({ setUser }: { setUser: any }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Sign up
  const signup = async () => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      setUser(userCredential.user);
      alert("Sign-up successful!");
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Login
  const login = async () => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      setUser(userCredential.user);
      alert("Logged in!");
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Logout
  const logout = async () => {
    await signOut(auth);
    setUser(null);
  };

  return (
    <div style={{ marginBottom: "20px" }}>
      {!auth.currentUser ? (
        <>
          <input
            placeholder="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            style={{ marginRight: "5px" }}
          />
          <input
            placeholder="Password"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            style={{ marginRight: "5px" }}
          />
          <button onClick={signup} style={{ marginRight: "5px" }}>Sign Up</button>
          <button onClick={login}>Login</button>
        </>
      ) : (
        <button onClick={logout}>Logout</button>
      )}
    </div>
  );
}

export default Auth;
