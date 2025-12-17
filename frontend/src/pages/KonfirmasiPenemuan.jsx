import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';

export default function KonfirmasiPenemuan() {
    const { id } = useParams();
    const navigate = useNavigate();
    
    // Data State
    const [laporan, setLaporan] = useState(null);
    const [fotoBukti, setFotoBukti] = useState(null);
    const [previewImg, setPreviewImg] = useState(null);
    const [deskripsi, setDeskripsi] = useState('');
    
    // UI State
    const [loading, setLoading] = useState(false);
    const [toast, setToast] = useState({ show: false, type: '', message: '' }); // <--- STATE TOAST

    useEffect(() => {
        axios.get(`http://127.0.0.1:8000/api/laporan/${id}`)
            .then(res => setLaporan(res.data.data))
            .catch(err => console.error(err));
    }, [id]);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFotoBukti(file);
            setPreviewImg(URL.createObjectURL(file));
        }
    };

    // <--- FUNGSI HELPER TOAST --->
    const showToast = (type, message) => {
        setToast({ show: true, type, message });
        setTimeout(() => setToast({ show: false, type: '', message: '' }), 3000);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Validasi Manual dengan Toast
        if (!fotoBukti) {
            showToast('error', 'Wajib upload foto barang yang Anda temukan!');
            return;
        }

        setLoading(true);

        const formData = new FormData();
        formData.append('id_laporan', id);
        formData.append('deskripsi_bukti', deskripsi);
        formData.append('file_bukti', fotoBukti);

        try {
            const token = localStorage.getItem('token');
            await axios.post(`http://127.0.0.1:8000/api/klaim`, formData, {
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data'
                }
            });
            
            // <--- GANTI ALERT DENGAN TOAST --->
            showToast('success', 'Laporan berhasil dikirim! Admin akan memverifikasi.');
            
            // Tunggu 2 detik agar user sempat baca notifikasi, baru pindah
            setTimeout(() => navigate('/dashboard'), 2000); 

        } catch (error) {
            showToast('error', error.response?.data?.message || "Gagal memproses data.");
            setLoading(false);
        }
    };

    if (!laporan) return <div className="text-center mt-20">Loading...</div>;

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            <Navbar />

            {/* <--- KOMPONEN TOAST DIMASUKKAN DISINI ---> */}
            {toast.show && (
                <div className={`fixed top-24 right-5 z-50 px-6 py-4 rounded-lg shadow-2xl text-white animate-fade-in-down flex items-center gap-2 ${
                    toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'
                }`}>
                    <span className="text-xl">{toast.type === 'success' ? '' : ''}</span>
                    <p className="font-bold text-sm">{toast.message}</p>
                </div>
            )}

            <div className="container mx-auto p-4 max-w-4xl mt-10">
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col md:flex-row">
                    
                    {/* KIRI: Info Barang yang Hilang */}
                    <div className="w-full md:w-1/3 bg-gray-100 p-6 border-r border-gray-200">
                        <span className="bg-red-100 text-red-600 text-xs font-bold px-2 py-1 rounded mb-2 inline-block">Dicari / Hilang</span>
                        <img 
                            src={`http://127.0.0.1:8000/storage/${laporan.foto_barang}`} 
                            className="w-full h-48 object-cover rounded-xl mb-4 shadow-sm"
                            alt="Barang"
                        />
                        <h2 className="text-xl font-bold text-gray-800">{laporan.nama_barang}</h2>
                        <p className="text-sm text-gray-500 mb-2">📍 {laporan.lokasi}</p>
                        <p className="text-sm text-gray-600 italic">"{laporan.deskripsi_publik}"</p>
                    </div>

                    {/* KANAN: Form Konfirmasi Penemuan */}
                    <div className="w-full md:w-2/3 p-8">
                        <h1 className="text-2xl font-bold text-gray-800 mb-2">Saya Menemukannya!</h1>
                        <p className="text-gray-600 text-sm mb-6">
                            Terima kasih telah membantu! Mohon upload foto barang yang Anda temukan agar Admin bisa memverifikasi kecocokannya.
                        </p>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Keterangan Penemuan</label>
                                <textarea 
                                    required
                                    className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                                    rows="3"
                                    placeholder="Ceritakan dimana Anda menemukannya dan kondisi barang saat ini..."
                                    onChange={(e) => setDeskripsi(e.target.value)}
                                ></textarea>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Bukti Foto Barang (Wajib)</label>
                                <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:bg-gray-50 transition cursor-pointer relative">
                                    <input type="file" onChange={handleFileChange} accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" required />
                                    {previewImg ? (
                                        <img src={previewImg} className="h-40 mx-auto object-contain rounded" />
                                    ) : (
                                        <div className="text-gray-400">
                                            <span className="text-4xl block mb-2">📸</span>
                                            <span className="text-sm">Klik untuk upload foto barang temuan</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <button 
                                type="submit" 
                                disabled={loading}
                                className={`w-full py-3 rounded-xl font-bold text-white shadow-lg transform transition hover:-translate-y-1 ${loading ? 'bg-gray-400' : 'bg-green-600 hover:bg-green-700'}`}
                            >
                                {loading ? 'Mengirim...' : 'Kirim ke Admin'}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}