import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Breadcrumbs from '../components/Breadcrumbs';
import axios from 'axios';
import { playSuccessSound } from '../utils/sound';

export default function ChatRoom() {
    const { id_chatroom } = useParams();
    const navigate = useNavigate();
    
    // Data States
    const [pesan, setPesan] = useState([]);
    const [roomInfo, setRoomInfo] = useState(null);
    const [inputPesan, setInputPesan] = useState('');
    const user = JSON.parse(localStorage.getItem('user'));
    const messagesEndRef = useRef(null);

    // UI States
    const [isClosed, setIsClosed] = useState(false);
    const [toast, setToast] = useState({ show: false, type: '', message: '' });
    const [showConfirmModal, setShowConfirmModal] = useState(false);

    // Auto-scroll hanya saat pesan bertambah
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        fetchPesan();
        const interval = setInterval(fetchPesan, 2000); // Polling sedikit diperlambat agar smooth
        return () => clearInterval(interval);
    }, [id_chatroom]);

    // Scroll ke bawah hanya jika ada pesan baru
    useEffect(() => {
        if (pesan.length > 0) {
            scrollToBottom();
        }
    }, [pesan.length]);

    const showToast = (type, message) => {
        setToast({ show: true, type, message });
        setTimeout(() => setToast({ show: false, type: '', message: '' }), 3000);
    };

    const fetchPesan = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`http://127.0.0.1:8000/api/chat/${id_chatroom}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            // Cek apakah ada data baru sebelum set state (Optimasi rendering)
            if (JSON.stringify(response.data.data) !== JSON.stringify(pesan)) {
                setPesan(response.data.data);
            }
            setRoomInfo(response.data.room_info);
            
            if (response.data.room_info.status === 'Closed') {
                setIsClosed(true);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleKirim = async (e) => {
        e.preventDefault();
        if (!inputPesan.trim()) return;

        try {
            const token = localStorage.getItem('token');
            await axios.post(`http://127.0.0.1:8000/api/chat/${id_chatroom}`, {
                isi_pesan: inputPesan
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setInputPesan('');
            fetchPesan(); 
            // Langsung scroll setelah kirim
            setTimeout(scrollToBottom, 100);
        } catch (error) {
            showToast('error', 'Gagal mengirim pesan.');
        }
    };

    const handleSelesaiClick = () => {
        setShowConfirmModal(true);
    };

    // === LOGIKA SELESAI TRANSAKSI + EVALUASI ===
    const confirmSelesai = async () => {
        setShowConfirmModal(false);
        try {
            const token = localStorage.getItem('token');
            await axios.put(`http://127.0.0.1:8000/api/chat/${id_chatroom}/close`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            setIsClosed(true);
            playSuccessSound();
            showToast('success', 'Transaksi Selesai! Terima kasih.');

            // === ARAHKAN KE EVALUASI SETELAH 2 DETIK ===
            setTimeout(() => {
                const mauEvaluasi = window.confirm("Terima kasih! Maukah Anda mengisi evaluasi singkat untuk membantu kami?");
                if (mauEvaluasi) {
                    navigate('/evaluasi');
                } else {
                    navigate('/chat-list'); // Jika tidak mau, kembali ke inbox
                }
            }, 2000);

        } catch (error) {
            console.error(error);
            showToast('error', 'Gagal menutup transaksi.');
        }
    };

    return (
        // === OUTER WRAPPER (Kunci Layar Penuh) ===
        <div className="h-screen bg-gray-100 flex flex-col overflow-hidden">
            
            {/* Navbar Tetap (Flex None) */}
            <div className="flex-none z-20">
                <Navbar />
                <Breadcrumbs />
            </div>

            {/* Toast */}
            {toast.show && (
                <div className={`fixed top-24 right-5 z-50 px-6 py-4 rounded-lg shadow-2xl text-white animate-fade-in-down flex items-center gap-2 ${
                    toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'
                }`}>
                    <span>{toast.type === 'success' ? '' : ''}</span>
                    <span className="font-bold text-sm">{toast.message}</span>
                </div>
            )}

            {/* Modal */}
            {showConfirmModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full mx-4">
                        <div className="text-center mb-4">
                            <h3 className="text-lg font-bold text-gray-800">Barang Diterima?</h3>
                            <p className="text-sm text-gray-500 mt-1">Chat akan ditutup permanen.</p>
                        </div>
                        <div className="flex gap-3">
                            <button onClick={() => setShowConfirmModal(false)} className="flex-1 py-2 border rounded-lg font-bold text-gray-600 hover:bg-gray-50">Batal</button>
                            <button onClick={confirmSelesai} className="flex-1 py-2 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700">Ya, Selesai</button>
                        </div>
                    </div>
                </div>
            )}
            
            {/* === CHAT CONTAINER UTAMA (Responsive & Center) === */}
            <div className="flex-1 flex flex-col w-full max-w-2xl mx-auto bg-white shadow-xl h-full overflow-hidden border-x border-gray-200">
                
                {/* 1. HEADER CHAT (Fixed/Flex-None) */}
                <div className="flex-none bg-white p-3 border-b flex justify-between items-center z-10 shadow-sm">
                    <div className="flex items-center gap-3">
                        <button onClick={() => navigate('/chat-list')} className="p-2 hover:bg-gray-100 rounded-full transition text-gray-600">
                            ⬅️
                        </button>
                        <div>
                            {roomInfo ? (
                                <>
                                    <h1 className="font-bold text-gray-800 leading-tight text-lg">
                                        {roomInfo.lawan_bicara}
                                    </h1>
                                    <div className="flex items-center gap-2">
                                        <span className={`w-2 h-2 rounded-full ${isClosed ? 'bg-gray-400' : 'bg-green-500'}`}></span>
                                        <p className="text-xs text-gray-500">
                                            {isClosed ? 'Sesi Berakhir' : `Topik: ${roomInfo.nama_barang}`}
                                        </p>
                                    </div>
                                </>
                            ) : (
                                <div className="h-4 w-32 bg-gray-200 rounded animate-pulse"></div>
                            )}
                        </div>
                    </div>

                    {!isClosed && (
                        <button 
                            onClick={handleSelesaiClick} 
                            className="bg-white border border-green-600 text-green-600 text-xs font-bold px-3 py-1.5 rounded-full hover:bg-green-50 transition"
                        >
                            Barang Diterima
                        </button>
                    )}
                </div>

                {/* 2. AREA PESAN (Scrollable/Flex-1) */}
                <div className="flex-1 bg-[#e5ddd5] p-4 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300">
                    <div className="space-y-3">
                        {pesan.map((msg) => {
                            const isMe = msg.id_pengguna === user.id_pengguna;
                            return (
                                <div key={msg.id_pesan} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[80%] px-3 py-2 rounded-lg shadow-sm text-sm relative pb-5 ${
                                        isMe ? 'bg-[#d9fdd3] text-gray-800 rounded-tr-none' : 'bg-white text-gray-800 rounded-tl-none'
                                    }`}>
                                        <p className="leading-relaxed">{msg.isi_pesan}</p>
                                        <div className="absolute bottom-1 right-2 flex items-center gap-1">
                                            <span className="text-[10px] text-gray-500 opacity-70">
                                                {new Date(msg.stempel_waktu).toLocaleTimeString('id-ID', {hour: '2-digit', minute:'2-digit'})}
                                            </span>
                                            {isMe && (
                                                <span className={`text-xs ${msg.dibaca ? 'text-blue-500' : 'text-gray-400'}`}>
                                                    {msg.dibaca ? '✓✓' : '✓'}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                        
                        {isClosed && (
                            <div className="text-center my-6">
                                <span className="bg-gray-200 text-gray-600 text-xs px-4 py-2 rounded-full font-bold shadow-sm">
                                    🔒 Percakapan ditutup.
                                </span>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>
                </div>

                {/* 3. INPUT AREA (Fixed/Flex-None) */}
                <div className="flex-none bg-gray-50 p-3 border-t">
                    {isClosed ? (
                        <div className="text-center text-gray-400 text-sm py-2">
                            Tidak dapat mengirim pesan pada chat yang sudah selesai.
                        </div>
                    ) : (
                        <form onSubmit={handleKirim} className="flex gap-2">
                            <input 
                                type="text" 
                                className="flex-1 border border-gray-300 p-3 rounded-full focus:outline-none focus:ring-2 focus:ring-green-500 bg-white text-sm"
                                placeholder="Ketik pesan..."
                                value={inputPesan}
                                onChange={(e) => setInputPesan(e.target.value)}
                            />
                            <button type="submit" className="bg-green-600 text-white w-12 h-12 rounded-full hover:bg-green-700 transition flex items-center justify-center shadow flex-shrink-0">
                                ➤
                            </button>
                        </form>
                    )}
                </div>

            </div>
        </div>
    );
}