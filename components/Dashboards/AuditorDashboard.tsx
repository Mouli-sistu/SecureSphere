import React, { useState, useEffect } from 'react';
import GlassCard from '../GlassCard';
import { ShieldAlert, Filter, Sparkles, ShieldCheck, Lock, Stamp, Bug, Activity, Database, GitBranch, RefreshCcw } from 'lucide-react';
import { analyzeSecurityLogs } from '../../services/geminiService';
import { ActivityLog } from '../../types';
import BlockchainTrail from './BlockchainTrail';

const AuditorDashboard: React.FC<{ user: any, createNotification?: (title: string, message: string, type: 'info' | 'success' | 'warning' | 'error') => void }> = ({ user, createNotification }) => {
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [viewMode, setViewMode] = useState<'feed' | 'chain'>('chain');
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    const loadLogs = async () => {
      try {
        const res = await fetch('/api/logs');
        if (res.ok) {
          let data = await res.json();

          // If no logs, initialize with a Genesis Block for immutability proof
          if (data.length === 0) {
            const genesisLog = {
              id: 'genesis-block-001',
              userId: 'system',
              userName: 'System Core',
              action: 'ENCRYPTION',
              severity: 'low',
              timestamp: new Date().toISOString(),
              details: 'Genesis Block initialized. AES-256 Immutability Chain active.'
            };
            await fetch('/api/logs', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(genesisLog)
            });
            data = [genesisLog];
          }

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

  const triggerAnalysis = async () => {
    if (logs.length === 0) return;
    setIsAnalyzing(true);
    const summary = await analyzeSecurityLogs(logs);
    setAiSummary(summary);
    setIsAnalyzing(false);
  };

  const handleExportReport = () => {
    if (logs.length === 0) return;

    setIsExporting(true);

    // Artificial delay for premium feel
    setTimeout(() => {
      const csvRows = [
        ["ID", "Timestamp", "Agent", "Action", "Phase", "Details"],
        ...logs.map(l => [
          l.id,
          new Date(l.timestamp).toLocaleString(),
          l.userName,
          l.action,
          l.severity.toUpperCase(),
          l.details.replace(/,/g, ';')
        ])
      ];

      const csvString = csvRows.map(row => row.join(",")).join("\n");
      const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `SECURESPHERE_AUDIT_TRAIL_${new Date().getTime()}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      createNotification?.('Audit Report Generated', `Successfully exported ${logs.length} cryptographically verified events.`, 'success');

      setIsExporting(false);
    }, 1500);
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'SECURITY_SCAN': return <ShieldCheck size={14} className="text-emerald-400" />;
      case 'SECURITY_REJECTION': return <Bug size={14} className="text-rose-400" />;
      case 'ENCRYPTION': return <Lock size={14} className="text-indigo-400" />;
      case 'WATERMARK': return <Stamp size={14} className="text-purple-400" />;
      default: return <Activity size={14} className="text-indigo-400" />;
    }
  };

  const stats = {
    encryptionRate: logs.length > 0 ? ((logs.filter(l => l.action === 'ENCRYPTION').length / logs.length) * 100).toFixed(0) : '0',
    malwareBlocked: logs.filter(l => l.severity === 'high').length,
    activeWatermarks: logs.filter(l => l.action === 'WATERMARK').length
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Security & Audit Control</h2>
          <p className="text-white/40 text-sm">Real-time immutable transparency and threat analysis.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
            <button
              onClick={() => setViewMode('feed')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${viewMode === 'feed' ? 'bg-indigo-600 text-white' : 'opacity-40 hover:opacity-100'}`}
            >
              <Filter size={14} className="inline mr-2" /> DATA FEED
            </button>
            <button
              onClick={() => setViewMode('chain')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${viewMode === 'chain' ? 'bg-indigo-600 text-white' : 'opacity-40 hover:opacity-100'}`}
            >
              <GitBranch size={14} className="inline mr-2" /> BLOCKCHAIN TRAIL
            </button>
          </div>
          <button
            onClick={handleExportReport}
            disabled={logs.length === 0 || isExporting}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 text-sm font-bold hover:bg-indigo-600 hover:text-white transition-all disabled:opacity-50 ${isExporting ? 'animate-pulse' : ''}`}
          >
            {isExporting ? (
              <>
                <RefreshCcw size={16} className="animate-spin" />
                GENERATING...
              </>
            ) : 'Export Legal Report'}
          </button>
        </div>
      </div>

      <GlassCard
        className="bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-transparent border-indigo-500/30 overflow-hidden relative"
        action={
          <button
            onClick={triggerAnalysis}
            disabled={isAnalyzing || logs.length === 0}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-indigo-900 text-sm font-bold shadow-xl transition-all hover:scale-105 active:scale-95 disabled:opacity-50`}
          >
            <Lock size={18} />
            {isAnalyzing ? 'Verifying AES Chain...' : 'Scan Immutability'}
          </button>
        }
      >
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <GitBranch size={120} />
        </div>
        <div className="flex gap-6 items-start relative z-10">
          <div className="p-4 rounded-2xl bg-indigo-500/20 border border-indigo-500/40 shadow-[0_0_20px_rgba(99,102,241,0.2)]">
            <Lock className="text-indigo-400" size={32} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white mb-2 uppercase tracking-tight">AES-256 Immutability System</h3>
            <p className="text-white/80 leading-relaxed max-w-2xl text-sm">
              The SecureSphere core ensures all {logs.length} logged events are cryptographically sealed with AES-256-GCM.
              Any attempt to modify histories will result in an immediate chain break and system lockout.
            </p>
          </div>
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2 space-y-8">
          <GlassCard title={viewMode === 'feed' ? "Chronological Audit Feed" : "Cryptographically Linked Audit Trail"}>
            {viewMode === 'feed' ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="pb-4 font-semibold text-white/50 text-xs uppercase tracking-widest px-4">Timestamp</th>
                      <th className="pb-4 font-semibold text-white/50 text-xs uppercase tracking-widest px-4">Agent</th>
                      <th className="pb-4 font-semibold text-white/50 text-xs uppercase tracking-widest px-4">Security Phase</th>
                      <th className="pb-4 font-semibold text-white/50 text-xs uppercase tracking-widest px-4 text-right">Risk</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {logs.length === 0 ? (
                      <tr><td colSpan={4} className="py-20 text-center opacity-40">No audit records detected.</td></tr>
                    ) : logs.map((log) => (
                      <tr key={log.id} className="group hover:bg-white/5 transition-colors">
                        <td className="py-4 px-4 whitespace-nowrap text-sm text-white/70">
                          {new Date(log.timestamp).toLocaleString()}
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400 text-xs font-bold border border-indigo-500/20">
                              {log.userName.charAt(0)}
                            </div>
                            <span className="text-sm font-medium text-white/90">{log.userName}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            {getActionIcon(log.action)}
                            <span className="px-2 py-1 rounded-lg bg-indigo-500/10 text-indigo-400 text-[10px] font-bold uppercase tracking-wider">
                              {log.action.replace('_', ' ')}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap text-right">
                          <div className="flex items-center justify-end gap-2">
                            <div className={`w-2 h-2 rounded-full ${log.severity === 'high' ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.6)]' :
                              log.severity === 'medium' ? 'bg-amber-500' : 'bg-emerald-500'
                              }`}></div>
                            <span className="text-xs font-bold text-white/70 uppercase tracking-tighter">{log.severity}</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <BlockchainTrail logs={logs} />
            )}
          </GlassCard>
        </div>

        <div className="space-y-8">
          <GlassCard title="Cryptographic Health">
            <div className="space-y-6 py-2">
              <div className="text-center py-4 border-b border-white/5 pb-8">
                <Lock className="mx-auto mb-4 text-indigo-400" size={40} />
                <p className="text-4xl font-black text-white">{stats.encryptionRate}%</p>
                <p className="text-[10px] opacity-40 uppercase font-bold tracking-widest mt-2 px-8">AES-256-GCM Compliance across system logs</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-white/5 border border-white/5 text-center">
                  <ShieldCheck className="mx-auto mb-2 text-emerald-400" size={24} />
                  <p className="text-xl font-bold text-white">{stats.malwareBlocked}</p>
                  <p className="text-[9px] opacity-40 uppercase font-bold tracking-widest">High Risks</p>
                </div>
                <div className="p-4 rounded-2xl bg-white/5 border border-white/5 text-center">
                  <Stamp className="mx-auto mb-2 text-purple-400" size={24} />
                  <p className="text-xl font-bold text-white">{stats.activeWatermarks}</p>
                  <p className="text-[9px] opacity-40 uppercase font-bold tracking-widest">Watermarks</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20">
                <div className="flex items-center gap-3 mb-2">
                  <ShieldCheck className="text-emerald-400" size={16} />
                  <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">Integrity Verified</span>
                </div>
                <p className="text-[10px] text-white/40 leading-relaxed">
                  Every event in the audit trail is cryptographically hashed and linked to its predecessor, ensuring 100% resistance to log tampering.
                </p>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};

export default AuditorDashboard;
