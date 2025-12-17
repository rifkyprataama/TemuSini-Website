import { useState } from "react";

export default function Tooltip({ text, children }) {
    const [isVisible, setIsVisible] = useState(false);

    return (
        <div 
            className="relative flex items-center justify-center"
            onMouseEnter={() => setIsVisible(true)}
            onMouseLeave={() => setIsVisible(false)}
        >
            {children}
            
            {/* Tampilan Tooltip */}
            {isVisible && (
                <div className="absolute top-full mt-2 px-2 py-1 bg-gray-800 text-white text-xs rounded shadow-lg whitespace-nowrap z-50 animate-fade-in-down">
                    {text}
                    {/* Panah kecil ke atas */}
                    <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-gray-800 rotate-45"></div>
                </div>
            )}
        </div>
    );
}