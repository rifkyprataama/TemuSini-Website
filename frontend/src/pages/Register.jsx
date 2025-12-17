import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Register() {
    const navigate = useNavigate();
    
    const [formData, setFormData] = useState({
        nim_nip: '',
        nama_lengkap: '',
        email: '',
        kata_sandi: '',
        unit_terkait: 'Fakultas Sains & Teknologi'
    });

    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    
    // GANTI STATE LAMA DENGAN TOAST
    const [toast, setToast] = useState({ show: false, type: '', message: '' });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const showToast = (type, message) => {
        setToast({ show: true, type, message });
        setTimeout(() => {
            setToast({ show: false, type: '', message: '' });
        }, 3000);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            await new Promise(r => setTimeout(r, 800));
            await axios.post('http://localhost:8000/api/register', formData);
            
            showToast('success', 'Registrasi Berhasil! Mengalihkan...');
            
            setTimeout(() => {
                navigate('/');
            }, 1500);

        } catch (err) {
            const errorMsg = err.response?.data?.message || 'Registrasi gagal.';
            showToast('error', errorMsg);
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4 relative">
            
            {/* === TOAST NOTIFICATION (Melayang) === */}
            {toast.show && (
                <div className={`fixed top-10 left-1/2 transform -translate-x-1/2 z-50 px-6 py-3 rounded-full shadow-2xl text-white animate-fade-in-down flex items-center gap-2 ${
                    toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'
                }`}>
                    <span>{toast.type === 'success' ? '' : ''}</span>
                    <span className="font-bold text-sm">{toast.message}</span>
                </div>
            )}

            <div className="max-w-5xl w-full bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col-reverse md:flex-row animate-fade-in-up">
                
                {/* BAGIAN KIRI: Form */}
                <div className="md:w-3/5 p-8 md:p-12 overflow-y-auto">
                    <div className="text-left mb-6">
                        <h3 className="text-2xl font-bold text-gray-800">Buat Akun Baru</h3>
                        <p className="text-sm text-gray-500">Isi data diri Anda untuk bergabung dengan TemuSini.</p>
                    </div>

                    {/* HAPUS NOTIFIKASI STATIC DI SINI */}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">NIM / NIP</label>
                                <input 
                                    type="text" name="nim_nip"
                                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
                                    placeholder="Nomor Induk"
                                    onChange={handleChange} required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap</label>
                                <input 
                                    type="text" name="nama_lengkap"
                                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
                                    placeholder="Nama Sesuai Identitas"
                                    onChange={handleChange} required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Email Kampus</label>
                            <input 
                                type="email" name="email"
                                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
                                placeholder="nama@uin.ac.id"
                                onChange={handleChange} required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Kata Sandi</label>
                            <div className="relative">
                                <input 
                                    type={showPassword ? "text" : "password"} 
                                    name="kata_sandi"
                                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
                                    placeholder="Minimal 6 karakter"
                                    onChange={handleChange} required
                                />
                                <button 
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-2.5 text-gray-400 hover:text-green-600 transition"
                                >
                                    {showPassword ? "🙈" : "👁️"}
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Unit / Fakultas</label>
                            <div className="relative">
                                <select 
                                    name="unit_terkait"
                                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition bg-white appearance-none cursor-pointer text-gray-700"
                                    onChange={handleChange}
                                >
                                    <option>Fakultas Sains & Teknologi</option>
                                    <option>Fakultas Tarbiyah & Keguruan</option>
                                    <option>Fakultas Syariah & Hukum</option>
                                    <option>Fakultas Dakwah & Komunikasi</option>
                                    <option>Fakultas Adab & Humaniora</option>
                                    <option>Fakultas Ekonomi & Bisnis Islam</option>
                                    <option>Fakultas Ushuluddin</option>
                                    <option>Fakultas Ilmu Sosial & Politik</option>
                                    <option>Fakultas Psikologi</option>
                                    <option>Staff Rektorat</option>
                                </select>
                                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-green-600">
                                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                                </div>
                            </div>
                        </div>

                        <button 
                            type="submit" 
                            disabled={isLoading}
                            className={`w-full py-3 rounded-lg font-bold text-white shadow-md transition-all mt-6 ${
                                isLoading 
                                    ? 'bg-gray-400 cursor-not-allowed' 
                                    : 'bg-green-600 hover:bg-green-700 hover:shadow-lg transform hover:-translate-y-0.5'
                            }`}
                        >
                            {isLoading ? "Mendaftarkan..." : "Daftar Akun Sekarang"}
                        </button>
                    </form>

                    <div className="mt-6 text-center text-sm text-gray-500">
                        Sudah punya akun? <Link to="/" className="text-green-600 font-bold hover:underline">Masuk di sini</Link>
                    </div>
                </div>

                {/* BAGIAN KANAN: Visual */}
                <div className="md:w-2/5 bg-green-600 p-10 text-white flex flex-col justify-center items-center text-center relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-bl-full"></div>
                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-white opacity-10 rounded-tr-full"></div>
                    
                    <h2 className="text-3xl font-bold font-mono mb-4 z-10">Bergabunglah!</h2>
                    <p className="text-green-100 mb-8 z-10 leading-relaxed">
                        Jadilah bagian dari komunitas kampus yang saling peduli dan membantu.
                    </p>
                    
                    <div className="space-y-4 z-10 w-full max-w-xs text-left">
                        <div className="bg-white/20 p-4 rounded-xl flex items-center gap-4 backdrop-blur-sm border border-white/10 hover:bg-white/30 transition">
                            <span className="text-2xl bg-white rounded-full w-10 h-10 flex items-center justify-center shadow">📢</span>
                            <div>
                                <p className="font-bold text-sm">Lapor Cepat</p>
                                <p className="text-xs text-green-100">Post barang hilang dalam hitungan detik.</p>
                            </div>
                        </div>
                        <div className="bg-white/20 p-4 rounded-xl flex items-center gap-4 backdrop-blur-sm border border-white/10 hover:bg-white/30 transition">
                            <span className="text-2xl bg-white rounded-full w-10 h-10 flex items-center justify-center shadow">🤝</span>
                            <div>
                                <p className="font-bold text-sm">Kembalikan</p>
                                <p className="text-xs text-green-100">Bantu teman menemukan barangnya.</p>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}