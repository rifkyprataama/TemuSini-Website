import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Login() {
    const navigate = useNavigate();
    
    const [formData, setFormData] = useState({ email: '', kata_sandi: '' });
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    
    // GANTI STATE LAMA DENGAN TOAST
    const [toast, setToast] = useState({ show: false, type: '', message: '' });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // Fungsi Helper Toast
    const showToast = (type, message) => {
        setToast({ show: true, type, message });
        // Auto-hide setelah 3 detik
        setTimeout(() => {
            setToast({ show: false, type: '', message: '' });
        }, 3000);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            await new Promise(r => setTimeout(r, 800)); // Efek loading

            const response = await axios.post('http://localhost:8000/api/login', formData);
            
            localStorage.setItem('token', response.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.user));
            
            showToast('success', 'Login Berhasil! Mengalihkan...');

            setTimeout(() => {
                if (response.data.role === 'admin') {
                    navigate('/admin');
                } else {
                    navigate('/dashboard');
                }
            }, 1000);

        } catch (err) {
            showToast('error', err.response?.data?.message || 'Email atau kata sandi salah.');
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

            <div className="max-w-5xl w-full bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row animate-fade-in-up">
                
                {/* BAGIAN KIRI: VISUAL */}
                <div className="md:w-1/2 bg-blue-700 p-10 text-white flex flex-col justify-center items-center text-center relative overflow-hidden">
                    <div className="absolute -top-10 -left-10 w-40 h-40 bg-white opacity-10 rounded-full"></div>
                    <div className="absolute bottom-10 right-10 w-20 h-20 bg-white opacity-10 rounded-full"></div>
                    
                    <h2 className="text-4xl font-bold font-mono mb-4 z-10">TemuSini</h2>
                    <p className="text-blue-100 mb-6 z-10 leading-relaxed">
                        Platform terintegrasi untuk melaporkan dan menemukan barang hilang di lingkungan kampus.
                    </p>
                    
                    <div className="bg-blue-800/50 p-4 rounded-xl border border-blue-500/30 backdrop-blur-sm z-10">
                        <p className="text-xs font-semibold mb-1">💡 Tips Keamanan:</p>
                        <p className="text-xs text-blue-200">
                            Pastikan Anda login di perangkat pribadi atau logout setelah selesai menggunakan komputer umum.
                        </p>
                    </div>
                </div>

                {/* BAGIAN KANAN: FORM */}
                <div className="md:w-1/2 p-8 md:p-12">
                    <div className="text-left mb-8">
                        <h3 className="text-2xl font-bold text-gray-800">Selamat Datang</h3>
                        <p className="text-sm text-gray-500">Masuk untuk mengelola barang hilang/temuan.</p>
                    </div>

                    {/* HAPUS NOTIFIKASI STATIC DI SINI (Diganti Toast diatas) */}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Email Kampus</label>
                            <input 
                                type="email" name="email"
                                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                                placeholder="nama@uin.ac.id"
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Kata Sandi</label>
                            <div className="relative">
                                <input 
                                    type={showPassword ? "text" : "password"} 
                                    name="kata_sandi"
                                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                                    placeholder="••••••••"
                                    onChange={handleChange}
                                    required
                                />
                                <button 
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-3.5 text-gray-400 hover:text-blue-600 transition"
                                >
                                    {showPassword ? "🙈" : "👁️"}
                                </button>
                            </div>
                        </div>

                        <button 
                            type="submit" 
                            disabled={isLoading}
                            className={`w-full py-3.5 rounded-lg font-bold text-white shadow-md transition-all ${
                                isLoading 
                                    ? 'bg-gray-400 cursor-not-allowed' 
                                    : 'bg-blue-600 hover:bg-blue-700 hover:shadow-lg transform hover:-translate-y-0.5'
                            }`}
                        >
                            {isLoading ? "Memproses Masuk..." : "Masuk ke Akun"}
                        </button>
                    </form>

                    <div className="mt-8 text-center text-sm text-gray-500">
                        Belum punya akun? <Link to="/register" className="text-blue-600 font-bold hover:underline">Daftar sekarang</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}