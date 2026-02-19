import React, { useState, useEffect } from 'react';
import GlassCard from '../GlassCard';
import { ActivityLog } from '../../types';
import { Clock, ShieldAlert, Activity, Filter, Search } from 'lucide-react';

interface ManagerAuditViewProps {
    user: any;
    createNotification?: (title: string, message: string, type: 'success' | 'warning' | 'error' | 'info') => void;
}

const ManagerAuditView: React.FC<ManagerAuditViewProps> = ({ user, createNotification }) => {
    const [logs, setLogs] = useState<ActivityLog[]>([]);
    const [limit, setLimit] = useState(20);

    useEffect(() => {
        const loadLogs = async () => {
            try {
                const res = await fetch('/api/logs');
                if (res.ok) {
                    const data = await res.json();
                    // Filter by Org if needed
                    if (user?.organization) {
                        setLogs(data.filter((l: ActivityLog) => l.orgId === user.organization || !l.orgId));
                    } else {
                        setLogs(data);
                    }
                }
            } catch (error) {
                console.error("Failed to load logs", error);
            }
        };
        loadLogs();
        const interval = setInterval(loadLogs, 2000); // 2s polling for live feed feel
        return () => clearInterval(interval);
    }, [user?.organization]);

    const getSeverityColor = (severity: string) => {
        switch (severity) {
            case 'high': return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
            case 'medium': return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
            default: return 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20';
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold">System Audit Logs</h2>
                    <p className="opacity-60">Full chronology of system events and security alerts.</p>
                </div>
                <button className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors flex items-center gap-2 text-sm font-bold">
                    <Filter size={16} /> Filter Logs
                </button>
            </div>

            <GlassCard className="p-0 overflow-hidden">
                <div className="divide-y divide-white/5">
                    {logs.slice(0, limit).map((log) => (
                        <div key={log.id} className="p-4 flex items-start gap-4 hover:bg-white/5 transition-colors">
                            <div className={`mt-1 p-2 rounded-lg border ${getSeverityColor(log.severity)}`}>
                                <Activity size={18} />
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-1">
                                    <h4 className="font-bold text-white/90">{log.action.replace('_', ' ')}</h4>
                                    <span className="text-xs font-mono opacity-50 flex items-center gap-1">
                                        <Clock size={12} /> {new Date(log.timestamp).toLocaleString()}
                                    </span>
                                </div>
                                <p className="text-sm opacity-60 mb-2">{log.details}</p>
                                <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-widest opacity-40">
                                    <span className="flex items-center gap-1"><ShieldAlert size={12} /> {log.orgId || 'Global'}</span>
                                    <span>•</span>
                                    <span>Agent: {log.userName}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
                {logs.length > limit && (
                    <div className="p-4 text-center border-t border-white/5">
                        <button
                            onClick={() => setLimit(prev => prev + 20)}
                            className="text-xs font-bold uppercase tracking-widest opacity-40 hover:opacity-100 hover:text-indigo-400 transition-all"
                        >
                            Load More Events
                        </button>
                    </div>
                )}
            </GlassCard>
        </div>
    );
};

export default ManagerAuditView;
