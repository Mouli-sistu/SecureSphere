import React, { useState, useEffect } from 'react';
import GlassCard from '../GlassCard';
import { FileMetadata } from '../../types';
import { FileText, Download, Trash2, Shield, Search, Filter, ArrowRight } from 'lucide-react';

interface ManagerFilesViewProps {
    user: any;
    createNotification?: (title: string, message: string, type: 'success' | 'warning' | 'error' | 'info') => void;
}

const ManagerFilesView: React.FC<ManagerFilesViewProps> = ({ user, createNotification }) => {
    const [files, setFiles] = useState<FileMetadata[]>([]);
    const [search, setSearch] = useState('');
    const [filterType, setFilterType] = useState('all');

    // Authorization State
    const [pendingAction, setPendingAction] = useState<{ type: 'DOWNLOAD' | 'DELETE', id: string, name: string } | null>(null);
    const [accessKeyInput, setAccessKeyInput] = useState('');
    const [showKeyPrompt, setShowKeyPrompt] = useState(false);

    useEffect(() => {
        const loadFiles = async () => {
            try {
                const res = await fetch('/api/files');
                if (res.ok) {
                    const data = await res.json();
                    // Filter by org if needed, though API should probably do this or returns all for now
                    // User's org check:
                    const orgFiles = data.filter((f: FileMetadata) => f.organization === user?.organization);
                    setFiles(orgFiles);
                }
            } catch (error) {
                console.error("Failed to load files", error);
            }
        };
        loadFiles();
        const interval = setInterval(loadFiles, 5000);
        return () => clearInterval(interval);
    }, [user?.organization]);

    const validateAndExecute = async () => {
        if (accessKeyInput === user.accessKey) {
            if (pendingAction?.type === 'DELETE') {
                try {
                    const res = await fetch(`/api/files?id=${pendingAction.id}`, { method: 'DELETE' });
                    if (res.ok) {
                        const updated = files.filter(f => f.id !== pendingAction.id);
                        setFiles(updated);
                        if (createNotification) createNotification('Access Granted', `${pendingAction.name} has been deleted.`, 'success');

                        // Log the deletion
                        await fetch('/api/logs', {
                            method: 'POST',
                            body: JSON.stringify({
                                id: `LOG-${Date.now()}`,
                                userId: user.id,
                                userName: user.name,
                                action: 'DELETE',
                                fileId: pendingAction.id,
                                fileName: pendingAction.name,
                                timestamp: new Date().toISOString(),
                                details: `File deleted by Manager`,
                                severity: 'medium',
                                orgId: user.organization
                            })
                        });

                    } else {
                        if (createNotification) createNotification('Error', 'Failed to delete file.', 'error');
                    }
                } catch (e) {
                    if (createNotification) createNotification('Error', 'Failed to delete file.', 'error');
                }
            } else if (pendingAction?.type === 'DOWNLOAD') {
                if (createNotification) createNotification('Access Granted', `Decrypting ${pendingAction.name}...`, 'success');
                // Log download attempt
                await fetch('/api/logs', {
                    method: 'POST',
                    body: JSON.stringify({
                        id: `LOG-${Date.now()}`,
                        userId: user.id,
                        userName: user.name,
                        action: 'DOWNLOAD',
                        fileId: pendingAction.id,
                        fileName: pendingAction.name,
                        timestamp: new Date().toISOString(),
                        details: `File downloaded by Manager`,
                        severity: 'low',
                        orgId: user.organization
                    })
                });
            }
            setShowKeyPrompt(false);
            setPendingAction(null);
            setAccessKeyInput('');
        } else {
            if (createNotification) createNotification('Security Alert', 'Invalid Access Key. Action blocked and logged.', 'error');
            setAccessKeyInput('');
            // Log failed attempt
            await fetch('/api/logs', {
                method: 'POST',
                body: JSON.stringify({
                    id: `LOG-${Date.now()}`,
                    userId: user.id,
                    userName: user.name,
                    action: 'SECURITY_REJECTION',
                    fileId: pendingAction?.id,
                    fileName: pendingAction?.name,
                    timestamp: new Date().toISOString(),
                    details: `Invalid Access Key provided for ${pendingAction?.type}`,
                    severity: 'high',
                    orgId: user.organization
                })
            });
        }
    };

    const handleDeleteRequest = (id: string, name: string) => {
        setPendingAction({ type: 'DELETE', id, name });
        setShowKeyPrompt(true);
    };

    const handleDownloadRequest = (id: string, name: string) => {
        setPendingAction({ type: 'DOWNLOAD', id, name });
        setShowKeyPrompt(true);
    };

    const filtered = files.filter(f =>
        (filterType === 'all' || f.type === filterType) &&
        (f.name.toLowerCase().includes(search.toLowerCase()) || f.uploaderName.toLowerCase().includes(search.toLowerCase()))
    );

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold">Encrypted File Vault</h2>
                    <p className="opacity-60">Manage organization documents and permissions.</p>
                </div>
                <div className="flex gap-4 w-full md:w-auto">
                    <div className="relative flex-1 md:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 opacity-40" size={16} />
                        <input
                            type="text"
                            placeholder="Search files..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 outline-none focus:border-indigo-500/50 transition-all text-sm"
                        />
                    </div>
                </div>
            </div>

            <GlassCard className="p-0 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-white/5 border-b border-white/5">
                            <tr>
                                <th className="p-4 text-xs font-bold uppercase tracking-wider opacity-60">File Name</th>
                                <th className="p-4 text-xs font-bold uppercase tracking-wider opacity-60">Size</th>
                                <th className="p-4 text-xs font-bold uppercase tracking-wider opacity-60">Type</th>
                                <th className="p-4 text-xs font-bold uppercase tracking-wider opacity-60">Owner</th>
                                <th className="p-4 text-xs font-bold uppercase tracking-wider opacity-60">Security</th>
                                <th className="p-4 text-xs font-bold uppercase tracking-wider opacity-60 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {filtered.length === 0 ? (
                                <tr><td colSpan={6} className="p-8 text-center opacity-40">No files found matching criteria.</td></tr>
                            ) : filtered.map((file) => (
                                <tr key={file.id} className="group hover:bg-white/5 transition-colors">
                                    <td className="p-4 text-sm font-medium">{file.name}</td>
                                    <td className="p-4 opacity-70 text-sm">{(file.size / 1024 / 1024).toFixed(2)} MB</td>
                                    <td className="p-4"><span className="uppercase text-[10px] font-black bg-white/10 px-2 py-1 rounded tracking-widest">{file.type}</span></td>
                                    <td className="p-4 text-sm opacity-70">{file.uploaderName}</td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-1 text-emerald-400 text-[10px] font-black uppercase tracking-widest bg-emerald-500/10 px-2.5 py-1 rounded w-fit">
                                            <Shield size={12} /> Protected
                                        </div>
                                    </td>
                                    <td className="p-4 text-right">
                                        <div className="flex items-center justify-end gap-2 text-white/40">
                                            <button onClick={() => handleDownloadRequest(file.id, file.name)} className="p-2 hover:bg-white/10 hover:text-white transition-all rounded-lg"><Download size={16} /></button>
                                            <button onClick={() => handleDeleteRequest(file.id, file.name)} className="p-2 hover:bg-rose-500/10 hover:text-rose-400 transition-all rounded-lg"><Trash2 size={16} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </GlassCard>

            {showKeyPrompt && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 animate-in fade-in duration-300">
                    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowKeyPrompt(false)} />
                    <GlassCard className="max-w-sm w-full relative z-10 p-10 border-indigo-500/30 shadow-2xl overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-indigo-500/50" />
                        <div className="text-center mb-8">
                            <div className="w-16 h-16 rounded-2xl bg-indigo-500/20 flex items-center justify-center text-indigo-400 mx-auto mb-6">
                                <Shield size={32} />
                            </div>
                            <h3 className="text-2xl font-black mb-1">MFA Verification</h3>
                            <p className="text-[10px] opacity-50 uppercase tracking-widest font-black leading-tight">
                                Authority requested for <span className="text-white">{pendingAction?.type}</span> on <br />
                                <span className="text-indigo-400">{pendingAction?.name}</span>
                            </p>
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-[9px] font-black opacity-30 uppercase tracking-widest ml-1">Vault Access Key</label>
                                <input
                                    type="password"
                                    value={accessKeyInput}
                                    onChange={(e) => setAccessKeyInput(e.target.value)}
                                    placeholder="•••••••••••••••"
                                    className="w-full bg-white/5 border border-white/10 rounded-xl py-4 px-4 outline-none focus:border-indigo-500/50 transition-all font-mono tracking-[0.5em] text-center text-white"
                                />
                            </div>
                            <button
                                onClick={validateAndExecute}
                                className="w-full py-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black transition-all shadow-xl shadow-indigo-500/20 active:scale-95 text-xs tracking-widest uppercase"
                            >
                                AUTHORIZE IDENTITY
                            </button>
                            <button
                                onClick={() => setShowKeyPrompt(false)}
                                className="w-full py-4 rounded-xl bg-white/5 text-white/30 font-black hover:text-white transition-all text-[10px] tracking-widest uppercase"
                            >
                                ABORT ACTION
                            </button>
                        </div>
                    </GlassCard>
                </div>
            )}
        </div>
    );
};

export default ManagerFilesView;
