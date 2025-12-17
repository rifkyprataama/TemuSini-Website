import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Breadcrumbs from '../components/Breadcrumbs';
import axios from 'axios';

// Komponen Kategori Card Kecil
const CategoryCard = ({ label, icon, isSelected, onClick, color }) => (
    <div 
        onClick={onClick}
        className={`cursor-pointer border-2 rounded-xl p-3 flex flex-col items-center justify-center transition-all duration-300 transform hover:scale-105 ${
            isSelected 
            ? `border-${color}-500 bg-${color}-50 shadow-md scale-105` 
            : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
        }`}
    >
        <span className="text-2xl mb-1">{icon}</span>
        <span className={`text-xs font-bold ${isSelected ? `text-${color}-700` : 'text-gray-600'}`}>{label}</span>
    </div>
);

export default function BuatLaporan() {
    const { tipe } = useParams(); 
    const navigate = useNavigate();
    
    // Konfigurasi Tema
    const isKehilangan = tipe === 'Kehilangan';
    const themeColor = isKehilangan ? 'red' : 'green';
    const titleText = isKehilangan ? 'Lapor Kehilangan' : 'Lapor Temuan';
    const bgColor = isKehilangan ? 'bg-red-50' : 'bg-green-50';

    const [formData, setFormData] = useState({
        nama_barang: '',
        kategori_barang: 'Lainnya',
        lokasi: '',
        tanggal_laporan: new Date().toISOString().split('T')[0],
        deskripsi_publik: '',
        deskripsi_privat: '',
        foto_barang: null
    });

    const [previewImg, setPreviewImg] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [toast, setToast] = useState({ show: false, type: '', message: '' });
    const [isDragging, setIsDragging] = useState(false);
    const [isDirty, setIsDirty] = useState(false);

    // Daftar Kategori dengan Ikon
    const categories = [
        { label: 'Elektronik', icon: '💻' },
        { label: 'Dokumen', icon: '📄' },
        { label: 'Pakaian', icon: '👕' },
        { label: 'Kunci', icon: '🔑' },
        { label: 'Lainnya', icon: '📦' }
    ];

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setIsDirty(true);
    };

    const handleCategorySelect = (cat) => {
        setFormData({ ...formData, kategori_barang: cat });
        setIsDirty(true);
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        processFile(file);
    };

    const processFile = (file) => {
        if (file) {
            setFormData({ ...formData, foto_barang: file });
            setPreviewImg(URL.createObjectURL(file));
            setIsDirty(true);
        }
    };

    const showToast = (type, message) => {
        setToast({ show: true, type, message });
        setTimeout(() => setToast({ show: false, type: '', message: '' }), 3000);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        const dataToSend = new FormData();
        dataToSend.append('jenis_laporan', tipe);

        // --- PERBAIKAN LOOPING FORM DATA ---
        for (const key in formData) {
            // Cek khusus: Jangan kirim foto jika user tidak upload (biar tidak error validasi)
            if (key === 'foto_barang' && !formData[key]) {
                continue; 
            }
            dataToSend.append(key, formData[key]);
        }
        // -----------------------------------

        try {
            const token = localStorage.getItem('token');
            
            await axios.post('http://127.0.0.1:8000/api/laporan', dataToSend, {
                headers: { 
                    'Authorization': `Bearer ${token}`, 
                    'Content-Type': 'multipart/form-data' 
                }
            });

            setIsDirty(false);
            showToast('success', 'Laporan berhasil dibuat!');
            setTimeout(() => navigate('/dashboard'), 2000);

        } catch (error) {
            console.error("Error submit:", error.response); // Cek detail error di console
            showToast('error', error.response?.data?.message || 'Gagal kirim laporan.');
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            <Navbar />
            <Breadcrumbs />

            {/* Toast */}
            {toast.show && (
                <div className={`fixed top-32 right-5 z-50 px-6 py-4 rounded-lg shadow-2xl text-white animate-fade-in-down ${toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'}`}>
                    <p className="font-bold flex items-center gap-2"><span>{toast.type === 'success' ? '' : ''}</span>{toast.message}</p>
                </div>
            )}

            <div className="container mx-auto p-4 md:p-8 max-w-6xl">
                <div className="flex flex-col lg:flex-row gap-8 items-start">
                    
                    {/* === KOLOM KIRI: FORMULIR INPUT === */}
                    <div className="w-full lg:w-2/3 bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                        {/* Header Form */}
                        <div className={`p-6 ${bgColor} border-b border-${themeColor}-100 flex items-center gap-4`}>
                            <div className={`w-12 h-12 bg-${themeColor}-100 text-${themeColor}-600 rounded-full flex items-center justify-center text-2xl shadow-sm`}>
                                {isKehilangan ? '' : ''}
                            </div>
                            <div>
                                <h1 className="text-xl font-bold text-gray-800">{titleText}</h1>
                                <p className="text-sm text-gray-500">Lengkapi detail di bawah ini.</p>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-8">
                            {/* SECTION 1: APA & DIMANA */}
                            <div className="space-y-4">
                                <label className="text-sm font-bold text-gray-700 uppercase tracking-wide">1. Detail Barang</label>
                                
                                {/* Kategori Visual (Grid) */}
                                <div className="grid grid-cols-3 md:grid-cols-5 gap-3 mb-4">
                                    {categories.map((cat) => (
                                        <CategoryCard 
                                            key={cat.label}
                                            label={cat.label} 
                                            icon={cat.icon} 
                                            color={themeColor}
                                            isSelected={formData.kategori_barang === cat.label}
                                            onClick={() => handleCategorySelect(cat.label)}
                                        />
                                    ))}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm text-gray-600 mb-1">Nama Barang</label>
                                        <input type="text" name="nama_barang" onChange={handleChange} required 
                                            className="w-full border px-4 py-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition bg-gray-50 focus:bg-white"
                                            placeholder="Contoh: Dompet Kulit Hitam"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-gray-600 mb-1">Lokasi</label>
                                        <input type="text" name="lokasi" onChange={handleChange} required 
                                            className="w-full border px-4 py-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition bg-gray-50 focus:bg-white"
                                            placeholder="Contoh: Kantin FST"
                                        />
                                    </div>
                                </div>
                            </div>

                            <hr className="border-gray-100" />

                            {/* SECTION 2: DESKRIPSI */}
                            <div className="space-y-4">
                                <label className="text-sm font-bold text-gray-700 uppercase tracking-wide">2. Identifikasi</label>
                                
                                <div>
                                    <label className="block text-sm text-gray-600 mb-1">Deskripsi Publik (Dilihat Semua Orang)</label>
                                    <textarea name="deskripsi_publik" rows="2" onChange={handleChange} required
                                        className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition"
                                        placeholder="Ciri-ciri umum yang mudah dikenali."
                                    ></textarea>
                                </div>

                                <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-200 relative">
                                    <div className="absolute -top-3 left-4 bg-yellow-400 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm">
                                        🔒 RAHASIA (ADMIN ONLY)
                                    </div>
                                    <label className="block text-sm font-bold text-yellow-800 mb-1 mt-1">Deskripsi Privat (Kunci Verifikasi)</label>
                                    <textarea name="deskripsi_privat" rows="2" onChange={handleChange} required
                                        className="w-full border border-yellow-300 p-3 rounded-lg focus:ring-2 focus:ring-yellow-500 outline-none transition bg-white"
                                        placeholder="Sebutkan ciri khusus yang hanya pemilik tahu (Isi dompet, No Seri, Goresan)."
                                    ></textarea>
                                </div>
                            </div>

                            <hr className="border-gray-100" />

                            {/* SECTION 3: FOTO */}
                            <div className="space-y-4">
                                <label className="text-sm font-bold text-gray-700 uppercase tracking-wide">3. Bukti Foto</label>
                                <div 
                                    className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 cursor-pointer relative group ${
                                        isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
                                    }`}
                                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                                    onDragLeave={() => setIsDragging(false)}
                                    onDrop={(e) => { e.preventDefault(); setIsDragging(false); processFile(e.dataTransfer.files[0]); }}
                                >
                                    <input type="file" onChange={handleFileChange} accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"/>
                                    {previewImg ? (
                                        <div className="relative inline-block">
                                            <img src={previewImg} className="h-40 object-contain rounded shadow-sm bg-white p-1 border" alt="Preview" />
                                            <div className="absolute inset-0 bg-black/40 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition rounded font-bold">Ganti Foto</div>
                                        </div>
                                    ) : (
                                        <div className="space-y-2 pointer-events-none">
                                            <span className="text-4xl">📷</span>
                                            <p className="text-sm text-gray-500 font-medium">Klik atau seret foto ke sini</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* TOMBOL AKSI */}
                            <div className="pt-4 flex gap-3">
                                <button type="button" onClick={() => navigate('/dashboard')} className="flex-1 py-3 border border-gray-300 rounded-lg font-bold text-gray-600 hover:bg-gray-50 transition">Batal</button>
                                <button type="submit" disabled={isLoading} className={`flex-[2] py-3 rounded-lg font-bold text-white shadow-lg transform transition hover:-translate-y-1 ${isLoading ? 'bg-gray-400' : `bg-${themeColor}-600 hover:bg-${themeColor}-700`}`}>
                                    {isLoading ? 'Mengirim...' : 'Kirim Laporan'}
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* === KOLOM KANAN: LIVE PREVIEW (IMK: WYSIWYG) === */}
                    <div className="w-full lg:w-1/3 sticky top-24">
                        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
                            <div className="p-4 bg-gray-900 text-white text-center">
                                <h3 className="font-bold text-sm uppercase tracking-widest">Live Preview</h3>
                                <p className="text-[10px] text-gray-400">Begini tampilan laporan Anda nanti</p>
                            </div>
                            
                            {/* Kartu Preview (Mirip Dashboard) */}
                            <div className="p-6 bg-gray-100 flex justify-center">
                                <div className="bg-white rounded-xl shadow-md overflow-hidden w-full max-w-sm border border-gray-200 transform scale-100">
                                    <div className="h-48 bg-gray-200 relative flex items-center justify-center overflow-hidden">
                                        {previewImg ? (
                                            <img src={previewImg} className="w-full h-full object-cover" />
                                        ) : (
                                            <span className="text-4xl opacity-30">📦</span>
                                        )}
                                        <span className="absolute top-3 right-3 bg-white/90 text-xs font-bold px-3 py-1 rounded-full shadow-sm">
                                            {formData.kategori_barang}
                                        </span>
                                    </div>
                                    <div className="p-4">
                                        <p className="text-xs text-gray-400 mb-1">{formData.tanggal_laporan || 'Tanggal'}</p>
                                        <h3 className="font-bold text-lg text-gray-800 line-clamp-1 mb-1">
                                            {formData.nama_barang || 'Nama Barang...'}
                                        </h3>
                                        <p className="text-xs text-gray-500 flex items-center gap-1 mb-3">
                                            📍 {formData.lokasi || 'Lokasi...'}
                                        </p>
                                        <p className="text-sm text-gray-600 line-clamp-2 italic border-l-2 border-gray-200 pl-2">
                                            "{formData.deskripsi_publik || 'Deskripsi akan muncul di sini...'}"
                                        </p>
                                        <div className="mt-4 pt-4 border-t border-gray-100">
                                            <button disabled className={`w-full py-2 rounded-lg font-bold text-white text-sm opacity-50 cursor-default bg-${themeColor}-600`}>
                                                {isKehilangan ? 'Saya Menemukannya' : 'Ini Punya Saya!'}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        {/* Tips Helper (Contextual Help) */}
                        <div className="mt-4 bg-blue-50 p-4 rounded-xl border border-blue-100 text-blue-800 text-xs leading-relaxed">
                            <p className="font-bold mb-1">💡 Tips Laporan Bagus:</p>
                            <ul className="list-disc pl-4 space-y-1">
                                <li>Gunakan foto yang jelas dan terang.</li>
                                <li>Sebutkan ciri unik (stiker, goresan) di <b>Deskripsi Privat</b> agar verifikasi lebih akurat.</li>
                                <li>Jangan sebar info pribadi (No HP) di deskripsi publik.</li>
                            </ul>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}