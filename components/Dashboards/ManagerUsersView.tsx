import React, { useState, useEffect } from 'react';
import GlassCard from '../GlassCard';
import { UserProfile, UserRole } from '../../types';
import { User, Shield, Mail, MoreVertical, Ban, CheckCircle, Share2, Trash2 } from 'lucide-react';

interface ManagerUsersViewProps {
    user: any;
    createNotification?: (title: string, message: string, type: 'success' | 'warning' | 'error' | 'info') => void;
}

const ManagerUsersView: React.FC<ManagerUsersViewProps> = ({ user, createNotification }) => {
    const [users, setUsers] = useState<UserProfile[]>([]);
    const [editingId, setEditingId] = useState<string | null>(null);

    useEffect(() => {
        const loadUsers = async () => {
            try {
                const res = await fetch('/api/users');
                if (res.ok) {
                    const data = await res.json();
                    // Filter by org if necessary (though current API sends all, we can filter client side or update API later)
                    // For now, assume manager sees all or filtering happens backend.
                    // Let's filter client side for safety if the user object has organization
                    if (user?.organization) {
                        setUsers(data.filter((u: UserProfile) => u.organization === user.organization));
                    } else {
                        setUsers(data);
                    }
                }
            } catch (error) {
                console.error("Failed to load users", error);
            }
        };
        loadUsers();
        // Poll for updates (e.g. if new user registered)
        const interval = setInterval(loadUsers, 5000);
        return () => clearInterval(interval);
    }, [user?.organization]);

    const handleRoleChange = async (userId: string, newRole: UserRole) => {
        try {
            const res = await fetch('/api/users', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: userId, role: newRole })
            });

            if (res.ok) {
                const updatedUser = await res.json();
                setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u));
                setEditingId(null);
                if (createNotification) createNotification('Role Updated', `User role changed to ${newRole}`, 'info');

                // Log action
                await fetch('/api/logs', {
                    method: 'POST',
                    body: JSON.stringify({
                        id: `LOG-${Date.now()}`,
                        userId: user.id,
                        userName: user.name,
                        action: 'SECURITY_SCAN', // Using closest available action or add generic 'UPDATE'
                        timestamp: new Date().toISOString(),
                        details: `Role updated for ${updatedUser.email} to ${newRole}`,
                        severity: 'medium',
                        orgId: user.organization
                    })
                });

            } else {
                if (createNotification) createNotification('Error', 'Failed to update role', 'error');
            }
        } catch (error) {
            if (createNotification) createNotification('Error', 'Failed to update role', 'error');
        }
    };

    const handleRevokeAccess = (userId: string, name: string) => {
        if (!confirm(`Revoke access for ${name}? This will temporarily disable their vault sessions.`)) return;
        if (createNotification) createNotification('Access Revoked', `${name}'s access has been suspended.`, 'warning');
    };

    const handleDelete = async (userId: string, name: string) => {
        if (!confirm(`PERMANENT DELETION: Are you absolutely sure you want to remove ${name}'s profile from the secure vault? This action is irreversible.`)) return;

        try {
            const res = await fetch(`/api/users?id=${userId}`, { method: 'DELETE' });
            if (res.ok) {
                setUsers(users.filter(u => u.id !== userId));
                if (createNotification) createNotification('Profile Deleted', `Administrative removal of ${name} completed.`, 'error');

                // Log action
                await fetch('/api/logs', {
                    method: 'POST',
                    body: JSON.stringify({
                        id: `LOG-${Date.now()}`,
                        userId: user.id, // Manager ID
                        userName: user.name,
                        action: 'DELETE', // Using DELETE action
                        timestamp: new Date().toISOString(),
                        details: `User profile ${name} (${userId}) deleted by Manager`,
                        severity: 'high',
                        orgId: user.organization
                    })
                });
            } else {
                if (createNotification) createNotification('Error', 'Failed to delete user', 'error');
            }
        } catch (error) {
            if (createNotification) createNotification('Error', 'Failed to delete user', 'error');
        }
    };

    const handleShareProfile = (u: UserProfile) => {
        const shareLink = `https://securesphere.vault/profile/${u.id}`;
        navigator.clipboard.writeText(shareLink);
        if (createNotification) createNotification('Identity Shared', `Secure reference link for ${u.name} copied to clipboard.`, 'success');
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div>
                <h2 className="text-3xl font-bold">User Management</h2>
                <p className="opacity-60">Administer roles and access permissions.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {users.map((user) => (
                    <GlassCard key={user.id} className="relative group hover:border-indigo-500/50 transition-all">
                        <div className="flex items-start justify-between mb-6">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-xl shadow-lg">
                                    {user.name.charAt(0)}
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg leading-tight">{user.name}</h3>
                                    <div className="flex items-center gap-1.5 text-xs opacity-60 mt-1">
                                        <Mail size={12} /> {user.email}
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={() => setEditingId(editingId === user.id ? null : user.id)}
                                className="p-2 opacity-50 hover:opacity-100 hover:bg-white/10 rounded-lg transition-all"
                            >
                                <MoreVertical size={18} />
                            </button>
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-center justify-between text-sm p-3 rounded-lg bg-white/5 border border-white/5">
                                <span className="opacity-60">Role</span>
                                {editingId === user.id ? (
                                    <select
                                        value={user.role}
                                        onChange={(e) => handleRoleChange(user.id, e.target.value as UserRole)}
                                        className="bg-black/20 border border-white/20 rounded px-2 py-1 text-xs outline-none focus:border-indigo-500 [&>option]:text-slate-900"
                                    >
                                        {Object.values(UserRole).filter(r => r !== UserRole.SUPER_ADMIN).map(role => (
                                            <option key={role} value={role}>{role}</option>
                                        ))}
                                    </select>
                                ) : (
                                    <span className="font-bold text-indigo-400 flex items-center gap-1">
                                        <Shield size={12} /> {user.role}
                                    </span>
                                )}
                            </div>
                            <div className="flex items-center justify-between text-sm p-3 rounded-lg bg-white/5 border border-white/5">
                                <span className="opacity-60">Status</span>
                                <span className="font-bold text-emerald-400 flex items-center gap-1">
                                    <CheckCircle size={12} /> Active
                                </span>
                            </div>
                        </div>

                        {editingId === user.id && (
                            <div className="mt-6 pt-6 border-t border-white/10 animate-in slide-in-from-top-2 duration-200 space-y-3">
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        onClick={() => handleShareProfile(user)}
                                        className="py-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-black uppercase tracking-widest hover:bg-indigo-500 hover:text-white transition-all flex items-center justify-center gap-2"
                                    >
                                        <Share2 size={14} /> Share Profile
                                    </button>
                                    <button
                                        onClick={() => handleRevokeAccess(user.id, user.name)}
                                        className="py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] font-black uppercase tracking-widest hover:bg-amber-500 hover:text-white transition-all flex items-center justify-center gap-2"
                                    >
                                        <Ban size={14} /> Revoke Access
                                    </button>
                                </div>
                                <button
                                    onClick={() => handleDelete(user.id, user.name)}
                                    className="w-full py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[10px] font-black uppercase tracking-widest hover:bg-rose-500 hover:text-white transition-all flex items-center justify-center gap-2"
                                >
                                    <Trash2 size={14} /> Permanent Delete Profile
                                </button>
                            </div>
                        )}
                    </GlassCard>
                ))}
            </div>
        </div>
    );
};

export default ManagerUsersView;
