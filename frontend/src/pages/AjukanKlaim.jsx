import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import axios from 'axios';

export default function AjukanKlaim() {
    const { id } = useParams();
    const navigate = useNavigate();
    
    // Data & State
    const [laporan, setLaporan] = useState(null);
    const [deskripsiBukti, setDeskripsiBukti] = useState('');
    const [fileBukti, setFileBukti] = useState(null);
    
    // UI States (IMK)
    const [previewImg, setPreviewImg] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [toast, setToast] = useState({ show: false, type: '', message: '' });

    useEffect(() => {
        axios.get(`http://127.0.0.1:8000/api/laporan/${id}`)
            .then(res => setLaporan(res.data.data))
            .catch(err => console.error(err));
    }, [id]);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFileBukti(file);
            setPreviewImg(URL.createObjectURL(file));
        }
    };

    const showToast = (type, message) => {
        setToast({ show: true, type, message });
        setTimeout(() => setToast({ show: false, type: '', message: '' }), 3000);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        
        const formData = new FormData();
        formData.append('id_laporan', id);
        formData.append('deskripsi_bukti', deskripsiBukti);
        if (fileBukti) formData.append('file_bukti', fileBukti);

        try {
            const token = localStorage.getItem('token');
            await axios.post('http://127.0.0.1:8000/api/klaim', formData, {
                headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
            });
            showToast('success', 'Klaim terkirim! Admin akan memverifikasinya.');
            setTimeout(() => navigate('/dashboard'), 2000);
        } catch (error) {
            showToast('error', error.response?.data?.message || 'Gagal mengirim klaim.');
            setIsLoading(false);
        }
    };

    if (!laporan) return <div className="text-center mt-20 text-gray-500">Memuat data barang...</div>;

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            <Navbar />
            
            {/* TOAST NOTIFICATION */}
            {toast.show && (
                <div className={`fixed top-24 right-5 z-50 px-6 py-4 rounded-lg shadow-2xl text-white animate-fade-in-down ${
                    toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'
                }`}>
                    <p className="font-bold flex items-center gap-2">
                        <span>{toast.type === 'success' ? '' : ''}</span>
                        {toast.message}
                    </p>
                </div>
            )}

            <div className="container mx-auto p-6 max-w-5xl">
                <div className="flex flex-col md:flex-row gap-8">
                    
                    {/* BAGIAN KIRI: KONTEKS BARANG (Recognition over Recall) */}
                    {/* Sticky agar tetap terlihat saat scroll */}
                    <div className="md:w-1/3">
                        <div className="bg-white p-5 rounded-2xl shadow-sm border border-blue-100 sticky top-24">
                            <h3 className="text-gray-400 text-xs font-bold uppercase mb-3 tracking-wider">Barang yang diklaim</h3>
                            
                            <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden mb-4 relative group">
                                {laporan.foto_barang ? (
                                    <img src={`http://127.0.0.1:8000/storage/${laporan.foto_barang}`} className="w-full h-full object-cover transition duration-500 group-hover:scale-110" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-gray-400">No Foto</div>
                                )}
                                <div className="absolute top-2 right-2 bg-white/90 px-2 py-1 rounded text-xs font-bold text-gray-600 shadow-sm">
                                    {laporan.kategori_barang}
                                </div>
                            </div>
                            
                            <h2 className="text-2xl font-bold text-gray-800 leading-tight mb-1">{laporan.nama_barang}</h2>
                            <p className="text-sm text-gray-500 mb-3 flex items-center gap-1">📍 {laporan.lokasi}</p>
                            
                            <div className="bg-blue-50 p-3 rounded-lg text-sm text-blue-800 border border-blue-100">
                                <span className="font-bold block text-xs text-blue-500 mb-1">Deskripsi Publik:</span>
                                "{laporan.deskripsi_publik}"
                            </div>
                        </div>
                    </div>

                    {/* BAGIAN KANAN: FORMULIR */}
                    <div className="md:w-2/3">
                        <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
                            <div className="mb-8 border-b pb-4">
                                <h1 className="text-3xl font-bold text-gray-800 mb-2">Ajukan Klaim</h1>
                                <p className="text-gray-500">
                                    Yakinkan admin bahwa barang ini benar milik Anda dengan bukti yang kuat.
                                </p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-8">
                                
                                {/* DESKRIPSI BUKTI (Help & Documentation) */}
                                <div>
                                    <label className="block text-sm font-bold text-gray-800 mb-2">Bukti Kepemilikan (Wajib)</label>
                                    <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200 mb-3">
                                        <div className="text-sm text-yellow-800 flex items-start gap-2">
                                            <span className="text-lg">💡</span>
                                            <div>
                                                <strong>Tips Verifikasi:</strong> Jelaskan ciri khusus yang <u>tidak disebutkan</u> di deskripsi publik. 
                                                <br/><span className="text-xs opacity-80 mt-1 block">Contoh: "Ada goresan di pojok kiri", "Isi dompet 52rb", atau "Wallpaper HP gambar kucing".</span>
                                            </div>
                                        </div>
                                    </div>
                                    <textarea 
                                        required 
                                        rows="5"
                                        className="w-full border p-4 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-gray-700 leading-relaxed"
                                        placeholder="Saya yakin ini milik saya karena..."
                                        onChange={(e) => setDeskripsiBukti(e.target.value)}
                                    ></textarea>
                                </div>

                                {/* UPLOAD FILE */}
                                <div>
                                    <label className="block text-sm font-bold text-gray-800 mb-2">Foto Pendukung (Opsional)</label>
                                    <div className="flex items-start gap-4 p-4 border border-dashed border-gray-300 rounded-xl hover:bg-gray-50 transition">
                                        <div className="flex-1">
                                            <input 
                                                type="file" 
                                                onChange={handleFileChange}
                                                accept="image/*"
                                                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-bold file:bg-blue-100 file:text-blue-700 hover:file:bg-blue-200 cursor-pointer"
                                            />
                                            <p className="text-xs text-gray-400 mt-2">Bisa berupa struk pembelian, foto lama barang, atau kartu identitas.</p>
                                        </div>
                                        {previewImg && (
                                            <img src={previewImg} className="w-20 h-20 object-cover rounded-lg border shadow-sm" />
                                        )}
                                    </div>
                                </div>

                                <button type="submit" disabled={isLoading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-xl transition transform active:scale-95 text-lg">
                                    {isLoading ? 'Mengirim Pengajuan...' : 'Kirim Pengajuan Klaim'}
                                </button>
                            </form>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}