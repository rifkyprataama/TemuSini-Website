import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function AdminDashboard() {
    const navigate = useNavigate();
    
    // Data
    const [stats, setStats] = useState({ total_laporan: 0, barang_kembali: 0, verifikasi_pending: 0 });
    const [antrean, setAntrean] = useState([]);
    const [riwayat, setRiwayat] = useState([]);
    const [filteredRiwayat, setFilteredRiwayat] = useState([]); 
    
    // UI
    const [activeTab, setActiveTab] = useState('antrean');
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [toast, setToast] = useState({ show: false, type: '', message: '' });
    const [searchTerm, setSearchTerm] = useState('');

    // === STATE UNTUK MODAL KONFIRMASI (PENGGANTI ALERT KAKU) ===
    const [confirmationModal, setConfirmationModal] = useState({ 
        show: false, 
        id: null, 
        status: null 
    });

    useEffect(() => {
        fetchDashboardData();
    }, []);

    useEffect(() => {
        if (searchTerm === '') {
            setFilteredRiwayat(riwayat);
        } else {
            const lower = searchTerm.toLowerCase();
            const filtered = riwayat.filter(item => 
                item.laporan.nama_barang.toLowerCase().includes(lower) ||
                item.pengguna.nama_lengkap.toLowerCase().includes(lower) ||
                item.pengguna.nim_nip.includes(lower)
            );
            setFilteredRiwayat(filtered);
        }
    }, [searchTerm, riwayat]);

    const showToast = (type, message) => {
        setToast({ show: true, type, message });
        setTimeout(() => setToast({ show: false, type: '', message: '' }), 3000);
    };

    const fetchDashboardData = async (manualRefresh = false) => {
        if (manualRefresh) setIsRefreshing(true);
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://127.0.0.1:8000/api/admin/dashboard', {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            setStats(response.data.stats);
            setAntrean(response.data.antrean);
            setRiwayat(response.data.riwayat);
            setFilteredRiwayat(response.data.riwayat);
            
            if (manualRefresh) {
                setTimeout(() => {
                    setIsRefreshing(false);
                    showToast('success', 'Data berhasil diperbarui!');
                }, 800);
            } else {
                setIsLoading(false);
            }
        } catch (error) {
            console.error(error);
            setIsLoading(false);
            setIsRefreshing(false);
        }
    };

    // 1. FUNGSI MEMBUKA MODAL (Gantikan window.confirm)
    const bukaModalVerifikasi = (id_klaim, status) => {
        setConfirmationModal({ show: true, id: id_klaim, status: status });
    };

    // 2. FUNGSI EKSEKUSI API (Dipanggil saat klik YA di Modal)
    const prosesVerifikasi = async () => {
        const { id, status } = confirmationModal;
        
        // Tutup modal dulu agar UI responsif
        setConfirmationModal({ show: false, id: null, status: null });

        try {
            const token = localStorage.getItem('token');
            await axios.put(`http://127.0.0.1:8000/api/klaim/${id}/verifikasi`, {
                status_klaim: status,
                catatan_verifikasi: status === 'Approved' ? 'Data cocok.' : 'Bukti tidak valid.'
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            showToast(status === 'Approved' ? 'success' : 'info', `Klaim berhasil di-${status}!`);
            fetchDashboardData(); 
        } catch (error) {
            showToast('error', 'Gagal memproses verifikasi.');
        }
    };

    const handleLogout = () => {
        localStorage.clear();
        navigate('/');
    };

    const formatTanggal = (isoString) => {
        if(!isoString) return '-';
        return new Date(isoString).toLocaleDateString('id-ID', {
            day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false
        });
    };

    return (
        <div className="min-h-screen bg-gray-100 font-sans relative pb-20">
            
            {/* === CUSTOM CONFIRMATION MODAL (PENGGANTI ALERT) === */}
            {confirmationModal.show && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in px-4">
                    <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full transform transition-all scale-100">
                        <div className="text-center mb-6">
                            <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center text-3xl mb-4 ${
                                confirmationModal.status === 'Approved' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                            }`}>
                                {confirmationModal.status === 'Approved' ? '✅' : '❌'}
                            </div>
                            <h3 className="text-xl font-bold text-gray-800">
                                {confirmationModal.status === 'Approved' ? 'Setujui Klaim Ini?' : 'Tolak Klaim Ini?'}
                            </h3>
                            <p className="text-sm text-gray-500 mt-2">
                                {confirmationModal.status === 'Approved' 
                                    ? 'Aksi ini akan membuka ruang chat antara Penemu dan Pengklaim.' 
                                    : 'Pengklaim akan diberitahu bahwa bukti tidak valid.'}
                            </p>
                        </div>
                        <div className="flex gap-3">
                            <button 
                                onClick={() => setConfirmationModal({ show: false, id: null, status: null })} 
                                className="flex-1 py-3 border border-gray-300 rounded-xl font-bold text-gray-600 hover:bg-gray-50 transition"
                            >
                                Batal
                            </button>
                            <button 
                                onClick={prosesVerifikasi} 
                                className={`flex-1 py-3 rounded-xl font-bold text-white shadow-lg transition transform active:scale-95 ${
                                    confirmationModal.status === 'Approved' 
                                    ? 'bg-green-600 hover:bg-green-700' 
                                    : 'bg-red-600 hover:bg-red-700'
                                }`}
                            >
                                Ya, {confirmationModal.status === 'Approved' ? 'Setujui' : 'Tolak'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* TOAST (Notifikasi Sukses/Gagal) */}
            {toast.show && (
                <div className={`fixed top-24 right-5 z-50 px-6 py-4 rounded-lg shadow-2xl animate-fade-in-down text-white flex items-center gap-2 ${
                    toast.type === 'success' ? 'bg-green-600' : (toast.type === 'error' ? 'bg-red-600' : 'bg-blue-600')
                }`}>
                    <span>{toast.type === 'success' ? '✅' : 'ℹ️'}</span>
                    <span className="font-bold text-sm">{toast.message}</span>
                </div>
            )}

            {/* NAVBAR */}
            <nav className="bg-slate-900 text-white p-4 shadow-lg sticky top-0 z-40">
                <div className="container mx-auto flex justify-between items-center px-4">
                    <div className="flex items-center gap-3">
                        <span className="text-2xl"></span>
                        <div>
                            <h1 className="font-bold text-lg leading-tight">Admin Panel</h1>
                            <p className="text-xs text-gray-400">Monitoring & Validasi</p>
                        </div>
                    </div>
                    <button onClick={handleLogout} className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded text-sm transition shadow font-medium">
                        Keluar
                    </button>
                </div>
            </nav>

            <div className="container mx-auto p-6 max-w-6xl">
                
                {/* 1. STATISTIK CARDS */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex items-center gap-4">
                        <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-2xl">📦</div>
                        <div>
                            <p className="text-gray-500 text-xs font-bold uppercase">Total Laporan</p>
                            <h3 className="text-2xl font-bold text-gray-800">{stats.total_laporan}</h3>
                        </div>
                    </div>
                    <div 
                        onClick={() => setActiveTab('antrean')}
                        className={`p-6 rounded-xl shadow-sm border flex items-center gap-4 cursor-pointer transition transform hover:-translate-y-1 ${
                            activeTab === 'antrean' ? 'bg-yellow-50 border-yellow-300 ring-2 ring-yellow-200' : 'bg-white border-gray-200 hover:shadow-md'
                        }`}
                    >
                        <div className="w-12 h-12 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center text-2xl">⏳</div>
                        <div>
                            <p className="text-gray-500 text-xs font-bold uppercase">Butuh Verifikasi</p>
                            <h3 className="text-2xl font-bold text-gray-800">{stats.verifikasi_pending}</h3>
                            <p className="text-[10px] text-blue-500 mt-1 font-medium">Klik untuk melihat</p>
                        </div>
                    </div>
                    <div 
                        onClick={() => setActiveTab('riwayat')}
                        className={`p-6 rounded-xl shadow-sm border flex items-center gap-4 cursor-pointer transition transform hover:-translate-y-1 ${
                            activeTab === 'riwayat' ? 'bg-green-50 border-green-300 ring-2 ring-green-200' : 'bg-white border-gray-200 hover:shadow-md'
                        }`}
                    >
                        <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-2xl">🤝</div>
                        <div>
                            <p className="text-gray-500 text-xs font-bold uppercase">Barang Kembali</p>
                            <h3 className="text-2xl font-bold text-gray-800">{stats.barang_kembali}</h3>
                            <p className="text-[10px] text-blue-500 mt-1 font-medium">Klik untuk riwayat</p>
                        </div>
                    </div>
                </div>

                {/* TABS & ACTION */}
                <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                    <div className="flex bg-white p-1 rounded-lg shadow-sm border border-gray-200">
                        <button onClick={() => setActiveTab('antrean')} className={`px-6 py-2 rounded-md text-sm font-bold transition ${activeTab === 'antrean' ? 'bg-slate-800 text-white shadow' : 'text-gray-500 hover:bg-gray-50'}`}>Antrean ({antrean.length})</button>
                        <button onClick={() => setActiveTab('riwayat')} className={`px-6 py-2 rounded-md text-sm font-bold transition ${activeTab === 'riwayat' ? 'bg-slate-800 text-white shadow' : 'text-gray-500 hover:bg-gray-50'}`}>Riwayat Selesai</button>
                    </div>
                    <button onClick={() => fetchDashboardData(true)} className="text-blue-600 hover:text-blue-800 text-sm flex items-center gap-2 font-bold transition" disabled={isRefreshing}><span className={`text-lg ${isRefreshing ? 'animate-spin' : ''}`}>🔄</span> Refresh Data</button>
                </div>

                {/* CONTENT AREA */}
                {isLoading ? (
                    <div className="text-center py-20 text-gray-500">Memuat data...</div>
                ) : (
                    <>
                        {/* === TAB ANTREAN === */}
                        {activeTab === 'antrean' && (
                            <div className="space-y-6">
                                {antrean.length === 0 ? (
                                    <div className="bg-white p-16 rounded-xl shadow-sm text-center border border-dashed border-gray-300">
                                        <div className="text-6xl mb-4 grayscale opacity-30"></div>
                                        <h3 className="text-xl font-bold text-gray-400">Semua Bersih!</h3>
                                    </div>
                                ) : (
                                    antrean.map((item) => (
                                        <div key={item.id_klaim} className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition duration-300">
                                            
                                            {/* Header Kartu */}
                                            <div className="bg-blue-50 p-4 border-b border-blue-100 flex justify-between items-center">
                                                <div className="flex items-center gap-2">
                                                    <span className="bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded">#{item.id_klaim}</span>
                                                    <span className="font-bold text-blue-900">{item.laporan.nama_barang}</span>
                                                </div>
                                                <span className="text-xs text-gray-500">Diajukan: {formatTanggal(item.tanggal_klaim)}</span>
                                            </div>
                                            
                                            {/* Body Kartu (Split View) */}
                                            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                                                
                                                {/* KIRI: DATA PENEMU + FOTO BARANG */}
                                                <div>
                                                    <h4 className="text-xs font-bold text-gray-400 uppercase mb-3 border-b pb-2">Data Penemu (Barang Asli)</h4>
                                                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 h-full">
                                                        
                                                        {/* FOTO BARANG UTAMA */}
                                                        <div className="mb-4 w-full h-48 bg-white rounded-lg overflow-hidden border border-gray-200 relative group">
                                                            {item.laporan.foto_barang ? (
                                                                <>
                                                                    <img 
                                                                        src={`http://127.0.0.1:8000/storage/${item.laporan.foto_barang}`} 
                                                                        className="w-full h-full object-cover"
                                                                        alt="Barang Temuan"
                                                                    />
                                                                    <a 
                                                                        href={`http://127.0.0.1:8000/storage/${item.laporan.foto_barang}`} 
                                                                        target="_blank"
                                                                        rel="noreferrer"
                                                                        className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition duration-300"
                                                                    >
                                                                        <span className="text-white font-bold text-sm bg-black/50 px-3 py-1 rounded-full border border-white">
                                                                            Lihat Fullsize
                                                                        </span>
                                                                    </a>
                                                                </>
                                                            ) : (
                                                                <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                                                                    Tidak ada foto
                                                                </div>
                                                            )}
                                                        </div>

                                                        <p className="font-bold text-gray-800 text-lg">{item.laporan.nama_barang}</p>
                                                        <p className="text-sm text-gray-600 mb-2">📍 {item.laporan.lokasi}</p>
                                                        
                                                        <div className="bg-yellow-50 p-3 rounded border border-yellow-200 mt-4 relative">
                                                            <span className="absolute -top-2 -right-2 bg-yellow-400 text-white text-[10px] px-2 py-0.5 rounded font-bold">KUNCI</span>
                                                            <p className="text-[10px] font-bold text-yellow-700 uppercase mb-1">Deskripsi Privat Penemu:</p>
                                                            <p className="text-sm italic text-gray-800">"{item.laporan.deskripsi_privat}"</p>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* KANAN: DATA PENGKLAIM */}
                                                <div>
                                                    <h4 className="text-xs font-bold text-gray-400 uppercase mb-3 border-b pb-2">Data Pengklaim</h4>
                                                    <div className="bg-blue-50/30 p-4 rounded-lg border border-blue-100 h-full flex flex-col">
                                                        <div className="mb-4">
                                                            <p className="font-bold text-blue-700 text-lg">{item.pengguna.nama_lengkap}</p>
                                                            <p className="text-xs text-gray-500 font-mono">{item.pengguna.nim_nip} • {item.pengguna.unit_terkait}</p>
                                                        </div>
                                                        
                                                        <div className="bg-white p-3 rounded border border-gray-200 flex-1">
                                                            <p className="text-[10px] font-bold text-gray-500 uppercase mb-2">JAWABAN / CIRI-CIRI:</p>
                                                            <p className="text-sm text-gray-800 leading-relaxed">"{item.deskripsi_bukti}"</p>
                                                        </div>

                                                        {item.file_bukti && (
                                                            <div className="mt-4 pt-4 border-t border-blue-100">
                                                                <p className="text-[10px] font-bold text-gray-500 uppercase mb-2">LAMPIRAN BUKTI:</p>
                                                                <button 
                                                                    onClick={() => window.open(`http://127.0.0.1:8000/storage/${item.file_bukti}`, '_blank')} 
                                                                    className="w-full flex items-center justify-center gap-2 bg-white border border-blue-200 text-blue-600 px-3 py-2 rounded hover:bg-blue-50 transition text-sm font-medium"
                                                                >
                                                                    Lihat Foto Bukti
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                            
                                            {/* Footer Action (UBAH DISINI: Panggil bukaModalVerifikasi) */}
                                            <div className="bg-gray-50 p-4 border-t flex justify-end gap-3">
                                                <button 
                                                    onClick={() => bukaModalVerifikasi(item.id_klaim, 'Rejected')} 
                                                    className="text-red-600 border border-red-200 bg-white hover:bg-red-50 px-5 py-2.5 rounded-lg font-bold text-sm flex items-center gap-2"
                                                >
                                                    Tolak
                                                </button>
                                                <button 
                                                    onClick={() => bukaModalVerifikasi(item.id_klaim, 'Approved')} 
                                                    className="bg-green-600 hover:bg-green-700 text-white px-6 py-2.5 rounded-lg font-bold text-sm shadow flex items-center gap-2"
                                                >
                                                    Setujui & Buka Chat
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}

                        {/* === TAB RIWAYAT === */}
                        {activeTab === 'riwayat' && (
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                                <div className="p-4 border-b bg-gray-50 flex flex-col md:flex-row justify-between items-center gap-4">
                                    <h3 className="font-bold text-gray-700">Riwayat Barang Kembali</h3>
                                    <input type="text" placeholder="Cari..." className="border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full md:w-64" onChange={(e) => setSearchTerm(e.target.value)} />
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm text-left text-gray-600">
                                        <thead className="text-xs text-gray-700 uppercase bg-gray-100 border-b">
                                            <tr>
                                                <th className="px-6 py-3">Barang</th>
                                                <th className="px-6 py-3">Pengklaim</th>
                                                <th className="px-6 py-3">Tanggal Disetujui</th>
                                                <th className="px-6 py-3 text-green-700">Tanggal Kembali</th>
                                                <th className="px-6 py-3">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredRiwayat.length > 0 ? filteredRiwayat.map((row) => (
                                                <tr key={row.id_klaim} className="bg-white border-b hover:bg-gray-50">
                                                    <td className="px-6 py-4 font-medium text-gray-900">{row.laporan.nama_barang}</td>
                                                    <td className="px-6 py-4">
                                                        <div className="font-bold">{row.pengguna.nama_lengkap}</div>
                                                        <div className="text-xs text-gray-400">{row.pengguna.nim_nip}</div>
                                                    </td>
                                                    <td className="px-6 py-4 text-gray-500">{formatTanggal(row.waktu_respon_klaim)}</td>
                                                    <td className="px-6 py-4 font-bold text-green-600">{formatTanggal(row.laporan.updated_at)}</td>
                                                    <td className="px-6 py-4"><span className="bg-green-100 text-green-800 text-xs font-bold px-2.5 py-0.5 rounded border border-green-200">Sukses</span></td>
                                                </tr>
                                            )) : (<tr><td colSpan="5" className="px-6 py-8 text-center text-gray-400">Tidak ada data ditemukan.</td></tr>)}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}