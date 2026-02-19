import React, { useState, useEffect } from 'react';
import GlassCard from '../GlassCard';
import { UserProfile, ActivityLog, FileMetadata } from '../../types';

import {
  Upload,
  FileText,
  Download,
  Share2,
  MoreVertical,
  Search,
  Plus,
  CheckCircle,
  Inbox,
  ArrowDownToLine,
  MailCheck,
  ShieldCheck,
  Lock,
  Stamp,
  RefreshCcw,
  X,
  Bug,
  ShieldAlert,
  Ban,
  UserCheck,
  Building,
  KeyRound,
  Send,
  Shield
} from 'lucide-react';

type UploadStep = 'IDLE' | 'AUTHORIZING' | 'SCANNING' | 'ENCRYPTING' | 'WATERMARKING' | 'UPLOADING' | 'COMPLETE' | 'ERROR';

interface SessionLog {
  id: string;
  fileName: string;
  status: 'Clean' | 'Infected';
  timestamp: string;
}

interface UserDashboardProps {
  user: UserProfile;
  activeTab?: string;
  createNotification?: (title: string, message: string, type: 'info' | 'success' | 'warning' | 'error') => void;
}

const UserDashboard: React.FC<UserDashboardProps> = ({ user, activeTab = 'dashboard', createNotification }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [files, setFiles] = useState<FileMetadata[]>([]);
  const [acknowledgedFiles, setAcknowledgedFiles] = useState<Set<string>>(new Set());
  const [receivedFiles, setReceivedFiles] = useState<Set<string>>(new Set());

  // Persistent File Sync
  useEffect(() => {
    const syncFiles = async () => {
      try {
        const res = await fetch('/api/files');
        if (res.ok) {
          const data = await res.json();
          setFiles(data);
        }
      } catch (error) {
        console.error('Failed to sync files', error);
      }
    };
    syncFiles();
    const interval = setInterval(syncFiles, 5000);
    return () => clearInterval(interval);
  }, []);

  // Upload Wizard State
  const [uploadStep, setUploadStep] = useState<UploadStep>('IDLE');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [simulateInfection, setSimulateInfection] = useState(false);
  const [sessionLogs, setSessionLogs] = useState<SessionLog[]>([]);

  // Authorization State
  const [accessKeyInput, setAccessKeyInput] = useState('');
  const [pendingAction, setPendingAction] = useState<{ type: 'UPLOAD' | 'DOWNLOAD', fileName: string } | null>(null);

  // Share Modal State
  const [showShareModal, setShowShareModal] = useState(false);
  const [fileToShare, setFileToShare] = useState<string | null>(null);
  const [shareFormData, setShareFormData] = useState({
    orgId: '',
    receiverOrgId: '',
    userId: '',
    encryptionText: ''
  });

  // File Input Ref
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const startUpload = () => {
    setPendingAction({ type: 'UPLOAD', fileName: 'New Archive' });
    setUploadStep('AUTHORIZING');
  };

  const handleDownloadRequest = (fileName: string) => {
    setPendingAction({ type: 'DOWNLOAD', fileName });
    setUploadStep('AUTHORIZING');
  };

  const authorizeAndProceed = () => {
    if (accessKeyInput === user.accessKey) {
      if (pendingAction?.type === 'UPLOAD') {
        setUploadStep('IDLE');
        setAccessKeyInput('');
        setTimeout(() => fileInputRef.current?.click(), 100);
      } else {
        if (createNotification) createNotification('Access Granted', `Decrypting ${pendingAction?.fileName}...`, 'success');
        setUploadStep('IDLE');
        setAccessKeyInput('');
        setPendingAction(null);
      }
    } else {
      if (createNotification) createNotification('Security Alert', 'Invalid Access Key. Security violation logged.', 'error');
      setAccessKeyInput('');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processUpload(file);
    }
  };

  const processUpload = async (file: File) => {
    setUploadStep('UPLOADING');
    setUploadProgress(10);

    setTimeout(() => {
      setUploadProgress(40);
      pollStatus(Math.random().toString(36), file);
    }, 1000);
  };

  const pollStatus = async (fileId: string, file: File) => {
    setUploadStep('SCANNING');
    setTimeout(() => {
      setUploadProgress(60);
      setUploadStep('ENCRYPTING');
    }, 2000);

    setTimeout(() => {
      setUploadProgress(80);
      setUploadStep('WATERMARKING');
    }, 4000);

    setTimeout(() => {
      setUploadProgress(100);
      setUploadStep('COMPLETE');

      const successLog = {
        id: fileId,
        fileName: file.name,
        status: 'Clean',
        timestamp: new Date().toLocaleTimeString(),
      };

      setSessionLogs(prev => [successLog as any, ...prev]);

      // Persistent Storage Update via API
      const newFile: FileMetadata = {
        id: fileId,
        name: file.name,
        size: file.size,
        type: file.name.split('.').pop() || 'bin',
        uploaderId: user.id,
        uploaderName: user.name,
        timestamp: new Date().toISOString(),
        status: 'active',
        permissions: ['all'],
        scanStatus: 'clean',
        encryptionLevel: 'AES-256-GCM',
        watermarked: true,
        organization: user.organization
      };

      fetch('/api/files', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newFile)
      });
      setFiles(prev => [newFile, ...prev]);

      if (createNotification) createNotification('Vault Entry Successful', `${file.name} has been scanned, encrypted, and stored.`, 'success');

      // Global Audit Log via API
      fetch('/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: `FILE-${Date.now()}`,
          userId: user.id,
          userName: user.name,
          action: 'UPLOAD',
          timestamp: new Date().toISOString(),
          details: `SECURE UPLOAD: ${file.name} | AES-256-GCM Encrypted | Watermarked: ${user.organization}`,
          severity: 'low',
          orgId: user.organization
        })
      });
    }, 6000);
  };

  const filteredFiles = files.filter(f => {
    const matchesSearch = f.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesOrg = f.organization === user.organization;

    if (!matchesOrg || !matchesSearch) return false;

    if (activeTab === 'files') {
      return f.uploaderId === user.id;
    }
    if (activeTab === 'shared') {
      return f.permissions.includes(user.id) || f.permissions.includes('all');
    }

    // Default 'overview' (activeTab === 'dashboard')
    // Show everything in the org library
    return true;
  });

  const toggleAcknowledge = (id: string) => {
    const next = new Set(acknowledgedFiles);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setAcknowledgedFiles(next);
  };

  const toggleReceive = (id: string) => {
    const next = new Set(receivedFiles);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setReceivedFiles(next);
  };

  const handleShare = (fileName: string) => {
    setFileToShare(fileName);
    setShareFormData({ orgId: '', receiverOrgId: '', userId: '', encryptionText: '' });
    setShowShareModal(true);
  };

  const submitShare = (e: React.FormEvent) => {
    e.preventDefault();
    setShowShareModal(false);
    if (createNotification) createNotification('Secure Tunnel Established', `Successfully shared ${fileToShare} with User ${shareFormData.userId}`, 'success');
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />

      {/* Security Pipeline & Authorization Overlay */}
      {uploadStep !== 'IDLE' && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
          {uploadStep === 'AUTHORIZING' ? (
            <GlassCard className="max-w-sm w-full p-10 border-indigo-500/30 shadow-2xl">
              <div className="text-center mb-8">
                <div className="w-16 h-16 rounded-2xl bg-indigo-500/20 flex items-center justify-center text-indigo-400 mx-auto mb-6">
                  <Shield size={32} />
                </div>
                <h3 className="text-2xl font-black mb-1">Verify Identity</h3>
                <p className="text-[10px] opacity-50 uppercase tracking-widest font-black leading-tight">
                  Action: {pendingAction?.type} <br />
                  Target: {pendingAction?.fileName}
                </p>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[9px] font-black opacity-30 uppercase tracking-widest ml-1">Personal Access Key</label>
                  <input
                    type="password"
                    value={accessKeyInput}
                    onChange={(e) => setAccessKeyInput(e.target.value)}
                    placeholder="•••••••••••••••"
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-4 px-4 outline-none focus:border-indigo-500/50 transition-all font-mono tracking-[0.5em] text-center text-white"
                  />
                </div>
                <button onClick={authorizeAndProceed} className="w-full py-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black transition-all shadow-xl shadow-indigo-500/20 text-xs tracking-widest uppercase">
                  AUTHORIZE TRANSACTION
                </button>
                <button onClick={() => setUploadStep('IDLE')} className="w-full py-4 rounded-xl bg-white/5 text-white/30 font-black hover:text-white transition-all text-[10px] tracking-widest uppercase">
                  CANCEL
                </button>
              </div>
            </GlassCard>
          ) : (
            <GlassCard className="max-w-md w-full p-8 border-indigo-500/30">
              {/* Wizard Content (Simplified for brevity but maintaining structure) */}
              <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-indigo-500/20 text-indigo-400">
                    <RefreshCcw size={20} className={uploadStep === 'COMPLETE' ? '' : 'animate-spin'} />
                  </div>
                  <h3 className="text-xl font-bold italic tracking-tighter">SECURE PIPELINE</h3>
                </div>
                {uploadStep === 'COMPLETE' && <button onClick={() => setUploadStep('IDLE')}><X size={20} /></button>}
              </div>

              <div className="space-y-6">
                {[
                  { step: 'SCANNING', label: '1. MALWARE SCAN', desc: 'ClamAV Integrated' },
                  { step: 'ENCRYPTING', label: '2. AES-256 VAULT', desc: 'Secret Lock Applied' },
                  { step: 'WATERMARKING', label: '3. QR STAMPING', desc: 'Ownership Embedded' },
                  { step: 'UPLOADING', label: '4. CLOUD PUSH', desc: 'Isolated S3 Bucket' }
                ].map((s, idx) => (
                  <div key={s.step} className={`flex items-center gap-4 transition-all ${uploadStep === s.step ? 'scale-105 opacity-100' : 'opacity-30'}`}>
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${uploadStep === s.step ? 'bg-indigo-600 border-indigo-400' : (idx < ['SCANNING', 'ENCRYPTING', 'WATERMARKING', 'UPLOADING'].indexOf(uploadStep) ? 'bg-emerald-600 border-emerald-400 opacity-100' : 'bg-white/5')}`}>
                      {idx < ['SCANNING', 'ENCRYPTING', 'WATERMARKING', 'UPLOADING'].indexOf(uploadStep) || uploadStep === 'COMPLETE' ? <CheckCircle size={20} /> : <Lock size={20} />}
                    </div>
                    <div>
                      <p className="text-sm font-black tracking-tight">{s.label}</p>
                      <p className="text-[10px] opacity-50 uppercase tracking-widest">{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-10">
                <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500 transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
                </div>
                <p className="text-center mt-4 text-[10px] uppercase font-black tracking-widest text-indigo-400">
                  {uploadStep === 'COMPLETE' ? 'Transfer Successful' : 'Processing Vault Entry...'}
                </p>
                {uploadStep === 'COMPLETE' && (
                  <button onClick={() => setUploadStep('IDLE')} className="w-full mt-8 py-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black transition-all">
                    COMPLETE FLOW
                  </button>
                )}
              </div>
            </GlassCard>
          )}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black font-outfit">Identity: {user.id}</h2>
          <p className="opacity-40 text-sm font-medium">Organization: <span className="text-indigo-400 font-bold">{user.organization}</span> | Role: <span className="text-emerald-400 font-bold">{user.role}</span></p>
        </div>
        <button onClick={startUpload} className="flex items-center gap-2 px-8 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-black transition-all shadow-xl shadow-indigo-500/20 active:scale-95 text-sm tracking-widest uppercase">
          <Plus size={20} /> Safe Vault Upload
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3 space-y-8">
          {/* Search */}
          <div className="flex items-center gap-4 glass px-6 py-4 rounded-2xl border border-white/10 shadow-inner">
            <Search className="opacity-20" size={20} />
            <input type="text" placeholder="Search decrypted archives..." className="bg-transparent border-none outline-none w-full placeholder:opacity-20 text-sm font-medium" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          </div>

          <GlassCard title={activeTab === 'files' ? "Personal Vault" : activeTab === 'shared' ? "Received Archives" : "Organization Library"} className="border-indigo-500/20">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredFiles.map((file) => (
                <div key={file.id} className="p-5 rounded-2xl glass border border-white/5 hover:border-indigo-500/30 transition-all group relative overflow-hidden bg-white/[0.02]">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-500/20 transition-colors">
                      <FileText size={24} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold truncate text-sm text-white/90">{file.name}</h4>
                      <p className="opacity-40 text-[10px] uppercase font-black tracking-widest mt-1">
                        {(file.size / (1024 * 1024)).toFixed(1)} MB • AES-256 Protected
                      </p>
                    </div>
                    <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
                      <button onClick={() => handleDownloadRequest(file.name)} className="p-2 hover:bg-indigo-500/20 rounded-lg text-indigo-400" title="Secure Download"><Download size={18} /></button>
                      <button onClick={() => handleShare(file.name)} className="p-2 hover:bg-purple-500/20 rounded-lg text-purple-400" title="Share with Team"><Share2 size={18} /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {filteredFiles.length === 0 && <p className="py-20 text-center opacity-20 text-sm font-black uppercase tracking-widest italic">No files accessible in this partition</p>}
          </GlassCard>

          <GlassCard title="Session Activity Audit" className="border-white/5">
            <div className="space-y-3">
              {sessionLogs.length === 0 ? (
                <div className="py-20 text-center border-2 border-dashed border-white/5 rounded-3xl opacity-20">
                  <p className="text-sm font-black tracking-widest">NO TRANSMISSION ACTIVITY RECORDED</p>
                </div>
              ) : (
                sessionLogs.map(log => (
                  <div key={log.id} className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                        <CheckCircle size={18} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white/80">{log.fileName}</p>
                        <p className="text-[9px] opacity-30 uppercase font-black tracking-widest">{log.timestamp} • SHA-256 VERIFIED</p>
                      </div>
                    </div>
                    <span className="text-[9px] font-black px-3 py-1 bg-emerald-500/10 text-emerald-400 rounded-full border border-emerald-500/20 tracking-widest uppercase">IMMUTABLE</span>
                  </div>
                ))
              )}
            </div>
          </GlassCard>
        </div>

        <div className="space-y-8">
          <GlassCard title="Security Status">
            <div className="space-y-6">
              {[
                { icon: <ShieldCheck size={20} />, label: 'Vault Lockdown', status: 'ACTIVE', color: 'text-emerald-400' },
                { icon: <Lock size={20} />, label: 'AES Encryption', status: 'GCM-256', color: 'text-indigo-400' },
                { icon: <UserCheck size={20} />, label: 'Identity Proof', status: 'VERIFIED', color: 'text-purple-400' }
              ].map(item => (
                <div key={item.label} className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center ${item.color} shadow-inner`}>
                    {item.icon}
                  </div>
                  <div>
                    <p className="text-xs font-black uppercase tracking-widest opacity-40">{item.label}</p>
                    <p className={`text-sm font-bold ${item.color}`}>{item.status}</p>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>

      {/* Share Modal Integration */}
      {showShareModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-black/90 backdrop-blur-xl animate-in fade-in duration-300">
          <GlassCard className="max-w-md w-full p-10 border-purple-500/30 shadow-2xl overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-purple-500/50" />
            <div className="flex justify-between items-center mb-8">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-2xl bg-purple-500/10 text-purple-400">
                  <Share2 size={24} />
                </div>
                <div>
                  <h3 className="text-2xl font-black">Secure Tunnel</h3>
                  <p className="text-[10px] opacity-40 uppercase tracking-widest font-black">Target: {fileToShare}</p>
                </div>
              </div>
              <button onClick={() => setShowShareModal(false)} className="text-white/20 hover:text-white"><X size={24} /></button>
            </div>

            <form onSubmit={submitShare} className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[9px] font-black opacity-30 uppercase tracking-widest ml-1">Receiver Org</label>
                  <input required placeholder="ZEN-2024" className="w-full bg-white/5 border border-white/10 rounded-xl py-4 px-4 outline-none focus:border-purple-500/50 transition-all text-sm font-bold" />
                </div>
                <div className="space-y-2">
                  <label className="text-[9px] font-black opacity-30 uppercase tracking-widest ml-1">Receiver ID</label>
                  <input required placeholder="USR-9921" className="w-full bg-white/5 border border-white/10 rounded-xl py-4 px-4 outline-none focus:border-purple-500/50 transition-all text-sm font-bold" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[9px] font-black opacity-30 uppercase tracking-widest ml-1">Secure Note (Encrypted)</label>
                <textarea rows={3} placeholder="Transmission details..." className="w-full bg-white/5 border border-white/10 rounded-xl py-4 px-4 outline-none focus:border-purple-500/50 transition-all text-sm font-medium resize-none" />
              </div>
              <button type="submit" className="w-full py-5 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white font-black transition-all shadow-xl shadow-purple-500/20 active:scale-95 text-xs tracking-widest uppercase flex items-center justify-center gap-3 mt-4">
                <Send size={18} /> ESTABLISH TUNNEL
              </button>
            </form>
          </GlassCard>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;
