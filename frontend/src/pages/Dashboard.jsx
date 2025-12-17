import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { Link, useNavigate } from 'react-router-dom'; // Pastikan Link diimport
import axios from 'axios';
// Import Icon dari Lucide
import { Search, X, Mic } from 'lucide-react'; 
// Import Hook Suara
import useSpeechRecognition from '../hooks/useSpeechRecognition'; 

export default function Dashboard() {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user')); 

    // State Data
    const [laporan, setLaporan] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    
    // State Filter & Search
    const [keyword, setKeyword] = useState('');
    const [activeCategory, setActiveCategory] = useState('Semua'); 
    const [activeTab, setActiveTab] = useState('temuan'); 
    
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState({ show: false, type: '', message: '' });

    // === INTEGRASI VOICE SEARCH ===
    const { text, isListening, startListening, isSupported } = useSpeechRecognition();

    useEffect(() => {
        if (text) setKeyword(text);
    }, [text]);

    const categories = ['Semua', 'Elektronik', 'Dokumen (KTM/KTP)', 'Pakaian/Aksesoris', 'Kunci', 'Lainnya'];

    useEffect(() => {
        fetchLaporan();
    }, []);

    // Filter Logic
    useEffect(() => {
        // HANYA TAMPILKAN YANG STATUSNYA OPEN
        let data = laporan.filter(item => item.status_laporan === 'Open');

        if (activeTab === 'temuan') {
            data = data.filter(item => item.jenis_laporan === 'Temuan');
        } else {
            data = data.filter(item => item.jenis_laporan === 'Kehilangan');
        }

        if (activeCategory !== 'Semua') {
            data = data.filter(item => item.kategori_barang === activeCategory);
        }

        if (keyword) {
            const lowerKeyword = keyword.toLowerCase();
            data = data.filter(item => 
                item.nama_barang.toLowerCase().includes(lowerKeyword) ||
                item.lokasi.toLowerCase().includes(lowerKeyword)
            );
        }

        setFilteredData(data);
    }, [laporan, activeTab, activeCategory, keyword]);

    const fetchLaporan = async () => {
        setLoading(true);
        try {
            await new Promise(r => setTimeout(r, 600));
            const response = await axios.get(`http://127.0.0.1:8000/api/laporan`);
            setLaporan(response.data.data);
            setLoading(false);
        } catch (error) {
            console.error(error);
            setLoading(false);
        }
    };

    const timeAgo = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const seconds = Math.floor((now - date) / 1000);
        
        // Penanganan jika waktu server sedikit lebih maju dari browser (detik negatif)
        if (seconds < 5) return "Baru saja"; 

        let interval = seconds / 31536000;
        if (interval > 1) return Math.floor(interval) + " tahun lalu";
        interval = seconds / 2592000;
        if (interval > 1) return Math.floor(interval) + " bulan lalu";
        interval = seconds / 86400;
        if (interval > 1) return Math.floor(interval) + " hari lalu";
        interval = seconds / 3600;
        if (interval > 1) return Math.floor(interval) + " jam lalu";
        interval = seconds / 60;
        if (interval > 1) return Math.floor(interval) + " menit lalu";
        return Math.floor(seconds) + " detik lalu";
    };

    const SkeletonCard = () => (
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 animate-pulse">
            <div className="h-48 bg-gray-200 rounded-xl mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 pb-20 relative font-sans">
            <Navbar />
            
            {/* HERO SEARCH SECTION */}
            <div className="bg-gradient-to-r from-blue-700 to-indigo-800 pt-12 pb-24 px-6 rounded-b-[3rem] shadow-xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
                <div className="container mx-auto text-center relative z-10 max-w-4xl">
                    <h1 className="text-3xl md:text-5xl font-bold text-white mb-6 font-mono tracking-tight">
                        Cari Barang Hilang?
                    </h1>
                    
                    {/* SEARCH BAR */}
                    <div className={`bg-white p-2 rounded-full shadow-2xl flex items-center pl-4 pr-2 transform transition duration-300 ${isListening ? 'ring-4 ring-red-400 scale-105' : 'hover:scale-[1.01]'}`}>
                        <Search className={`w-6 h-6 ml-2 ${isListening ? 'text-red-500 animate-pulse' : 'text-gray-400'}`} />
                        <input 
                            type="text" 
                            value={keyword}
                            placeholder={isListening ? "Silakan bicara sekarang..." : "Ketik nama barang, lokasi, atau ciri-ciri..."} 
                            className="flex-1 py-3 px-4 outline-none text-gray-700 text-lg placeholder-gray-400 bg-transparent"
                            onChange={(e) => setKeyword(e.target.value)}
                        />
                        <div className="flex items-center gap-2 mr-2">
                            {keyword && (
                                <button onClick={() => setKeyword('')} className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition">
                                    <X className="w-5 h-5" />
                                </button>
                            )}
                            {isSupported && (
                                <button 
                                    onClick={startListening}
                                    disabled={isListening}
                                    className={`p-3 rounded-full transition-all duration-300 ${isListening ? 'bg-red-500 text-white animate-pulse' : 'text-blue-600 hover:bg-blue-50'}`}
                                >
                                    <Mic className="w-6 h-6" />
                                </button>
                            )}
                        </div>
                        <button className="hidden md:block bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-full font-bold transition shadow-md">
                            Cari
                        </button>
                    </div>

                    <div className="flex justify-center gap-4 mt-8">
                        <Link to="/lapor/Kehilangan" className="bg-red-500/90 hover:bg-red-500 text-white px-6 py-2 rounded-full text-sm font-bold backdrop-blur-sm border border-red-400 transition hover:-translate-y-1 shadow-lg">
                            Saya Kehilangan
                        </Link>
                        <Link to="/lapor/Temuan" className="bg-green-500/90 hover:bg-green-500 text-white px-6 py-2 rounded-full text-sm font-bold backdrop-blur-sm border border-green-400 transition hover:-translate-y-1 shadow-lg">
                            Saya Menemukan
                        </Link>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 md:px-8 -mt-10 relative z-20">
                {/* FILTER SECTION */}
                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 mb-8">
                    <div className="flex justify-center border-b border-gray-100 mb-6">
                        <button onClick={() => setActiveTab('temuan')} className={`pb-4 px-8 font-bold text-lg transition border-b-4 ${activeTab === 'temuan' ? 'border-green-500 text-green-600' : 'border-transparent text-gray-400 hover:text-gray-600'}`}>
                            Barang Temuan
                        </button>
                        <button onClick={() => setActiveTab('kehilangan')} className={`pb-4 px-8 font-bold text-lg transition border-b-4 ${activeTab === 'kehilangan' ? 'border-red-500 text-red-600' : 'border-transparent text-gray-400 hover:text-gray-600'}`}>
                            Info Kehilangan
                        </button>
                    </div>
                    <div className="flex flex-wrap gap-3 justify-center">
                        {categories.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setActiveCategory(cat)}
                                className={`px-5 py-2 rounded-full text-sm font-medium transition-all transform hover:scale-105 ${activeCategory === cat ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>

                {/* GRID BARANG */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {loading ? (
                        [1,2,3,4].map(i => <SkeletonCard key={i} />)
                    ) : filteredData.length > 0 ? (
                        filteredData.map((item) => {
                            const isMyReport = user && user.id_pengguna === item.id_pengguna;
                            
                            return (
                                <div key={item.id_laporan} className="group relative bg-white rounded-2xl shadow-sm hover:shadow-2xl border border-gray-100 overflow-hidden transition-all duration-300 transform hover:-translate-y-2">
                                    <div className="h-56 bg-gray-100 overflow-hidden relative">
                                        <img 
                                            src={item.foto_barang ? `http://127.0.0.1:8000/storage/${item.laporan_images || item.foto_barang}` : "https://via.placeholder.com/400?text=No+Image"} 
                                            alt={item.nama_barang}
                                            className="w-full h-full object-cover transition duration-700 group-hover:scale-110"
                                            onError={(e) => {e.target.onerror = null; e.target.src="https://via.placeholder.com/400x300?text=No+Image"}}
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-60"></div>
                                        <span className="absolute top-3 right-3 bg-white/20 backdrop-blur-md text-white text-xs font-bold px-3 py-1 rounded-full border border-white/30">
                                            {item.kategori_barang}
                                        </span>
                                        <span className="absolute bottom-3 left-3 text-white text-xs font-medium flex items-center gap-1">
                                            {timeAgo(item.tanggal_laporan)}
                                        </span>
                                    </div>

                                    <div className="p-5">
                                        <h3 className="text-lg font-bold text-gray-800 mb-1 line-clamp-1 group-hover:text-blue-600 transition">
                                            {item.nama_barang}
                                        </h3>
                                        <p className="text-sm text-gray-500 mb-3 flex items-center gap-1">
                                            📍 {item.lokasi}
                                        </p>
                                        <p className="text-gray-600 text-sm line-clamp-2 mb-4 bg-gray-50 p-2 rounded-lg italic border-l-2 border-gray-300">
                                            "{item.deskripsi_publik}"
                                        </p>

                                        <div className="mt-auto">
                                            {isMyReport ? (
                                                <button disabled className="w-full bg-gray-100 text-gray-400 py-2.5 rounded-xl font-bold text-sm cursor-not-allowed border border-gray-200">
                                                    Laporan Anda
                                                </button>
                                            ) : (
                                                // === PERBAIKAN LOGIKA DISINI ===
                                                // Jika 'Temuan' -> Klik Klaim -> Pergi ke /klaim/:id
                                                // Jika 'Kehilangan' -> Klik Saya Menemukan -> Pergi ke /temu/:id
                                                item.jenis_laporan === 'Temuan' ? (
                                                    <Link 
                                                        to={`/klaim/${item.id_laporan}`} 
                                                        className="block text-center w-full bg-blue-600 text-white py-2.5 rounded-xl font-bold text-sm hover:bg-blue-700 transition shadow-lg shadow-blue-200"
                                                    >
                                                        Klaim Barang Ini
                                                    </Link>
                                                ) : (
                                                    <Link 
                                                        to={`/temu/${item.id_laporan}`}
                                                        className="block text-center w-full bg-green-50 border border-green-200 text-green-700 py-2.5 rounded-xl font-bold text-sm hover:bg-green-100 transition"
                                                    >
                                                        Saya Menemukannya
                                                    </Link>
                                                )
                                                // ===============================
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <div className="col-span-full py-20 text-center">
                            <div className="text-6xl mb-4 grayscale opacity-30">📦</div>
                            <h3 className="text-xl font-bold text-gray-400">Tidak ada data ditemukan</h3>
                            <p className="text-gray-400 text-sm mt-1">Status semua barang mungkin sudah 'Proses' atau tidak ada yang cocok.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}