import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import Tooltip from './Tooltip'; // Pastikan file Tooltip.jsx sudah dibuat

export default function Navbar() {
    const navigate = useNavigate();
    const location = useLocation();
    const user = JSON.parse(localStorage.getItem('user'));
    
    // State UI
    const [notifOpen, setNotifOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    
    // State Data
    const [notifikasi, setNotifikasi] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0); 
    const [msgCount, setMsgCount] = useState(0); 
    
    const notifRef = useRef(null);
    const profileRef = useRef(null);

    useEffect(() => {
        if(user) fetchData();
        const interval = setInterval(() => { if(user) fetchData(); }, 5000);

        function handleClickOutside(event) {
            if (notifRef.current && !notifRef.current.contains(event.target)) setNotifOpen(false);
            if (profileRef.current && !profileRef.current.contains(event.target)) setProfileOpen(false);
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            clearInterval(interval);
        };
    }, []);

    const fetchData = async () => {
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };

            const resNotif = await axios.get('http://127.0.0.1:8000/api/notifikasi', { headers });
            const dataNotif = resNotif.data.data || [];
            setNotifikasi(dataNotif);
            setUnreadCount(dataNotif.filter(n => !n.is_read).length);

            const resChat = await axios.get('http://127.0.0.1:8000/api/chat/unread/count', { headers });
            setMsgCount(resChat.data.unread_count);
        } catch (error) { console.error("Gagal ambil data navbar", error); }
    };

    const handleMarkAllRead = async () => {
        try {
            const token = localStorage.getItem('token');
            await axios.put('http://127.0.0.1:8000/api/notifikasi/read-all', {}, { headers: { Authorization: `Bearer ${token}` } });
            setNotifikasi(notifikasi.map(n => ({ ...n, is_read: true })));
            setUnreadCount(0);
        } catch (error) {}
    };

    const handleReadOne = async (refId) => {
        setNotifOpen(false); 
        const updatedNotif = notifikasi.map(n => n.id === refId ? { ...n, is_read: true } : n);
        setNotifikasi(updatedNotif);
        setUnreadCount(updatedNotif.filter(n => !n.is_read).length);
        try {
            const token = localStorage.getItem('token');
            await axios.put(`http://127.0.0.1:8000/api/notifikasi/${refId}/read`, {}, { headers: { Authorization: `Bearer ${token}` } });
        } catch (error) {}
    };

    const handleLogout = async () => {
        const token = localStorage.getItem('token');
        try { await axios.post('http://127.0.0.1:8000/api/logout', {}, { headers: { Authorization: `Bearer ${token}` } }); } catch (error) {}
        localStorage.clear();
        navigate('/');
    };

    const isActive = (path) => location.pathname === path ? "bg-blue-800 text-white shadow-inner scale-105" : "text-blue-100 hover:bg-blue-700 hover:text-white hover:scale-105";

    return (
        <nav className="bg-gradient-to-r from-blue-600 to-blue-700 shadow-lg sticky top-0 z-50 transition-all duration-300">
            <div className="container mx-auto px-4 md:px-6 py-3 flex justify-between items-center">
                
                {/* LOGO (Hover Effect) */}
                <Link to="/dashboard" className="text-2xl font-bold text-white font-mono tracking-wide flex items-center gap-2 group transform hover:scale-105 transition duration-300">
                    <div className="bg-white text-blue-600 rounded-lg p-1.5 shadow-md group-hover:rotate-12 transition transform duration-300">
                        🔍
                    </div>
                    <span>TemuSini</span>
                </Link>
                
                {/* MENU TENGAH */}
                <div className="hidden md:flex items-center gap-1 bg-blue-800/30 p-1.5 rounded-full backdrop-blur-sm border border-blue-500/30">
                    <Link to="/dashboard" className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 transform ${isActive('/dashboard')}`}>
                        Beranda
                    </Link>
                    
                    <Link to="/chat-list" className={`relative px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 flex items-center gap-2 transform ${isActive('/chat-list')}`}>
                        <span>💬</span> Pesan
                        {msgCount > 0 && (
                            <span className="absolute top-0 right-1 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full border-2 border-blue-600 animate-pulse">
                                {msgCount}
                            </span>
                        )}
                    </Link>

                    <Link to="/evaluasi" className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 flex items-center gap-2 transform ${isActive('/evaluasi')}`}>
                        <span>📝</span> Evaluasi
                    </Link>
                </div>

                {/* MENU KANAN */}
                <div className="flex items-center gap-3 md:gap-5">
                    
                    {/* === NOTIFIKASI BELL (Dengan Tooltip & Hover Scale) === */}
                    <div className="relative" ref={notifRef}>
                        <Tooltip text="Lihat Notifikasi">
                            <button 
                                onClick={() => setNotifOpen(!notifOpen)} 
                                className={`relative p-2.5 rounded-full transition duration-300 focus:outline-none transform hover:scale-110 active:scale-95 ${
                                    notifOpen ? 'bg-blue-800 text-white' : 'text-blue-100 hover:bg-blue-700 hover:text-white'
                                }`}
                            >
                                <span className="text-xl">🔔</span>
                                {unreadCount > 0 && (
                                    <span className="absolute top-1 right-1 bg-yellow-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full border-2 border-blue-600">
                                        {unreadCount}
                                    </span>
                                )}
                            </button>
                        </Tooltip>

                        {/* Dropdown Notif */}
                        {notifOpen && (
                            <div className="absolute right-0 mt-3 w-80 md:w-96 bg-white text-gray-800 rounded-2xl shadow-2xl border border-gray-100 overflow-hidden animate-fade-in-up origin-top-right transform z-50">
                                <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center backdrop-blur-sm">
                                    <h3 className="font-bold text-gray-800 text-sm">Notifikasi</h3>
                                    {unreadCount > 0 && (
                                        <button onClick={handleMarkAllRead} className="text-xs text-blue-600 hover:text-blue-800 font-semibold hover:underline transition">✓ Tandai semua dibaca</button>
                                    )}
                                </div>
                                <div className="max-h-[350px] overflow-y-auto custom-scrollbar">
                                    {notifikasi.length > 0 ? (
                                        notifikasi.map((n, index) => (
                                            <Link key={index} to={n.link || '#'} onClick={() => handleReadOne(n.id)} className={`block p-4 border-b border-gray-50 hover:bg-gray-50 transition relative group ${!n.is_read ? 'bg-blue-50/60' : 'bg-white'}`}>
                                                {!n.is_read && <span className="absolute top-4 left-2 w-2 h-2 bg-blue-500 rounded-full"></span>}
                                                <div className="ml-3">
                                                    <p className={`text-sm mb-1 ${!n.is_read ? 'font-bold text-gray-900' : 'font-medium text-gray-700'}`}>{n.judul}</p>
                                                    <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">{n.pesan}</p>
                                                    <span className="text-[10px] text-gray-400 mt-2 block font-medium">{new Date(n.created_at).toLocaleDateString('id-ID', {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'})}</span>
                                                </div>
                                            </Link>
                                        ))
                                    ) : (<div className="p-8 text-center flex flex-col items-center justify-center text-gray-400"><span className="text-4xl mb-2 opacity-30">🔕</span><p className="text-sm font-medium">Tidak ada notifikasi baru.</p></div>)}
                                </div>
                                <div className="p-2 bg-gray-50 border-t border-gray-100 text-center"><span className="text-[10px] text-gray-400">Notifikasi diurutkan dari yang terbaru</span></div>
                            </div>
                        )}
                    </div>

                    {/* === PROFIL DROPDOWN (Dengan Tooltip & Hover Scale) === */}
                    <div className="relative" ref={profileRef}>
                        <Tooltip text="Profil & Akun">
                            <button 
                                onClick={() => setProfileOpen(!profileOpen)}
                                className="flex items-center gap-3 focus:outline-none hover:bg-blue-800/50 pl-1 pr-3 py-1 rounded-full transition duration-300 border border-transparent hover:border-blue-400/30 transform hover:scale-105"
                            >
                                <div className="w-9 h-9 bg-gradient-to-br from-indigo-100 to-white rounded-full flex items-center justify-center text-blue-700 font-bold shadow-sm border-2 border-blue-300">
                                    {user?.nama_lengkap?.charAt(0).toUpperCase()}
                                </div>
                                <div className="hidden md:flex flex-col items-start">
                                    <span className="text-xs text-blue-100 font-normal leading-none">Halo,</span>
                                    <span className="text-sm text-white font-bold leading-tight max-w-[80px] truncate">
                                        {user?.nama_lengkap?.split(' ')[0]}
                                    </span>
                                </div>
                                <span className="text-blue-200 text-xs ml-1">▼</span>
                            </button>
                        </Tooltip>

                        {profileOpen && (
                            <div className="absolute right-0 mt-3 w-56 bg-white text-gray-800 rounded-2xl shadow-2xl border border-gray-100 overflow-hidden animate-fade-in-up origin-top-right z-50">
                                <div className="p-5 border-b bg-gradient-to-r from-blue-50 to-white"><p className="font-bold text-gray-900 text-sm truncate">{user?.nama_lengkap}</p><p className="text-xs text-gray-500 truncate mt-0.5">{user?.email}</p><span className="mt-2 inline-block px-2 py-0.5 bg-blue-100 text-blue-700 text-[10px] font-bold rounded">{user?.unit_terkait || 'Mahasiswa'}</span></div>
                                <div className="py-2">
                                    <Link to="/dashboard" className="flex items-center gap-3 px-5 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition"><span>⚙️</span> Pengaturan Akun</Link>
                                    <Link to="/dashboard" className="flex items-center gap-3 px-5 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition"><span>❓</span> Bantuan</Link>
                                </div>
                                <div className="border-t border-gray-100 p-2"><button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition font-bold">🚪 Keluar Sekarang</button></div>
                            </div>
                        )}
                    </div>

                </div>
            </div>
        </nav>
    );
}