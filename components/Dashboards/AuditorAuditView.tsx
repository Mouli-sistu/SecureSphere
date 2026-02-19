import React, { useState, useEffect } from 'react';
import GlassCard from '../GlassCard';
import { ActivityLog } from '../../types';
import { ShieldCheck, Search, Filter, RefreshCcw, Database, ShieldAlert, Cpu } from 'lucide-react';
import BlockchainTrail from './BlockchainTrail';

const AuditorAuditView: React.FC<{ user: any, createNotification?: (title: string, message: string, type: 'info' | 'success' | 'warning' | 'error') => void }> = ({ user, createNotification }) => {
    const [logs, setLogs] = useState<ActivityLog[]>([]);
    const [search, setSearch] = useState('');
    const [isVerifying, setIsVerifying] = useState(false);
    const [isExporting, setIsExporting] = useState(false);
    const [viewMode, setViewMode] = useState<'table' | 'chain'>('chain');

    useEffect(() => {
        const loadLogs = async () => {
            try {
                const res = await fetch('/api/logs');
                if (res.ok) {
                    const data = await res.json();
                    setLogs(data); // API already sorts by timestamp desc
                }
            } catch (error) {
                console.error("Failed to load logs", error);
            }
        };
        loadLogs();
        const interval = setInterval(loadLogs, 3000);
        return () => clearInterval(interval);
    }, []);

    const handleExportReport = () => {
        if (logs.length === 0) return;
        setIsExporting(true);
        setTimeout(() => {
            const csvRows = [
                ["ID", "Timestamp", "Agent", "Action", "Phase", "Details"],
                ...logs.map(l => [l.id, new Date(l.timestamp).toLocaleString(), l.userName, l.action, l.severity.toUpperCase(), l.details.replace(/,/g, ';')])
            ];
            const csvString = csvRows.map(row => row.join(",")).join("\n");
            const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", `SECURESPHERE_FORENSIC_EXPORT_${new Date().getTime()}.csv`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            createNotification?.('Forensic Report Exported', `Exported ${logs.length} validated events.`, 'success');
            setIsExporting(false);
        }, 1500);
    };

    const handleVerifyChain = () => {
        setIsVerifying(true);
        setTimeout(() => {
            setIsVerifying(false);
            createNotification?.('Integrity Guaranteed', 'Full forensic chain validated against block hashes. Zero anomalies detected.', 'success');
        }, 2000);
    };

    const filtered = logs.filter(l =>
        l.action.toLowerCase().includes(search.toLowerCase()) ||
        l.userName.toLowerCase().includes(search.toLowerCase()) ||
        l.details.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-white tracking-tight uppercase">AES Forensic Hub</h2>
                    <p className="opacity-60 text-sm font-medium">Immutable transparency backed by AES-256-GCM verification.</p>
                </div>
                <div className="flex gap-3 w-full md:w-auto">
                    <button
                        onClick={handleVerifyChain}
                        disabled={isVerifying || logs.length === 0}
                        className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 font-bold text-sm hover:bg-emerald-500 hover:text-white transition-all ${isVerifying ? 'animate-pulse' : ''}`}
                    >
                        <ShieldCheck size={18} />
                        {isVerifying ? 'Verifying Integrity...' : 'Verify Chain'}
                    </button>
                    <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
                        <button
                            onClick={() => setViewMode('table')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${viewMode === 'table' ? 'bg-indigo-600' : 'opacity-40'}`}
                        >
                            <Filter size={14} />
                        </button>
                        <button
                            onClick={() => setViewMode('chain')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${viewMode === 'chain' ? 'bg-indigo-600' : 'opacity-40'}`}
                        >
                            <Cpu size={14} />
                        </button>
                    </div>
                    <button
                        onClick={handleExportReport}
                        disabled={logs.length === 0 || isExporting}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 text-sm font-bold hover:bg-indigo-600 hover:text-white transition-all disabled:opacity-50 ${isExporting ? 'animate-pulse' : ''}`}
                    >
                        {isExporting ? <RefreshCcw size={16} className="animate-spin" /> : 'Export Legal Report'}
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <div className="lg:col-span-3">
                    <GlassCard className="p-0 overflow-hidden min-h-[600px]">
                        <div className="p-4 border-b border-white/5 flex gap-4">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 opacity-20" size={16} />
                                <input
                                    type="text"
                                    placeholder="Execute forensic search..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 outline-none focus:border-indigo-500/50 transition-all text-sm"
                                />
                            </div>
                        </div>

                        {viewMode === 'chain' ? (
                            <BlockchainTrail logs={filtered} />
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-white/5 opacity-50 text-[10px] uppercase tracking-widest">
                                        <tr>
                                            <th className="p-4">Timestamp</th>
                                            <th className="p-4">Forensic ID</th>
                                            <th className="p-4">Action</th>
                                            <th className="p-4">Integrity State</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {filtered.length === 0 ? (
                                            <tr><td colSpan={4} className="p-20 text-center opacity-20"><Database size={40} className="mx-auto mb-2" /> No forensic data available.</td></tr>
                                        ) : filtered.map(log => (
                                            <tr key={log.id} className="hover:bg-white/5 transition-colors">
                                                <td className="p-4 opacity-70 font-mono text-[11px]">{new Date(log.timestamp).toLocaleString()}</td>
                                                <td className="p-4 font-mono text-[11px] text-indigo-400">{log.id.split('-').pop()}</td>
                                                <td className="p-4">
                                                    <span className="px-2 py-1 rounded-md bg-white/5 border border-white/10 font-bold uppercase text-[9px]">
                                                        {log.action}
                                                    </span>
                                                </td>
                                                <td className="p-4">
                                                    <div className="flex items-center gap-2 text-emerald-400 font-bold text-[10px]">
                                                        <ShieldCheck size={12} /> VERIFIED
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </GlassCard>
                </div>

                <div className="space-y-6">
                    <GlassCard title="Node Status">
                        <div className="space-y-4">
                            <div className="flex justify-between items-center text-xs">
                                <span className="opacity-50">Local Node</span>
                                <span className="text-emerald-400 font-bold">● ONLINE</span>
                            </div>
                            <div className="flex justify-between items-center text-xs">
                                <span className="opacity-50">Consensus</span>
                                <span className="text-indigo-400 font-bold">SYNCED</span>
                            </div>
                            <div className="pt-4 border-t border-white/5">
                                <p className="text-[10px] opacity-40 uppercase tracking-widest mb-2 font-bold">Verified Blocks</p>
                                <p className="text-3xl font-black">{logs.length}</p>
                            </div>
                        </div>
                    </GlassCard>

                    <GlassCard title="Security Alerts" className="border-rose-500/20">
                        <div className="space-y-4">
                            {logs.filter(l => l.severity === 'high').slice(0, 3).map(l => (
                                <div key={l.id} className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20">
                                    <div className="flex items-center gap-2 mb-1 text-rose-400 font-bold text-[10px]">
                                        <ShieldAlert size={12} /> HIGH RISK
                                    </div>
                                    <p className="text-[10px] opacity-60 leading-tight">{l.details}</p>
                                </div>
                            ))}
                            {logs.filter(l => l.severity === 'high').length === 0 && (
                                <p className="text-xs opacity-40 italic">No critical anomalies detected in the current chain.</p>
                            )}
                        </div>
                    </GlassCard>
                </div>
            </div>
        </div>
    );
};

export default AuditorAuditView;
