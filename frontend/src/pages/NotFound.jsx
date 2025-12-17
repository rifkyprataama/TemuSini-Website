import { Link } from "react-router-dom";

export default function NotFound() {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 text-center p-4">
            <div className="text-9xl mb-4"></div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2 font-mono">404 - Tersesat?</h1>
            <p className="text-gray-500 mb-8 max-w-md">
                Halaman yang Anda cari mungkin sudah ditemukan pemiliknya, atau memang tidak pernah ada.
            </p>
            <Link to="/dashboard" className="bg-blue-600 text-white px-8 py-3 rounded-full font-bold shadow-lg hover:bg-blue-700 transition transform hover:scale-105">
                🔙 Kembali ke Dashboard
            </Link>
        </div>
    );
}