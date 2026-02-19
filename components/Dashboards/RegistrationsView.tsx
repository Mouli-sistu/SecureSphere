
import React, { useState, useEffect } from 'react';
import GlassCard from '../GlassCard';
import {
    Building2,
    CheckCircle,
    XCircle,
    Clock,
    MoreVertical,
    Search,
    ShieldCheck,
    Trash2,
    Save,
    Share2
} from 'lucide-react';

const RegistrationsView = ({ createNotification }: { createNotification?: any }) => {
    const [orgs, setOrgs] = useState<any[]>([]);
    const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'ACTIVE'>('ALL');
    const [searchQuery, setSearchQuery] = useState('');
    const [openActionId, setOpenActionId] = useState<string | null>(null);

    useEffect(() => {
        loadOrgs();
        const interval = setInterval(loadOrgs, 3000);
        const handleClickOutside = () => setOpenActionId(null);
        window.addEventListener('click', handleClickOutside);
        return () => {
            clearInterval(interval);
            window.removeEventListener('click', handleClickOutside);
        };
    }, []);

    const loadOrgs = async () => {
        try {
            const res = await fetch('/api/orgs');
            if (res.ok) {
                const data = await res.json();
                setOrgs(data);
            }
        } catch (error) {
            console.error('Failed to load orgs', error);
        }
    };

    const updateOrgStatus = async (id: string, newStatus: 'active' | 'rejected') => {
        try {
            const res = await fetch('/api/orgs', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, status: newStatus })
            });

            if (res.ok) {
                loadOrgs();
                const currentOrg = orgs.find(o => o.id === id);
                if (createNotification && currentOrg) {
                    const title = newStatus === 'active' ? 'Kindle Approved' : 'Organization Rejected';
                    const type = newStatus === 'active' ? 'success' : 'warning';
                    createNotification(title, `${currentOrg.name} has been marked as ${newStatus}.`, type);
                }
            }
        } catch (error) {
            console.error('Failed to update org status', error);
        }
    };

    const handleDelete = async (id: string, name: string) => {
        if (confirm(`Are you sure you want to remove ${name}? This cannot be undone.`)) {
            try {
                const res = await fetch(`/api/orgs?id=${id}`, { method: 'DELETE' });
                if (res.ok) {
                    loadOrgs();
                    if (createNotification) createNotification('Organization Removed', `${name} has been deleted permanently.`, 'error');
                }
            } catch (error) {
                console.error('Failed to delete org', error);
            }
        }
    };

    const handleAction = (action: 'save' | 'share', org: any) => {
        if (action === 'save') {
            if (createNotification) createNotification('Data Saved', `Audit logs for ${org.name} have been archived securely.`, 'success');
        } else if (action === 'share') {
            if (createNotification) createNotification('Report Shared', `Compliance report for ${org.name} sent to stakeholders.`, 'info');
        }
    };

    const filteredOrgs = orgs.filter(org => {
        const matchesFilter = filter === 'ALL' || org.status.toUpperCase() === filter;
        const matchesSearch = org.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            org.id.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Headers and filters */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold">Organization Registrations</h2>
                    <p className="opacity-40 text-sm">Manage onboarding requests and ecosystem partners.</p>
                </div>
                <div className="flex items-center gap-2">
                    <div className="flex bg-white/5 rounded-xl p-1 border border-white/10">
                        {['ALL', 'PENDING', 'ACTIVE'].map((f) => (
                            <button
                                key={f}
                                onClick={() => setFilter(f as any)}
                                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${filter === f ? 'bg-indigo-600 text-white shadow-lg' : 'hover:bg-white/5 opacity-60 hover:opacity-100'}`}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <GlassCard className="p-0 !overflow-visible min-h-[400px]">
                <div className="p-4 border-b border-white/5 flex items-center gap-4">
                    <Search className="opacity-40" size={18} />
                    <input
                        type="text"
                        placeholder="Search organizations..."
                        className="bg-transparent outline-none flex-1 text-sm placeholder:opacity-20"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                {/* Removed overflow-visible wrapper since card is now visible, but kept relative for layout stability */}
                <div className="min-h-[300px]">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-white/5 text-[10px] font-black uppercase tracking-widest text-white/40 sticky top-0 backdrop-blur-md z-10">
                            <tr>
                                <th className="px-6 py-4">Organization</th>
                                <th className="px-6 py-4">Industry</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">Onboarded</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {filteredOrgs.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="py-12 text-center opacity-30 text-sm">No organizations found matching your criteria.</td>
                                </tr>
                            ) : (
                                filteredOrgs.map((org, index) => (
                                    <tr key={org.id} className="group hover:bg-white/5 transition-colors relative">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-lg shadow-lg ${org.status === 'active' ? 'bg-indigo-600 text-white' : 'bg-white/10 text-white/40'}`}>
                                                    {org.name.charAt(0)}
                                                </div>
                                                <div className="flex flex-col gap-0.5">
                                                    <p className="text-sm font-bold text-white leading-tight">{org.name}</p>
                                                    <p className="text-[10px] opacity-40 uppercase font-black tracking-widest leading-none mt-1">ORG ID: {org.id}</p>
                                                    <p className="text-[10px] opacity-40 uppercase font-black tracking-widest leading-none">ADMIN ID: {org.adminId || 'N/A'}</p>
                                                    <p className="text-[10px] text-blue-400 font-bold leading-none mt-0.5">{org.adminEmail}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm opacity-80">{org.industry}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-widest inline-flex items-center gap-1.5 ${org.status === 'active' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                                                org.status === 'rejected' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                                                    'bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse'
                                                }`}>
                                                {org.status === 'active' ? <ShieldCheck size={10} /> : org.status === 'rejected' ? <XCircle size={10} /> : <Clock size={10} />}
                                                {org.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-xs opacity-50 font-mono">
                                            {org.onboardedDate}
                                        </td>
                                        <td className="px-6 py-4 text-right relative">
                                            <div className="flex items-center justify-end gap-2">
                                                {org.status === 'pending' && (
                                                    <>
                                                        <button
                                                            onClick={() => updateOrgStatus(org.id, 'active')}
                                                            className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white transition-all" title="Approve">
                                                            <CheckCircle size={16} />
                                                        </button>
                                                        <button
                                                            onClick={() => updateOrgStatus(org.id, 'rejected')}
                                                            className="p-2 rounded-lg bg-rose-500/20 text-rose-400 hover:bg-rose-500 hover:text-white transition-all" title="Reject">
                                                            <XCircle size={16} />
                                                        </button>
                                                    </>
                                                )}

                                                <div className="relative">
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setOpenActionId(openActionId === org.id ? null : org.id);
                                                        }}
                                                        className={`p-2 rounded-lg hover:bg-white/10 transition-all ${openActionId === org.id ? 'bg-white/10 opacity-100' : 'opacity-40 hover:opacity-100'}`}
                                                    >
                                                        <MoreVertical size={16} />
                                                    </button>

                                                    {openActionId === org.id && (
                                                        <div
                                                            className={`absolute right-0 ${index >= filteredOrgs.length - 2 ? 'bottom-full mb-2' : 'top-full mt-2'} w-48 bg-[#1a1a24] border border-white/10 rounded-xl shadow-2xl z-50 overflow-hidden animate-in zoom-in-95 duration-200`}
                                                        >
                                                            <button
                                                                onClick={() => handleAction('save', org)}
                                                                className="w-full text-left px-4 py-3 text-xs font-bold hover:bg-white/5 flex items-center gap-2 text-indigo-400"
                                                            >
                                                                <Save size={14} /> Save Audit Log
                                                            </button>
                                                            <button
                                                                onClick={() => handleAction('share', org)}
                                                                className="w-full text-left px-4 py-3 text-xs font-bold hover:bg-white/5 flex items-center gap-2 text-indigo-400"
                                                            >
                                                                <Share2 size={14} /> Share Report
                                                            </button>
                                                            <div className="h-[1px] bg-white/5 my-1" />
                                                            <button
                                                                onClick={() => handleDelete(org.id, org.name)}
                                                                className="w-full text-left px-4 py-3 text-xs font-bold hover:bg-rose-500/10 text-rose-400 flex items-center gap-2"
                                                            >
                                                                <Trash2 size={14} /> Delete Org
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </GlassCard>
        </div>
    );
};

export default RegistrationsView;
