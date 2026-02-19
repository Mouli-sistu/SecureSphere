import React, { useState, useEffect } from 'react';
import { UserProfile, UserRole } from '../../types';
import GlassCard from '../GlassCard';
import {
    User,
    Mail,
    AtSign,
    BookOpen,
    Save,
    Camera,
    Lock,
    ShieldCheck
} from 'lucide-react';

interface ProfileViewProps {
    user: UserProfile;
    onUpdateUser: (updatedUser: UserProfile) => void;
    createNotification?: (title: string, message: string, type: 'info' | 'success' | 'warning' | 'error') => void;
}

const ProfileView: React.FC<ProfileViewProps> = ({ user, onUpdateUser, createNotification }) => {
    const [formData, setFormData] = useState({
        name: user.name,
        email: user.email || '',
        username: user.name.toLowerCase().replace(/\s/g, ''),
        bio: 'Security enthusiast and platform administrator.',
        password: ''
    });

    const [isSaving, setIsSaving] = useState(false);

    // Profile data is loaded from user prop passed from parent (API-sourced)
    useEffect(() => {
        setFormData(prev => ({
            ...prev,
            name: user.name,
            email: user.email || '',
            username: user.name.toLowerCase().replace(/\s/g, '')
        }));
    }, [user.id]);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);

        try {
            // Save profile to API
            await fetch('/api/users', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: user.id,
                    name: formData.name,
                    email: formData.email
                })
            });

            // Update global user state
            onUpdateUser({
                ...user,
                name: formData.name,
                email: formData.email
            });

            if (createNotification) {
                createNotification('Profile Updated', 'Your profile information has been successfully saved.', 'success');
            }
        } catch (error) {
            console.error('Failed to save profile', error);
            if (createNotification) {
                createNotification('Save Failed', 'Could not update your profile. Please try again.', 'error');
            }
        }

        setIsSaving(false);
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
                <h2 className="text-3xl font-black mb-2">Profile Management</h2>
                <p className="opacity-40">Manage your identity and authentication credentials.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Profile Card & Avatar */}
                <GlassCard className="flex flex-col items-center text-center p-8 h-fit">
                    <div className="relative group cursor-pointer mb-6">
                        <div className={`w-32 h-32 rounded-full flex items-center justify-center text-4xl font-bold shadow-2xl ${user.role === UserRole.SUPER_ADMIN ? 'bg-emerald-600 text-white' : 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white'}`}>
                            {user.name.charAt(0)}
                        </div>
                        <div className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Camera className="text-white" size={32} />
                        </div>
                    </div>

                    <h3 className="text-xl font-bold mb-1">{formData.name}</h3>
                    <p className="text-indigo-400 font-bold text-sm mb-4">@{formData.username}</p>

                    <div className="w-full flex justify-center gap-2 mb-6">
                        <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest">
                            {user.role}
                        </span>
                    </div>

                    <div className="w-full pt-6 border-t border-white/5 space-y-4">
                        <div className="flex justify-between text-sm">
                            <span className="opacity-40">Organization</span>
                            <span className="font-bold">{user.organization}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="opacity-40">Join Date</span>
                            <span className="font-mono opacity-60">2024-02-15</span>
                        </div>
                    </div>

                    {/* Master Identity Card (Spec-Specific for Dev/Tester/Designer) */}
                    {(user.role === UserRole.DEVELOPER || user.role === UserRole.TESTER || user.role === UserRole.DESIGNER || user.role === UserRole.MANAGER || user.role === UserRole.AUDITOR) && (
                        <div className="w-full mt-8 p-5 rounded-3xl bg-indigo-500/10 border border-indigo-500/20 text-left relative overflow-hidden group/card shadow-[0_0_30px_rgba(99,102,241,0.1)]">
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover/card:scale-110 transition-transform">
                                <ShieldCheck size={40} className="text-indigo-400" />
                            </div>
                            <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-4">Master Identity Token</p>

                            <div className="space-y-4 relative z-10">
                                <div>
                                    <p className="text-[9px] opacity-40 uppercase font-black tracking-widest mb-1">System Identifier</p>
                                    <p className="text-sm font-black font-mono tracking-tight text-white">{user.id}</p>
                                </div>

                                <div>
                                    <p className="text-[9px] opacity-40 uppercase font-black tracking-widest mb-1 shadow-sm">Vault Master Key</p>
                                    <div className="p-3 rounded-xl bg-black/40 border border-white/5 font-mono text-xs text-indigo-300 font-bold break-all flex items-center justify-between group/key">
                                        <span>{user.accessKey || '••••-••••-••••'}</span>
                                        <Lock size={12} className="opacity-20 group-hover/key:opacity-100 transition-opacity" />
                                    </div>
                                </div>
                            </div>

                            <div className="mt-6 pt-4 border-t border-white/5">
                                <p className="text-[8px] leading-relaxed opacity-40 font-medium italic">
                                    CRITICAL: This token grants full authority to organizational archives. Do not share.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Standard Identity Info (For others or as fallback) */}
                    {!(user.role === UserRole.DEVELOPER || user.role === UserRole.TESTER || user.role === UserRole.DESIGNER) && (
                        <div className="w-full mt-8 p-4 rounded-2xl bg-white/5 border border-white/10 text-left">
                            <p className="text-xs opacity-40 mb-1 uppercase tracking-widest font-bold">Current Identity</p>
                            <p className="text-sm font-semibold truncate">{user.name}</p>
                            <p className={`text-[10px] uppercase tracking-tighter font-bold ${user.role === UserRole.SUPER_ADMIN ? 'text-emerald-500' : 'text-indigo-500'}`}>{user.role}</p>
                        </div>
                    )}
                </GlassCard>

                {/* Edit Form */}
                <div className="md:col-span-2">
                    <GlassCard className="p-8">
                        <form onSubmit={handleSave} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black opacity-40 uppercase tracking-widest ml-1">Full Name</label>
                                    <div className="relative">
                                        <User className="absolute left-4 top-1/2 -translate-y-1/2 opacity-20" size={18} />
                                        <input
                                            type="text"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-indigo-500/50 transition-all font-bold"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black opacity-40 uppercase tracking-widest ml-1">Username</label>
                                    <div className="relative">
                                        <AtSign className="absolute left-4 top-1/2 -translate-y-1/2 opacity-20" size={18} />
                                        <input
                                            type="text"
                                            value={formData.username}
                                            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-indigo-500/50 transition-all font-mono text-sm"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black opacity-40 uppercase tracking-widest ml-1">Work Email</label>
                                <div className="relative">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 opacity-20" size={18} />
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-indigo-500/50 transition-all"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black opacity-40 uppercase tracking-widest ml-1">Bio / Role Description</label>
                                <div className="relative">
                                    <BookOpen className="absolute left-4 top-4 opacity-20" size={18} />
                                    <textarea
                                        value={formData.bio}
                                        onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                        rows={4}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-indigo-500/50 transition-all resize-none text-sm leading-relaxed"
                                    />
                                </div>
                            </div>

                            <div className="pt-6 border-t border-white/5">
                                <h4 className="text-sm font-bold mb-4 flex items-center gap-2 text-indigo-400">
                                    <Lock size={16} /> Security
                                </h4>
                                <div className="space-y-2 opacity-50 hover:opacity-100 transition-opacity">
                                    <label className="text-[10px] font-black opacity-40 uppercase tracking-widest ml-1">Change Password</label>
                                    <input
                                        type="password"
                                        placeholder="Leave blank to keep current password"
                                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 outline-none focus:border-indigo-500/50 transition-all"
                                    />
                                </div>
                            </div>

                            <div className="pt-4 flex justify-end">
                                <button
                                    type="submit"
                                    disabled={isSaving}
                                    className="px-8 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center gap-2 transition-all disabled:opacity-50"
                                >
                                    {isSaving ? 'Saving Changes...' : <><Save size={18} /> Save Changes</>}
                                </button>
                            </div>
                        </form>
                    </GlassCard>
                </div>
            </div>
        </div>
    );
};

export default ProfileView;
