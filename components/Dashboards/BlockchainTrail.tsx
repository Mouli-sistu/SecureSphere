import React from 'react';
import { ActivityLog } from '../../types';
import { Database, Link as LinkIcon, ShieldCheck, Box } from 'lucide-react';

interface BlockchainTrailProps {
    logs: ActivityLog[];
}

const BlockchainTrail: React.FC<BlockchainTrailProps> = ({ logs }) => {
    // Generate a simple deterministic hash for visual effect
    const generateHash = (id: string, timestamp: string) => {
        const str = id + timestamp;
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            hash = ((hash << 5) - hash) + str.charCodeAt(i);
            hash |= 0;
        }
        return Math.abs(hash).toString(16).padStart(8, '0');
    };

    return (
        <div className="flex flex-col gap-6 p-4">
            {logs.length === 0 ? (
                <div className="py-20 text-center opacity-40">
                    <Database size={48} className="mx-auto mb-4 opacity-20" />
                    <p>Genesis Block awaiting initialization...</p>
                </div>
            ) : (
                logs.slice(0, 10).map((log, index) => {
                    const currentHash = generateHash(log.id, log.timestamp);
                    const prevHash = index < logs.length - 1
                        ? generateHash(logs[index + 1].id, logs[index + 1].timestamp)
                        : "00000000";

                    return (
                        <div key={log.id} className="relative transition-all duration-500 animate-in slide-in-from-left-4">
                            {/* Link Line */}
                            {index < Math.min(logs.length, 10) - 1 && (
                                <div className="absolute left-[23px] top-[60px] bottom-[-24px] w-[2px] bg-gradient-to-b from-indigo-500/50 to-indigo-500/10"></div>
                            )}

                            <div className="flex gap-6 items-start">
                                <div className="z-10 mt-2">
                                    <div className={`p-3 rounded-xl bg-slate-900 border ${log.severity === 'high' ? 'border-rose-500/50 text-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.3)]' : 'border-indigo-500/50 text-indigo-400'}`}>
                                        <Box size={24} />
                                    </div>
                                </div>

                                <div className="flex-1 glass p-4 rounded-2xl border border-white/10 hover:border-indigo-500/30 transition-all group">
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <span className="text-[10px] font-mono opacity-40 uppercase tracking-widest block mb-1">Block #{logs.length - index}</span>
                                            <h4 className="font-bold text-white/90 group-hover:text-indigo-400 transition-colors uppercase tracking-tight text-sm">
                                                {log.action.replace('_', ' ')}
                                            </h4>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full flex items-center gap-1">
                                                <ShieldCheck size={10} /> Validated
                                            </span>
                                        </div>
                                    </div>

                                    <p className="text-xs text-white/50 mb-4 line-clamp-1">{log.details}</p>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="p-2 rounded-lg bg-black/20 border border-white/5">
                                            <span className="text-[8px] opacity-30 uppercase block mb-1">Previous Hash</span>
                                            <span className="text-[10px] font-mono text-indigo-300 truncate block">{prevHash}</span>
                                        </div>
                                        <div className="p-2 rounded-lg bg-black/20 border border-white/5">
                                            <span className="text-[8px] opacity-30 uppercase block mb-1">Block Hash</span>
                                            <span className="text-[10px] font-mono text-indigo-400 truncate block">{currentHash}</span>
                                        </div>
                                    </div>

                                    <div className="mt-3 flex justify-between items-center text-[10px] opacity-30">
                                        <span>Agent: {log.userName}</span>
                                        <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })
            )}
        </div>
    );
};

export default BlockchainTrail;
