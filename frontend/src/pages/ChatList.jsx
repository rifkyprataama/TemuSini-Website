import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Breadcrumbs from '../components/Breadcrumbs';
import axios from 'axios';

export default function ChatList() {
    const [chats, setChats] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchChats();
        // Auto refresh setiap 5 detik agar pesan baru masuk realtime
        const interval = setInterval(fetchChats, 5000); 
        return () => clearInterval(interval);
    }, []);

    const fetchChats = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://127.0.0.1:8000/api/chat', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setChats(response.data.data);
            setIsLoading(false);
        } catch (error) {
            console.error(error);
            setIsLoading(false);
        }
    };

    // Format Waktu Pintar (Realtime Indonesia)
    const formatTime = (isoString) => {
        if (!isoString) return ''; // Cegah error 1970 jika data kosong
        
        const date = new Date(isoString);
        
        // Cek apakah tanggal valid? Jika tahun 1970, jangan tampilkan
        if (date.getFullYear() === 1970) return 'Baru saja';

        const now = new Date();
        const isToday = date.toDateString() === now.toDateString();
        
        // Opsi format Indonesia
        if (isToday) {
            return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }); // Cth: 14:30
        } else {
            return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }); // Cth: 10 Des
        }
    };

    // Skeleton Loader
    const SkeletonItem = () => (
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4 animate-pulse">
            <div className="w-16 h-16 bg-gray-200 rounded-lg"></div>
            <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            <Navbar />
            <Breadcrumbs />
            
            <div className="container mx-auto p-6 max-w-2xl">
                {/* Header dengan Counter */}
                <h1 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                    Kotak Masuk
                    {chats.length > 0 && (
                        <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full shadow-sm">
                            {chats.length}
                        </span>
                    )}
                </h1>
                
                <div className="space-y-3">
                    {isLoading ? (
                        <>
                            <SkeletonItem />
                            <SkeletonItem />
                            <SkeletonItem />
                        </>
                    ) : chats.length > 0 ? (
                        chats.map((room) => (
                            <Link 
                                key={room.id_chatroom} 
                                to={`/chat/${room.id_chatroom}`}
                                className="block bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition flex gap-4 items-center group transform hover:-translate-y-0.5 duration-200"
                            >
                                {/* FOTO BARANG (Thumbnail) */}
                                <div className="relative w-14 h-14 flex-shrink-0">
                                    {room.foto ? (
                                        <img 
                                            src={`http://127.0.0.1:8000/storage/${room.foto}`} 
                                            className="w-full h-full object-cover rounded-lg border border-gray-200 group-hover:brightness-95 transition" 
                                            alt="Barang"
                                        />
                                    ) : (
                                        <div className="w-full h-full bg-blue-50 rounded-lg flex items-center justify-center text-xl border border-blue-100 text-blue-300">
                                            📦
                                        </div>
                                    )}
                                    {/* Indikator Online (Opsional, hiasan visual) */}
                                    {room.status_chat === 'Active' && (
                                        <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full"></span>
                                    )}
                                </div>

                                {/* KONTEN PESAN */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-baseline mb-1">
                                        {/* NAMA LAWAN (Bukan Nama Barang) */}
                                        <h3 className="font-bold text-gray-800 truncate text-lg group-hover:text-blue-600 transition">
                                            {room.lawan_bicara}
                                        </h3>
                                        {/* WAKTU TERAKHIR */}
                                        <span className="text-xs text-gray-400 whitespace-nowrap ml-2 font-medium">
                                            {formatTime(room.last_time)}
                                        </span>
                                    </div>
                                    
                                    {/* Konteks Topik Barang */}
                                    <div className="flex items-center gap-1 mb-1">
                                        <span className="text-[10px] uppercase font-bold text-gray-400 bg-gray-100 px-1.5 rounded">TOPIK</span>
                                        <p className="text-xs text-blue-500 font-medium truncate">{room.barang}</p>
                                    </div>
                                    
                                    {/* Preview Pesan Terakhir */}
                                    <div className="flex justify-between items-center">
                                        <p className={`text-sm truncate max-w-[85%] ${room.unread_count > 0 ? 'font-bold text-gray-900' : 'text-gray-500'}`}>
                                            {room.last_message}
                                        </p>
                                        
                                        {/* Badge Pesan Belum Dibaca */}
                                        {room.unread_count > 0 && (
                                            <span className="bg-green-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm animate-pulse">
                                                {room.unread_count}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Panah Navigasi */}
                                <div className="text-gray-300 group-hover:text-blue-500 transition px-1">
                                    ➤
                                </div>
                            </Link>
                        ))
                    ) : (
                        // EMPTY STATE
                        <div className="py-16 text-center bg-white rounded-xl border border-dashed border-gray-300">
                            <div className="text-6xl mb-4 grayscale opacity-30">📭</div>
                            <h3 className="text-xl font-bold text-gray-400">Kotak Masuk Kosong</h3>
                            <p className="text-gray-400 text-sm mt-2 max-w-xs mx-auto">
                                Percakapan akan muncul otomatis setelah klaim barang disetujui oleh Admin.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}