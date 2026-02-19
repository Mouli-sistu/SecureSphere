
import React, { useState, useEffect } from 'react';
import GlassCard from '../GlassCard';
import {
  Building2,
  Activity,
  ShieldAlert,
  CheckCircle,
  MoreVertical,
  Globe,
  ArrowUpRight
} from 'lucide-react';

const GovernanceDashboard: React.FC<{ createNotification?: (title: string, message: string, type: 'info' | 'success' | 'warning' | 'error') => void }> = ({ createNotification }) => {
  const [orgs, setOrgs] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [activeNodes, setActiveNodes] = useState(12);
  const [traffic, setTraffic] = useState(4.2);

  useEffect(() => {
    // Initial load
    const loadData = async () => {
      try {
        // 1. Load Orgs from API
        const orgsRes = await fetch('/api/orgs');
        if (orgsRes.ok) {
          const orgsData = await orgsRes.json();
          setOrgs(orgsData);
        }

        // 2. Load Logs from API
        const logsRes = await fetch('/api/logs');
        if (logsRes.ok) {
          const logsData = await logsRes.json();
          setLogs(logsData);
        }
      } catch (error) {
        console.error('Failed to load governance data', error);
      }
    };

    loadData();

    // Poll for changes (Simulating real-time socket and live infrastructure)
    const interval = setInterval(() => {
      loadData();

      // Simulate Live Infrastructure Fluctuations
      setActiveNodes(prev => {
        const change = Math.random() > 0.7 ? (Math.random() > 0.5 ? 1 : -1) : 0;
        return Math.max(8, Math.min(16, prev + change));
      });

      setTraffic(prev => {
        const change = (Math.random() - 0.5) * 0.4;
        return parseFloat(Math.max(2.5, Math.min(6.0, prev + change)).toFixed(1));
      });

    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Platform Governance Hub</h2>
          <p className="opacity-40 text-sm">Monitoring cross-organization security health and onboarding requests.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-4 py-2 rounded-xl glass border border-white/10 text-xs font-bold uppercase tracking-widest text-indigo-400">
            <Globe size={16} /> Global Live Status
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <GlassCard>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
              <Building2 size={24} />
            </div>
            <div>
              <p className="text-white/40 text-[10px] font-black uppercase tracking-widest">Registered Orgs</p>
              <p className="text-3xl font-bold">{orgs.length}</p>
            </div>
          </div>
        </GlassCard>
        <GlassCard>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-400">
              <ShieldAlert size={24} />
            </div>
            <div>
              <p className="text-white/40 text-[10px] font-black uppercase tracking-widest">Global Rejections</p>
              <p className="text-3xl font-bold">{logs.filter(l => l.action === 'SECURITY_REJECTION').length}</p>
            </div>
          </div>
        </GlassCard>
        <GlassCard>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
              <Activity size={24} />
            </div>
            <div>
              <p className="text-white/40 text-[10px] font-black uppercase tracking-widest">Active Nodes</p>
              <p className="text-3xl font-bold">{activeNodes}</p>
            </div>
          </div>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <GlassCard title="Organization Registrations" className="lg:col-span-2">
          <div className="overflow-hidden rounded-xl border border-white/5">
            <table className="w-full text-left">
              <thead className="bg-white/5 text-[10px] font-black uppercase tracking-widest text-white/40">
                <tr>
                  <th className="px-6 py-4">Organization</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Onboarded</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {orgs.map((org) => (
                  <tr key={org.id} className="group hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-indigo-600/20 text-indigo-400 flex items-center justify-center font-bold text-xs">
                          {org.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-bold">{org.name}</p>
                          <p className="text-[10px] opacity-40 uppercase tracking-tighter">{org.industry}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${org.status === 'active' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                        }`}>
                        {org.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs opacity-50">
                      {org.onboardedDate}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {org.status === 'pending' && (
                          <button className="p-2 rounded-lg bg-emerald-500 text-white hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/20">
                            <CheckCircle size={14} />
                          </button>
                        )}
                        <button className="p-2 rounded-lg bg-white/5 hover:bg-white/10 opacity-40 hover:opacity-100 transition-all">
                          <MoreVertical size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>

        <div className="space-y-6">
          <GlassCard title="Platform Security Feed">
            <div className="space-y-4">
              {logs.filter(l => l.severity === 'high' || l.action === 'SECURITY_REJECTION').slice(0, 5).map(log => (
                <div key={log.id} className="p-4 rounded-xl border border-rose-500/20 bg-rose-500/5 relative group">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2 mb-2">
                      <ShieldAlert size={14} className="text-rose-500" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-rose-500">Security Breach Blocked</span>
                    </div>
                    <span className="text-[10px] opacity-20">{log.timestamp ? new Date(log.timestamp).toLocaleTimeString() : 'Just now'}</span>
                  </div>
                  <p className="text-xs font-bold mb-1">{log.fileName || 'Infection Detected'}</p>
                  <p className="text-[10px] opacity-50 leading-relaxed mb-3">{log.details}</p>
                  <div className="flex items-center justify-between pt-2 border-t border-white/5">
                    <span className="text-[9px] opacity-40 uppercase tracking-tighter font-black">OrgID: {log.orgId}</span>
                    <button className="text-[9px] font-black uppercase text-indigo-400 flex items-center gap-1 hover:underline">
                      Investigate <ArrowUpRight size={10} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard title="Global Capacity">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest mb-1">
                  <span className="opacity-40">Cross-Org Traffic</span>
                  <span className="text-indigo-400">{traffic} GB/s</span>
                </div>
                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500 w-[65%]" />
                </div>
              </div>
              <div className="pt-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/50" />
                  <span className="text-[10px] font-bold opacity-60">Auth System Online</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/50" />
                  <span className="text-[10px] font-bold opacity-60">S3 Gateways Healthy</span>
                </div>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};

export default GovernanceDashboard;
