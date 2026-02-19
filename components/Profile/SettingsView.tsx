import React, { useState, useEffect } from 'react';
import GlassCard from '../GlassCard';
import {
    Bell,
    Moon,
    Shield,
    Smartphone,
    Monitor,
    ToggleLeft,
    ToggleRight
} from 'lucide-react';

interface SettingsViewProps {
    theme: 'dark' | 'light';
    toggleTheme: () => void;
}

const SettingsView: React.FC<SettingsViewProps> = ({ theme, toggleTheme }) => {
    const [settings, setSettings] = useState({
        emailNotifications: true,
        pushNotifications: false,
        twoFactorAuth: true,
        sessionTimeout: '30m'
    });

    const toggle = (key: keyof typeof settings) => {
        setSettings(prev => ({ ...prev, [key]: !prev[key] }));
    };

    return (
        <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
                <h2 className="text-3xl font-black mb-2">Platform Settings</h2>
                <p className="opacity-40">Configure your workspace preferences and security policies.</p>
            </div>

            <GlassCard className="p-0 overflow-hidden">
                <div className="bg-white/5 p-4 border-b border-white/5">
                    <h3 className="font-bold flex items-center gap-2">
                        <Monitor size={18} className="text-indigo-400" /> Interface & Appearance
                    </h3>
                </div>
                <div className="p-6 space-y-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="font-bold text-sm">Dark Mode</p>
                            <p className="text-xs opacity-40">Toggle between light and dark themes</p>
                        </div>
                        <button onClick={toggleTheme} className={`text-2xl transition-colors ${theme === 'dark' ? 'text-indigo-400' : 'opacity-40'}`}>
                            {theme === 'dark' ? <ToggleRight size={32} /> : <ToggleLeft size={32} />}
                        </button>
                    </div>
                </div>
            </GlassCard>

            <GlassCard className="p-0 overflow-hidden">
                <div className="bg-white/5 p-4 border-b border-white/5">
                    <h3 className="font-bold flex items-center gap-2">
                        <Bell size={18} className="text-indigo-400" /> Notifications
                    </h3>
                </div>
                <div className="p-6 space-y-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="font-bold text-sm">Email Alerts</p>
                            <p className="text-xs opacity-40">Receive daily summaries and critical alerts</p>
                        </div>
                        <button onClick={() => toggle('emailNotifications')} className={`text-2xl transition-colors ${settings.emailNotifications ? 'text-indigo-400' : 'opacity-40'}`}>
                            {settings.emailNotifications ? <ToggleRight size={32} /> : <ToggleLeft size={32} />}
                        </button>
                    </div>
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="font-bold text-sm">Push Notifications</p>
                            <p className="text-xs opacity-40">Real-time browser notifications</p>
                        </div>
                        <button onClick={() => toggle('pushNotifications')} className={`text-2xl transition-colors ${settings.pushNotifications ? 'text-indigo-400' : 'opacity-40'}`}>
                            {settings.pushNotifications ? <ToggleRight size={32} /> : <ToggleLeft size={32} />}
                        </button>
                    </div>
                </div>
            </GlassCard>

            <GlassCard className="p-0 overflow-hidden">
                <div className="bg-white/5 p-4 border-b border-white/5">
                    <h3 className="font-bold flex items-center gap-2">
                        <Shield size={18} className="text-emerald-400" /> Security
                    </h3>
                </div>
                <div className="p-6 space-y-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="font-bold text-sm">Two-Factor Authentication</p>
                            <p className="text-xs opacity-40">Require 2FA for all new device logins</p>
                        </div>
                        <button onClick={() => toggle('twoFactorAuth')} className={`text-2xl transition-colors ${settings.twoFactorAuth ? 'text-emerald-400' : 'opacity-40'}`}>
                            {settings.twoFactorAuth ? <ToggleRight size={32} /> : <ToggleLeft size={32} />}
                        </button>
                    </div>
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="font-bold text-sm">Session Timeout</p>
                            <p className="text-xs opacity-40">Auto-logout after inactivity</p>
                        </div>
                        <select className="bg-white/5 border border-white/10 rounded-lg px-3 py-1 text-sm font-bold outline-none">
                            <option>15 minutes</option>
                            <option>30 minutes</option>
                            <option>1 hour</option>
                        </select>
                    </div>
                </div>
            </GlassCard>

        </div>
    );
};

export default SettingsView;
