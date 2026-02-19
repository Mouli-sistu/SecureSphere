import React from 'react';
import { CheckCircle, AlertCircle, Info } from 'lucide-react';

interface ToastProps {
    message: string;
    type: 'success' | 'error' | 'info';
}

const Toast: React.FC<ToastProps> = ({ message, type }) => {
    const styles = {
        success: 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400',
        error: 'bg-rose-500/10 border-rose-500/50 text-rose-400',
        info: 'bg-indigo-500/10 border-indigo-500/50 text-indigo-400'
    };

    const icons = {
        success: <CheckCircle size={20} />,
        error: <AlertCircle size={20} />,
        info: <Info size={20} />
    };

    return (
        <div className={`fixed bottom-8 right-8 z-[100] flex items-center gap-3 px-6 py-4 rounded-xl border backdrop-blur-md shadow-2xl animate-in slide-in-from-right-full duration-300 ${styles[type]}`}>
            {icons[type]}
            <span className="font-bold text-sm">{message}</span>
        </div>
    );
};

export default Toast;
