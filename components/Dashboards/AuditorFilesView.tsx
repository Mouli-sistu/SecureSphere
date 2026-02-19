import React, { useState, useEffect } from 'react';
import GlassCard from '../GlassCard';
import { FileMetadata, ActivityLog } from '../../types';
import { Search, FileText, ShieldCheck, History, Info, ExternalLink, RefreshCcw, Shield } from 'lucide-react';

interface AuditorFilesViewProps {
    user: any;
    createNotification?: (title: string, message: string, type: 'info' | 'success' | 'warning' | 'error') => void;
}

const AuditorFilesView: React.FC<AuditorFilesViewProps> = ({ user, createNotification }) => {
    const [files, setFiles] = useState<FileMetadata[]>([]);
    const [search, setSearch] = useState('');
    const [isExporting, setIsExporting] = useState(false);
    const [selectedFile, setSelectedFile] = useState<FileMetadata | null>(null);
    const [fileLogs, setFileLogs] = useState<ActivityLog[]>([]);

    // Authorization State
    const [showKeyPrompt, setShowKeyPrompt] = useState(false);
    const [accessKeyInput, setAccessKeyInput] = useState('');

    useEffect(() => {
        const loadFiles = async () => {
            try {
                const res = await fetch('/api/files');
                if (res.ok) {
                    const data = await res.json();
                    setFiles(data.filter((f: any) => f.organization === user?.organization));
                }
            } catch (error) {
                console.error('Failed to load files', error);
            }
        };
        loadFiles();
        const interval = setInterval(loadFiles, 5000);
        return () => clearInterval(interval);
    }, [user?.organization]);

    useEffect(() => {
        if (selectedFile) {
            const loadFileLogs = async () => {
                try {
                    const res = await fetch('/api/logs');
                    if (res.ok) {
                        const allLogs = await res.json();
                        const relativeLogs = allLogs.filter((l: ActivityLog) =>
                            l.details?.includes(selectedFile.name) ||
                            l.details?.includes(selectedFile.id) ||
                            l.fileId === selectedFile.id
                        );
                        setFileLogs(relativeLogs);
                    }
                } catch (error) {
                    console.error('Failed to load file logs', error);
                }
            };
            loadFileLogs();
        }
    }, [selectedFile]);

    const executeExport = () => {
        if (accessKeyInput !== user.accessKey) {
            createNotification?.('Security Alert', 'Invalid Access Key. Export aborted.', 'error');
            setAccessKeyInput('');
            return;
        }

        setShowKeyPrompt(false);
        setAccessKeyInput('');
        setIsExporting(true);

        setTimeout(() => {
            const csvRows = [
                ["ID", "Name", "Size (bytes)", "Type", "Uploader", "Timestamp", "Organization"],
                ...files.map(f => [f.id, f.name, f.size, f.type, f.uploaderName, f.timestamp, f.organization])
            ];
            const csvString = csvRows.map(row => row.join(",")).join("\n");
            const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", `AUDIT_MANIFEST_${user.organization}_${new Date().getTime()}.csv`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            createNotification?.('Archive Manifest Exported', `Exported data for ${files.length} immutable objects.`, 'success');
            setIsExporting(false);

            // Audit the export via API
            fetch('/api/logs', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: `AUDIT-${Date.now()}`,
                    userId: user.id,
                    userName: user.name,
                    action: 'DOWNLOAD',
                    timestamp: new Date().toISOString(),
                    details: `LEGAL REPORT EXPORTED: ${files.length} records. Organization: ${user.organization}.`,
                    severity: 'medium',
                    orgId: user.organization
                })
            });
        }, 1500);
    };

    const filtered = files.filter(f =>
        f.name.toLowerCase().includes(search.toLowerCase()) ||
        f.uploaderName.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-white tracking-tight">Immutable File Archive</h2>
                    <p className="opacity-60 text-sm">Centralized repository for encrypted document oversight.</p>
                </div>
                <button
                    onClick={() => setShowKeyPrompt(true)}
                    disabled={files.length === 0 || isExporting}
                    className={`flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 text-sm font-black hover:bg-indigo-600 hover:text-white transition-all disabled:opacity-50 tracking-widest uppercase ${isExporting ? 'animate-pulse' : ''}`}
                >
                    {isExporting ? (
                        <>
                            <RefreshCcw size={16} className="animate-spin" />
                            GENERATING...
                        </>
                    ) : 'Export Legal Report'}
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    <GlassCard className="p-0 overflow-hidden min-h-[500px]">
                        <div className="p-4 border-b border-white/5">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 opacity-20" size={16} />
                                <input
                                    type="text"
                                    placeholder="Filter archive..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 outline-none focus:border-indigo-500/50 transition-all text-sm"
                                />
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-white/5 opacity-50 text-[10px] uppercase tracking-widest text-white">
                                    <tr>
                                        <th className="p-4">Document</th>
                                        <th className="p-4">Owner</th>
                                        <th className="p-4">S3 Location</th>
                                        <th className="p-4 text-right">Reference</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {filtered.length === 0 ? (
                                        <tr><td colSpan={4} className="p-20 text-center opacity-20">Archive empty.</td></tr>
                                    ) : filtered.map(file => (
                                        <tr
                                            key={file.id}
                                            onClick={() => setSelectedFile(file)}
                                            className={`group cursor-pointer hover:bg-white/5 transition-colors ${selectedFile?.id === file.id ? 'bg-indigo-500/10' : ''}`}
                                        >
                                            <td className="p-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 group-hover:scale-110 transition-transform">
                                                        <FileText size={18} />
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-white/90">{file.name}</p>
                                                        <p className="text-[10px] opacity-40">{(file.size / 1024).toFixed(1)} KB • {file.type.toUpperCase()}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-4 text-xs opacity-60">{file.uploaderName}</td>
                                            <td className="p-4">
                                                <span className="text-[10px] font-mono opacity-30 truncate block max-w-[150px]">s3://securesphere-vault/{file.organization.toLowerCase()}/{file.name}</span>
                                            </td>
                                            <td className="p-4 text-right">
                                                <button className="p-2 opacity-30 group-hover:opacity-100 transition-opacity">
                                                    <ExternalLink size={14} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </GlassCard>
                </div>

                <div className="space-y-6">
                    {selectedFile ? (
                        <div className="animate-in slide-in-from-right-4 duration-300">
                            <GlassCard title="Object Metadata">
                                <div className="space-y-4">
                                    <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-center mb-6">
                                        <ShieldCheck className="mx-auto mb-2 text-emerald-400" size={32} />
                                        <p className="text-[10px] font-black uppercase text-emerald-400 tracking-widest">Integrity Sealed</p>
                                    </div>

                                    <div className="space-y-3">
                                        <p className="text-[10px] opacity-40 uppercase font-black tracking-widest">Audit History</p>
                                        <div className="space-y-3 h-[350px] overflow-y-auto pr-2 scrollbar-thin scrollbar-white/10">
                                            {fileLogs.length === 0 ? (
                                                <p className="text-xs opacity-30 italic py-10 text-center">No recorded activity for this object.</p>
                                            ) : fileLogs.map(log => (
                                                <div key={log.id} className="relative pl-6 py-1">
                                                    <div className="absolute left-0 top-3 w-2 h-2 rounded-full bg-indigo-500/50"></div>
                                                    <div className="absolute left-[3px] top-5 h-full w-[1px] bg-white/5"></div>
                                                    <p className="text-[10px] font-bold text-white/80">{log.action}</p>
                                                    <div className="flex justify-between text-[9px] opacity-40">
                                                        <span>{log.userName}</span>
                                                        <span>{new Date(log.timestamp).toLocaleDateString()}</span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </GlassCard>
                        </div>
                    ) : (
                        <GlassCard className="h-full flex flex-col items-center justify-center opacity-20 p-10 text-center">
                            <Info size={48} className="mb-4" />
                            <p className="text-sm font-bold">Select a document to inspect object-level audit logs and metadata.</p>
                        </GlassCard>
                    )}
                </div>
            </div>

            {showKeyPrompt && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 animate-in fade-in duration-300">
                    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowKeyPrompt(false)} />
                    <GlassCard className="max-w-sm w-full relative z-10 p-10 border-indigo-500/30 shadow-2xl overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-indigo-500/50" />
                        <div className="text-center mb-8">
                            <div className="w-16 h-16 rounded-2xl bg-indigo-500/20 flex items-center justify-center text-indigo-400 mx-auto mb-6">
                                <Shield size={32} />
                            </div>
                            <h3 className="text-2xl font-black mb-1">Authorization Required</h3>
                            <p className="text-[10px] opacity-50 uppercase tracking-widest font-black leading-tight">
                                Auditor identity must be verified <br />
                                for legal manifest extraction.
                            </p>
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-[9px] font-black opacity-30 uppercase tracking-widest ml-1">Auditor Access Key</label>
                                <input
                                    type="password"
                                    value={accessKeyInput}
                                    onChange={(e) => setAccessKeyInput(e.target.value)}
                                    placeholder="•••••••••••••••"
                                    className="w-full bg-white/5 border border-white/10 rounded-xl py-4 px-4 outline-none focus:border-indigo-500/50 transition-all font-mono tracking-[0.5em] text-center text-white"
                                />
                            </div>
                            <button
                                onClick={executeExport}
                                className="w-full py-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black transition-all shadow-xl shadow-indigo-500/20 active:scale-95 text-xs tracking-widest uppercase"
                            >
                                VERIFY & EXPORT
                            </button>
                            <button
                                onClick={() => setShowKeyPrompt(false)}
                                className="w-full py-4 rounded-xl bg-white/5 text-white/30 font-black hover:text-white transition-all text-[10px] tracking-widest uppercase"
                            >
                                ABORT EXPORT
                            </button>
                        </div>
                    </GlassCard>
                </div>
            )}
        </div>
    );
};

export default AuditorFilesView;
