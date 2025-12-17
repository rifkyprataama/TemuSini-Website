import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard'; // Import Dashboard
import BuatLaporan from './pages/BuatLaporan'; // Import Form
import AjukanKlaim from './pages/AjukanKlaim'; // <--- Import ini
import AdminDashboard from './pages/AdminDashboard';
import ChatRoom from './pages/ChatRoom'; // <--- Import
import ChatList from './pages/ChatList'; // <--- Import
import Evaluasi from './pages/Evaluasi'; // <--- Import
import NotFound from "./pages/NotFound";
import KonfirmasiPenemuan from './pages/KonfirmasiPenemuan';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Route Baru */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/lapor/:tipe" element={<BuatLaporan />} /> 
        <Route path="/klaim/:id" element={<AjukanKlaim />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/chat/:id_chatroom" element={<ChatRoom />} />
        <Route path="/chat-list" element={<ChatList />} />
        <Route path="/evaluasi" element={<Evaluasi />} />
        <Route path="*" element={<NotFound />} />
        <Route path="/temu/:id" element={<KonfirmasiPenemuan />} />
      </Routes>
    </Router>
  )
}

export default App