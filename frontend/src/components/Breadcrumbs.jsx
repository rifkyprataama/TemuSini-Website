import { useLocation, Link } from "react-router-dom";

export default function Breadcrumbs() {
    const location = useLocation();
    
    // Logika: Jangan tampilkan di Dashboard (Halaman Depan)
    if (location.pathname === '/dashboard' || location.pathname === '/') return null;

    // Pecah URL path menjadi array. Contoh: "/chat/12" -> ["chat", "12"]
    let currentLink = '';
    const crumbs = location.pathname.split('/')
        .filter(crumb => crumb !== '')
        .map(crumb => {
            currentLink += `/${crumb}`;
            return crumb;
        });

    return (
        <div className="bg-gray-50 border-b border-gray-200">
            <div className="container mx-auto px-4 md:px-6 py-2">
                <div className="text-xs md:text-sm text-gray-500 flex items-center gap-2 flex-wrap font-medium">
                    {/* Root Link (Rumah) */}
                    <Link to="/dashboard" className="hover:text-blue-600 transition flex items-center gap-1">
                        🏠 <span className="hidden md:inline">Beranda</span>
                    </Link>
                    
                    {crumbs.map((crumb, index) => {
                        const isLast = index === crumbs.length - 1;
                        
                        // Mempercantik Teks: 
                        // 1. Hilangkan tanda hubung (-)
                        // 2. Jika isinya angka (ID), ganti teksnya jadi "Detail"
                        let label = crumb.replace(/-/g, ' ');
                        if (!isNaN(label)) label = "Detail Data"; 

                        return (
                            <div key={index} className="flex items-center gap-2">
                                <span className="text-gray-400">/</span>
                                {isLast ? (
                                    <span className="text-blue-600 font-bold capitalize">
                                        {label}
                                    </span>
                                ) : (
                                    <Link to={currentLink} className="hover:text-blue-600 transition capitalize">
                                        {label}
                                    </Link>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}