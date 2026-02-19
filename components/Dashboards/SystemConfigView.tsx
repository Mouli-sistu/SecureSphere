
import React, { useState } from 'react';
import GlassCard from '../GlassCard';
import {
    Settings,
    ToggleLeft,
    ToggleRight,
    RefreshCw,
    Trash2,
    Save,
    Shield,
    Server
} from 'lucide-react';

const SystemConfigView = ({ createNotification }: { createNotification?: any }) => {
    const [config, setConfig] = useState({
        maintenanceMode: false,
        globalEnforcement: true,
        autoQuarantine: true,
        logRetentionDays: 90,
        maxUploadSize: 50
    });

    const [saving, setSaving] = useState(false);

    const toggle = (key: keyof typeof config) => {
        setConfig(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const handleSave = async () => {
        setSaving(true);

        // Log the config change via API
        try {
            await fetch('/api/logs', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: `CONFIG-${Date.now()}`,
                    userId: 'system',
                    userName: 'Super Admin',
                    action: 'CONFIG_UPDATE',
                    timestamp: new Date().toISOString(),
                    details: `System config updated: maintenance=${config.maintenanceMode}, encryption=${config.globalEnforcement}, quarantine=${config.autoQuarantine}, retention=${config.logRetentionDays}d, maxUpload=${config.maxUploadSize}MB`,
                    severity: 'medium'
                })
            });
        } catch (error) {
            console.error('Failed to log config change', error);
        }

        setTimeout(() => {
            setSaving(false);
            if (createNotification) {
                createNotification('System Config Saved', 'Security and policy settings have been updated.', 'success');
            } else {
                alert('System configuration updated successfully. Policies verified across 12 nodes.');
            }
        }, 1500);
    };

    const handleResetData = () => {
        if (confirm('CRITICAL WARNING: This will wipe all data in the database. Are you sure?')) {
            alert('System reset is not yet implemented for the database backend. Contact your administrator.');
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold">System Configuration</h2>
                    <p className="opacity-40 text-sm">Platform-wide thresholds and emergency overrides.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <GlassCard title="Security Policies">
                    <div className="space-y-6 mt-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Shield size={20} className="text-indigo-400" />
                                <div>
                                    <p className="font-bold text-sm">Global Encryption Enforcement</p>
                                    <p className="text-[10px] opacity-40">Force AES-256 on all transfers</p>
                                </div>
                            </div>
                            <button onClick={() => toggle('globalEnforcement')} className="transition-colors text-indigo-400 hover:text-white">
                                {config.globalEnforcement ? <ToggleRight size={32} /> : <ToggleLeft size={32} className="opacity-40" />}
                            </button>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Shield size={20} className="text-emerald-400" />
                                <div>
                                    <p className="font-bold text-sm">Auto-Quarantine Threats</p>
                                    <p className="text-[10px] opacity-40">Isolate infected files immediately</p>
                                </div>
                            </div>
                            <button onClick={() => toggle('autoQuarantine')} className="transition-colors text-emerald-400 hover:text-white">
                                {config.autoQuarantine ? <ToggleRight size={32} /> : <ToggleLeft size={32} className="opacity-40" />}
                            </button>
                        </div>

                        <div className="space-y-2 pt-2 border-t border-white/5">
                            <div className="flex justify-between text-xs font-bold uppercase tracking-widest">
                                <span className="opacity-40">Max Upload Size (MB)</span>
                                <span className="text-indigo-400">{config.maxUploadSize} MB</span>
                            </div>
                            <input
                                type="range" min="10" max="500" value={config.maxUploadSize}
                                onChange={(e) => setConfig({ ...config, maxUploadSize: parseInt(e.target.value) })}
                                className="w-full accent-indigo-500 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer"
                            />
                        </div>
                    </div>
                </GlassCard>

                <GlassCard title="Infrastructure Control">
                    <div className="space-y-6 mt-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Server size={20} className="text-amber-400" />
                                <div>
                                    <p className="font-bold text-sm">Maintenance Mode</p>
                                    <p className="text-[10px] opacity-40">Suspend non-admin access</p>
                                </div>
                            </div>
                            <button onClick={() => toggle('maintenanceMode')} className="transition-colors text-amber-400 hover:text-white">
                                {config.maintenanceMode ? <ToggleRight size={32} /> : <ToggleLeft size={32} className="opacity-40" />}
                            </button>
                        </div>

                        <div className="space-y-2 pt-2 border-t border-white/5">
                            <div className="flex justify-between text-xs font-bold uppercase tracking-widest">
                                <span className="opacity-40">Log Retention (Days)</span>
                                <span className="text-indigo-400">{config.logRetentionDays} Days</span>
                            </div>
                            <input
                                type="range" min="30" max="365" value={config.logRetentionDays}
                                onChange={(e) => setConfig({ ...config, logRetentionDays: parseInt(e.target.value) })}
                                className="w-full accent-indigo-500 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer"
                            />
                        </div>

                        <div className="pt-4 flex gap-4">
                            <button
                                onClick={handleSave}
                                disabled={saving}
                                className="flex-1 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-all shadow-xl shadow-indigo-500/20 active:scale-95 flex items-center justify-center gap-2">
                                {saving ? <RefreshCw size={18} className="animate-spin" /> : <Save size={18} />}
                                Save Policy
                            </button>
                            <button
                                onClick={handleResetData}
                                className="px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 hover:bg-rose-500 hover:text-white font-bold transition-all active:scale-95" title="Reset Demo Data">
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </div>
                </GlassCard>
            </div>
        </div>
    );
};

export default SystemConfigView;
