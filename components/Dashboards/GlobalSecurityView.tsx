
import React, { useState, useEffect } from 'react';
import GlassCard from '../GlassCard';
import {
    ShieldAlert,
    ShieldCheck,
    Search,
    AlertTriangle,
    Globe,
    MapPin,
    X
} from 'lucide-react';

const GlobalSecurityView: React.FC = () => {
    const [logs, setLogs] = useState<any[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedLog, setSelectedLog] = useState<any>(null);

    useEffect(() => {
        loadLogs();
        const interval = setInterval(loadLogs, 3000);
        return () => clearInterval(interval);
    }, []);

    const loadLogs = async () => {
        try {
            const res = await fetch('/api/logs');
            if (res.ok) {
                const data = await res.json();
                setLogs(data);
            }
        } catch (error) {
            console.error('Failed to load logs', error);
        }
    };

    const filteredLogs = logs.filter(log =>
        log.fileName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.details?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold">Global Security Monitor</h2>
                    <p className="opacity-40 text-sm">Real-time threat detection and audit logs.</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                        <ShieldCheck size={18} />
                        <span className="text-xs font-bold uppercase tracking-widest">System Secure</span>
                    </div>
                    <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                        <Globe size={18} />
                        <span className="text-xs font-bold uppercase tracking-widest">Network Active</span>
                    </div>
                </div>
            </div>

            {/* Threat Map Placeholder */}
            <GlassCard className="h-64 relative overflow-hidden group">
                <div className="absolute inset-0 bg-[url('https://upload.wikimedia.org/wikipedia/commons/e/ec/World_map_blank_without_borders.svg')] bg-cover bg-center opacity-10 group-hover:opacity-20 transition-opacity invert" />
                <div className="relative z-10 flex flex-col items-center justify-center h-full text-center">
                    <div className="w-16 h-16 rounded-full bg-indigo-500/20 animate-pulse flex items-center justify-center mb-4">
                        <Globe size={32} className="text-indigo-400" />
                    </div>
                    <h3 className="text-xl font-bold">Global Threat Map</h3>
                    <p className="text-sm opacity-40 max-w-md mt-2">Live visualization of cross-region encrypted traffic and intercepted threats.</p>

                    {/* Simulated Pins */}
                    <button
                        onClick={() => setSelectedLog({ fileName: 'US-East-1 Node', details: 'Traffic Spike Detected', severity: 'medium', action: 'NETWORK_ALERT', timestamp: new Date().toISOString() })}
                        className="absolute top-1/4 left-1/4 w-3 h-3 bg-emerald-500 rounded-full animate-ping hover:scale-150 transition-transform cursor-pointer"
                        title="North America Node"
                    />
                    <button
                        onClick={() => setSelectedLog({ fileName: 'Asia-Pacific Cluster', details: 'Unauthorized Access Attempt Blocked', severity: 'high', action: 'SECURITY_BLOCK', timestamp: new Date().toISOString() })}
                        className="absolute top-1/3 right-1/4 w-3 h-3 bg-emerald-500 rounded-full animate-ping delay-700 hover:scale-150 transition-transform cursor-pointer"
                        title="Asia Node"
                    />
                    <button
                        onClick={() => setSelectedLog({ fileName: 'EU-West Gateway', details: 'Encryption Protocol Update', severity: 'low', action: 'SYSTEM_EVENT', timestamp: new Date().toISOString() })}
                        className="absolute bottom-1/3 left-1/2 w-3 h-3 bg-indigo-500 rounded-full animate-ping delay-300 hover:scale-150 transition-transform cursor-pointer"
                        title="EU Node"
                    />
                </div>
            </GlassCard>

            {selectedLog && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={() => setSelectedLog(null)}>
                    <GlassCard className="max-w-md w-full animate-in zoom-in duration-300 pointer-events-auto" onClick={(e: any) => e.stopPropagation()}>
                        <div className="flex justify-between items-start mb-6">
                            <div className="flex items-center gap-3">
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${selectedLog.severity === 'high' ? 'bg-rose-500/20 text-rose-500' : 'bg-indigo-500/20 text-indigo-500'}`}>
                                    <ShieldAlert size={24} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold">Investigation Details</h3>
                                    <p className="text-xs opacity-50 uppercase tracking-widest">{selectedLog.action}</p>
                                </div>
                            </div>
                            <button onClick={() => setSelectedLog(null)} className="opacity-50 hover:opacity-100 hover:bg-white/10 p-2 rounded-full transition-all">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="space-y-4 mb-8">
                            <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                                <p className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-1">Target / Source</p>
                                <p className="font-mono text-sm">{selectedLog.fileName || 'N/A'}</p>
                            </div>
                            <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                                <p className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-1">Event Context</p>
                                <p className="text-sm leading-relaxed opacity-80">{selectedLog.details}</p>
                            </div>
                            <div className="flex gap-4">
                                <div className="flex-1 bg-white/5 p-3 rounded-xl border border-white/10">
                                    <p className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-1">Timestamp</p>
                                    <p className="text-xs font-mono opacity-70">{new Date(selectedLog.timestamp).toLocaleString()}</p>
                                </div>
                                <div className="flex-1 bg-white/5 p-3 rounded-xl border border-white/10">
                                    <p className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-1">Severity</p>
                                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${selectedLog.severity === 'high' ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                                        {selectedLog.severity.toUpperCase()}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button className="flex-1 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 font-bold text-sm transition-all">
                                Archive Log
                            </button>
                            <button className="flex-1 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm transition-all shadow-lg shadow-indigo-500/20">
                                Take Action
                            </button>
                        </div>
                    </GlassCard>
                </div>
            )}

            <GlassCard className="p-0 overflow-hidden">
                <div className="p-4 border-b border-white/5 flex items-center gap-4">
                    <Search className="opacity-40" size={18} />
                    <input
                        type="text"
                        placeholder="Search security logs..."
                        className="bg-transparent outline-none flex-1 text-sm placeholder:opacity-20"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-white/5 text-[10px] font-black uppercase tracking-widest text-white/40">
                            <tr>
                                <th className="px-6 py-4">Severity</th>
                                <th className="px-6 py-4">Action</th>
                                <th className="px-6 py-4">Context</th>
                                <th className="px-6 py-4">Org / User</th>
                                <th className="px-6 py-4 text-right">Timestamp</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {filteredLogs.map((log) => (
                                <tr key={log.id} className="group hover:bg-white/5 transition-colors">
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-widest inline-flex items-center gap-1.5 ${log.severity === 'high' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                                            'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                            }`}>
                                            {log.severity === 'high' ? <ShieldAlert size={10} /> : <ShieldCheck size={10} />}
                                            {log.severity}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm font-bold">{log.action}</td>
                                    <td className="px-6 py-4 cursor-pointer" onClick={() => setSelectedLog(log)}>
                                        <div className="max-w-xs">
                                            <p className="text-sm font-medium truncate group-hover:text-indigo-400 transition-colors">{log.fileName || 'System Event'}</p>
                                            <p className="text-[10px] opacity-40 truncate">{log.details}</p>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <p className="text-xs font-bold">{log.userName || 'System'}</p>
                                        <p className="text-[10px] opacity-40 uppercase tracking-widest">{log.orgId || 'CLUSTER'}</p>
                                    </td>
                                    <td className="px-6 py-4 text-right text-xs opacity-40 font-mono">
                                        {log.timestamp ? new Date(log.timestamp).toLocaleTimeString() : 'N/A'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </GlassCard>
        </div>
    );
};

export default GlobalSecurityView;
