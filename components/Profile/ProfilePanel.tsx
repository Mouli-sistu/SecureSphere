import React from 'react';
import { UserProfile, UserRole } from '../../types';
import {
    User,
    Settings,
    LogOut,
    Shield,
    CreditCard,
    Bell
} from 'lucide-react';

interface ProfilePanelProps {
    user: UserProfile;
    onClose: () => void;
    onLogout: () => void;
    onNavigate: (view: string) => void;
}

const ProfilePanel: React.FC<ProfilePanelProps> = ({ user, onClose, onLogout, onNavigate }) => {
    return (
        <div className="absolute top-16 right-8 w-80 bg-[#1a1b26] border border-white/10 rounded-2xl shadow-2xl backdrop-blur-xl z-50 animate-in fade-in zoom-in-95 duration-200 overflow-hidden">
            {/* Header / Banner */}
            <div className="h-24 bg-gradient-to-r from-indigo-600 to-purple-600 relative">
                <div className="absolute -bottom-8 left-6">
                    <div className="w-20 h-20 rounded-2xl border-4 border-[#1a1b26] bg-[#1a1b26] flex items-center justify-center overflow-hidden">
                        <div className={`w-full h-full flex items-center justify-center text-2xl font-bold ${user.role === UserRole.SUPER_ADMIN ? 'bg-emerald-500 text-white' : 'bg-indigo-500 text-white'}`}>
                            {user.name.charAt(0)}
                        </div>
                    </div>
                </div>
            </div>

            <div className="pt-10 pb-6 px-6">
                <div className="mb-6">
                    <h3 className="text-lg font-bold text-white">{user.name}</h3>
                    <p className="text-sm opacity-60 mb-1">{user.email}</p>
                    <div className="flex items-center gap-2 mt-2">
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-widest ${user.role === UserRole.SUPER_ADMIN ? 'bg-emerald-500/20 text-emerald-400' : 'bg-indigo-500/20 text-indigo-400'}`}>
                            {user.role}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-white/5 text-[10px] font-black uppercase tracking-widest opacity-60">
                            {user.organization}
                        </span>
                    </div>
                </div>

                <div className="space-y-2 border-t border-white/5 pt-4">
                    <button
                        onClick={() => { onNavigate('profile'); onClose(); }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 transition-colors group text-left"
                    >
                        <div className="p-2 rounded-lg bg-white/5 group-hover:bg-indigo-500/20 group-hover:text-indigo-400 transition-colors">
                            <User size={16} />
                        </div>
                        <div>
                            <p className="text-sm font-bold">Edit Profile</p>
                            <p className="text-[10px] opacity-40">Manage account details</p>
                        </div>
                    </button>

                    <button
                        onClick={() => { onNavigate('settings'); onClose(); }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 transition-colors group text-left"
                    >
                        <div className="p-2 rounded-lg bg-white/5 group-hover:bg-indigo-500/20 group-hover:text-indigo-400 transition-colors">
                            <Settings size={16} />
                        </div>
                        <div>
                            <p className="text-sm font-bold">Settings</p>
                            <p className="text-[10px] opacity-40">Preferences & Security</p>
                        </div>
                    </button>
                </div>

                <div className="border-t border-white/5 mt-4 pt-4">
                    <button
                        onClick={onLogout}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-rose-500/10 hover:text-rose-400 transition-colors group text-left"
                    >
                        <div className="p-2 rounded-lg bg-white/5 group-hover:bg-rose-500/20 transition-colors">
                            <LogOut size={16} />
                        </div>
                        <div>
                            <p className="text-sm font-bold">Sign Out</p>
                        </div>
                    </button>
                </div>
            </div>

            {/* Overlay to close when clicking outside (handled by parent usually, but good to have a backdrop if needed, though this component is just the panel) */}
        </div>
    );
};

export default ProfilePanel;
