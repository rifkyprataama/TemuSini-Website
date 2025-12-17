import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import axios from 'axios';

export default function Evaluasi() {
    const navigate = useNavigate();
    
    const [formData, setFormData] = useState({
        waktu_tugas: '',
        tingkat_kesalahan: 0,
        skor_sus: 50,
        skor_seq: 4,
        catatan: ''
    });

    const [isLoading, setIsLoading] = useState(false);
    const [toast, setToast] = useState({ show: false, type: '', message: '' });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const showToast = (type, message) => {
        setToast({ show: true, type, message });
        setTimeout(() => setToast({ show: false, type: '', message: '' }), 3000);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const token = localStorage.getItem('token');
            await axios.post('http://127.0.0.1:8000/api/pengujian', formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            showToast('success', 'Terima kasih atas partisipasi Anda! 🙏');
            setTimeout(() => navigate('/dashboard'), 2000);
        } catch (error) {
            showToast('error', 'Gagal mengirim data evaluasi.');
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            <Navbar />
            
            {/* TOAST */}
            {toast.show && (
                <div className={`fixed top-24 right-5 z-50 px-6 py-4 rounded-lg shadow-2xl text-white animate-fade-in-down ${
                    toast.type === 'success' ? 'bg-indigo-600' : 'bg-red-600'
                }`}>
                    <p className="font-bold flex items-center gap-2">
                        <span>{toast.type === 'success' ? '' : ''}</span>
                        {toast.message}
                    </p>
                </div>
            )}

            <div className="container mx-auto p-6 max-w-2xl">
                {/* CARD CONTAINER (Konsistensi Estetika) */}
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                    
                    {/* Header Ungu (Pembeda Konteks Evaluasi) */}
                    <div className="bg-indigo-600 p-8 text-center text-white">
                        <div className="text-5xl mb-2"></div>
                        <h1 className="text-2xl font-bold font-mono">Evaluasi Pengguna</h1>
                        <p className="text-indigo-100 text-sm">Bantu kami meningkatkan kualitas aplikasi.</p>
                    </div>

                    <div className="p-8">
                        <form onSubmit={handleSubmit} className="space-y-8">
                            
                            {/* METRIK KUANTITATIF */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Waktu Tugas (Detik)</label>
                                    <div className="relative">
                                        <input 
                                            type="number" name="waktu_tugas" required 
                                            placeholder="Contoh: 120"
                                            className="w-full border p-3 pl-10 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition"
                                            onChange={handleChange}
                                        />
                                        <span className="absolute left-3 top-3 text-gray-400">⏱️</span>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Jumlah Error</label>
                                    <div className="relative">
                                        <input 
                                            type="number" name="tingkat_kesalahan" required min="0"
                                            className="w-full border p-3 pl-10 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition"
                                            onChange={handleChange}
                                        />
                                        <span className="absolute left-3 top-3 text-gray-400">❌</span>
                                    </div>
                                </div>
                            </div>

                            {/* SKOR SUS (Slider) */}
                            <div className="bg-indigo-50 p-6 rounded-xl border border-indigo-100">
                                <label className="block text-sm font-bold text-indigo-900 mb-4 flex justify-between items-center">
                                    <span>Skor Kelayakan (SUS)</span>
                                    <span className="text-2xl font-mono font-bold text-indigo-600 bg-white px-3 py-1 rounded shadow-sm">
                                        {formData.skor_sus}
                                    </span>
                                </label>
                                <input 
                                    type="range" name="skor_sus" min="0" max="100" 
                                    className="w-full h-2 bg-indigo-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                                    onChange={handleChange} defaultValue="50"
                                />
                                <div className="flex justify-between text-xs text-indigo-400 mt-2 font-bold uppercase tracking-wider">
                                    <span>Sangat Buruk</span>
                                    <span>Sempurna</span>
                                </div>
                            </div>

                            {/* SKOR SEQ (Tombol Besar - Fitts's Law) */}
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-4 text-center">
                                    Seberapa mudah tugas ini? (SEQ)
                                </label>
                                <div className="flex justify-center gap-2 md:gap-3 flex-wrap">
                                    {[1, 2, 3, 4, 5, 6, 7].map((num) => (
                                        <label key={num} className="cursor-pointer group relative">
                                            <input 
                                                type="radio" name="skor_seq" value={num} 
                                                className="peer sr-only" 
                                                onChange={handleChange}
                                                defaultChecked={num === 4}
                                            />
                                            <div className="w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-xl border-2 border-gray-200 text-gray-500 peer-checked:border-indigo-600 peer-checked:bg-indigo-600 peer-checked:text-white transition-all transform peer-checked:scale-110 font-bold shadow-sm hover:border-indigo-300">
                                                {num}
                                            </div>
                                        </label>
                                    ))}
                                </div>
                                <div className="flex justify-between text-xs text-gray-400 mt-2 px-4">
                                    <span>Sangat Sulit</span>
                                    <span>Sangat Mudah</span>
                                </div>
                            </div>

                            {/* CATATAN */}
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Masukan Tambahan</label>
                                <textarea 
                                    name="catatan" rows="3"
                                    className="w-full border p-4 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition bg-gray-50 focus:bg-white"
                                    placeholder="Ceritakan pengalaman Anda..."
                                    onChange={handleChange}
                                ></textarea>
                            </div>

                            <button type="submit" disabled={isLoading} className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold hover:bg-indigo-700 transition shadow-lg hover:shadow-xl transform hover:-translate-y-1">
                                {isLoading ? 'Mengirim...' : 'Kirim Evaluasi'}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}