import { useState } from "react";
import Auth from "./pages/Auth";
import Chat from "./pages/Chat";

const App = () => {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || null);

  const handleLoginSuccess = (t, userData) => {
    // Simpan ke State
    setToken(t);
    setUser(userData);

    // Simpan ke LocalStorage agar tidak hilang saat refresh
    localStorage.setItem('token', t);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  if (!token || !user) {
    return <Auth onLoginSuccess={handleLoginSuccess} />;
  }

  // Sekarang 'user' berisi { id: 1, username: 'nama_anda' }
  return <Chat user={user} />;
}

export default App;