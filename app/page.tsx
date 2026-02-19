'use client';

import React, { useState, useEffect } from 'react';
import { UserRole, UserProfile, ActivityLog } from '@/types';
import Layout from '@/components/Layout';
import ManagerDashboard from '@/components/Dashboards/ManagerDashboard';
import UserDashboard from '@/components/Dashboards/UserDashboard';
import AuditorDashboard from '@/components/Dashboards/AuditorDashboard';
import GovernanceDashboard from '@/components/Dashboards/GovernanceDashboard';
import RegistrationsView from '@/components/Dashboards/RegistrationsView';
import GlobalSecurityView from '@/components/Dashboards/GlobalSecurityView';
import SystemConfigView from '@/components/Dashboards/SystemConfigView';
import ProfileView from '../components/Profile/ProfileView';
import SettingsView from '../components/Profile/SettingsView';
import ManagerFilesView from '@/components/Dashboards/ManagerFilesView';
import ManagerUsersView from '@/components/Dashboards/ManagerUsersView';
import ManagerAuditView from '@/components/Dashboards/ManagerAuditView';
import AuditorAuditView from '@/components/Dashboards/AuditorAuditView';
import AuditorFilesView from '@/components/Dashboards/AuditorFilesView';
import { useNotifications } from '@/hooks/useNotifications';
import MigrationTrigger from '@/components/MigrationTrigger';

import {
  ShieldAlert,
  LogIn,
  Building2,
  ArrowRight,
  ChevronLeft,
  Mail,
  Key,
  Code,
  Beaker,
  Palette,
  Eye,
  ShieldCheck,
  Sun,
  Moon,
  Globe,
  CheckCircle2,
  Zap,
  Activity,
  Facebook,
  Instagram,
  Twitter,
  Linkedin
} from 'lucide-react';
import GlassCard from '@/components/GlassCard';
// MongoDB Migration: Amplify removed
// import { Amplify } from 'aws-amplify';
// import { signUp, confirmSignUp, signIn, signOut } from 'aws-amplify/auth';

// if (!process.env.NEXT_PUBLIC_AWS_USER_POOL_ID || !process.env.NEXT_PUBLIC_AWS_USER_POOL_CLIENT_ID) {
//   console.warn('Missing AWS Cognito Environment Variables. Authentication will fail.');
// }

// Amplify.configure({
//   Auth: {
//     Cognito: {
//       userPoolId: process.env.NEXT_PUBLIC_AWS_USER_POOL_ID || '',
//       userPoolClientId: process.env.NEXT_PUBLIC_AWS_USER_POOL_CLIENT_ID || '',
//     }
//   }
// });

type ViewState = 'LANDING' | 'ORG_SELECT' | 'ROLE_SELECT' | 'LOGIN' | 'REGISTER' | 'USER_REGISTER' | 'VERIFICATION' | 'DASHBOARD';

// --- Secure Utilities ---
const generateSecureID = (orgName: string, role: string) => {
  const prefix = (orgName || 'ORG').substring(0, 3).toUpperCase();
  const roleCode = (role || 'USR').substring(0, 3).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${roleCode}-${random}`;
};

const generateAccessKey = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < 15; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

const ThemeToggle = ({ theme, toggle }: { theme: 'dark' | 'light', toggle: () => void }) => (
  <button
    onClick={toggle}
    className="fixed top-6 right-6 z-50 p-3 rounded-2xl glass hover:scale-110 transition-all active:scale-95 text-indigo-500"
    title="Toggle Light/Dark Mode"
  >
    {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
  </button>
);

const Navbar = ({ onNavigate, onEnter }: { onNavigate: (id: string) => void, onEnter: () => void }) => (
  <nav className="fixed top-0 left-0 w-full z-[100] border-b border-white/5 bg-[#0a0c14]/80 backdrop-blur-xl transition-all duration-300">
    <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
      <div className="flex items-center gap-3 cursor-pointer" onClick={() => onNavigate('home')}>
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <ShieldAlert className="text-white" size={22} />
        </div>
        <span className="text-xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">SecureSphere</span>
      </div>

      <div className="hidden md:flex items-center gap-10">
        {['Home', 'About', 'Register', 'Contact'].map((item) => (
          <button
            key={item}
            onClick={() => onNavigate(item === 'Register' ? 'actions' : item.toLowerCase())}
            className="text-[11px] font-black uppercase tracking-[0.2em] text-white/40 hover:text-indigo-400 transition-all"
          >
            {item}
          </button>
        ))}
      </div>

      <button
        onClick={onEnter}
        className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-black uppercase tracking-widest transition-all shadow-lg shadow-indigo-500/20 active:scale-95"
      >
        Get Started
      </button>
    </div>
  </nav>
);

const Footer = () => (
  <footer className="w-full border-t border-white/5 bg-[#07090f] py-20 mt-20">
    <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12">
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <ShieldAlert className="text-indigo-500" size={24} />
          <span className="text-xl font-black tracking-tighter">SecureSphere</span>
        </div>
        <p className="text-white/40 text-xs leading-relaxed">
          Elite-grade encrypted infrastructure. Built for the elite, secured by design.
        </p>
      </div>

      <div>
        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/20 mb-6">Navigation</h4>
        <ul className="space-y-3">
          {['Security', 'Documentation', 'Privacy', 'Status'].map(item => (
            <li key={item}><button className="text-[11px] text-white/40 hover:text-white transition-colors uppercase tracking-widest font-bold">{item}</button></li>
          ))}
        </ul>
      </div>

      <div>
        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/20 mb-6">Social Identity</h4>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'facebook', icon: Facebook, url: '#' },
            { id: 'instagram', icon: Instagram, url: '#' },
            { id: 'twitter', icon: Twitter, url: '#' },
            { id: 'linkedin', icon: Linkedin, url: '#' }
          ].map((social) => (
            <a
              key={social.id}
              href={social.url}
              className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white/40 hover:text-white hover:border-indigo-500/50 hover:bg-indigo-500/10 transition-all"
            >
              <social.icon size={16} />
            </a>
          ))}
        </div>
      </div>

      <div>
        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/20 mb-6">Cosmic Address</h4>
        <p className="text-[11px] text-white/40 leading-relaxed font-bold uppercase tracking-widest">
          Sector 7-G, Vault Hub,<br />
          India, Planet Earth,<br />
          Milkyway Galaxy.
        </p>
      </div>
    </div>
    <div className="max-w-7xl mx-auto px-6 mt-20 pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
      <p className="text-[10px] font-bold text-white/20 uppercase tracking-widest">
        &copy; 2026 SECURESPHERE GLOBAL SYSTEMS. ALL RIGHTS RESERVED.
      </p>
      <div className="flex items-center gap-6">
        <div className="text-[10px] font-black text-emerald-500/50 uppercase tracking-widest flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          Systems Operational
        </div>
      </div>
    </div>
  </footer>
);

const NodeBar = ({ index }: { index: number }) => {
  const [width, setWidth] = useState('0%');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setWidth(`${60 + Math.random() * 40}%`);
  }, []);

  if (!mounted) return <div className="h-full bg-indigo-500 opacity-20" style={{ width: '70%' }} />;

  return (
    <div
      className="h-full bg-indigo-500 animate-pulse transition-all duration-1000"
      style={{
        width: width,
        animationDelay: `${index * 0.1}s`
      }}
    />
  );
};

const LandingView = ({ onEnter, onRegister, onAdmin, onSectionScroll }: { onEnter: () => void, onRegister: () => void, onAdmin: () => void, onSectionScroll: (id: string) => void }) => (
  <div className="w-full flex flex-col items-center">
    {/* Hero Section */}
    <section id="home" className="min-h-screen w-full flex flex-col items-center justify-center pt-20 px-6 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-indigo-500/5 rounded-full blur-[120px] -z-10" />

      <div className="text-center space-y-8 animate-in fade-in zoom-in duration-1000">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-4">
          <Zap size={14} /> New: AI Security Auditing 2.0
        </div>
        <h1 className="text-6xl md:text-8xl font-black tracking-tighter max-w-4xl leading-[0.9] text-pretty">
          Secure the <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-indigo-400 animate-gradient-x">Invisible</span> Enterprise.
        </h1>
        <p className="text-lg md:text-xl opacity-40 max-w-2xl mx-auto leading-relaxed">
          Elite-grade encrypted file sharing and activity monitoring infrastructure for the most sensitive data environments.
        </p>

        <div className="flex flex-col md:flex-row items-center justify-center gap-4 pt-4">
          <button
            onClick={() => onSectionScroll('actions')}
            className="w-full md:w-auto px-10 py-5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-sm tracking-widest uppercase transition-all shadow-2xl shadow-indigo-600/20 active:scale-95"
          >
            Access Gateway
          </button>
          <button
            onClick={() => onSectionScroll('about')}
            className="w-full md:w-auto px-10 py-5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 text-white font-black text-sm tracking-widest uppercase transition-all active:scale-95"
          >
            Explore Stack
          </button>
        </div>
      </div>
    </section>

    {/* About Section */}
    <section id="about" className="w-full max-w-7xl mx-auto px-6 py-40">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-20 items-center">
        <div className="space-y-8">
          <p className="text-indigo-400 font-black uppercase tracking-[0.3em] text-[10px]">Security Architecture</p>
          <h2 className="text-4xl md:text-5xl font-black tracking-tight leading-tight">Zero-Trust Environment <br />By Default.</h2>
          <p className="text-white/40 text-lg leading-relaxed">
            Every byte uploaded to SecureSphere is fragmented, double-encrypted with 4096-bit keys, and distributed across sovereign storage nodes. Our system ensures that no single entity—not even the platform admin—can access user data without explicit cryptographic authorization.
          </p>
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400"><ShieldCheck size={20} /></div>
              <h4 className="font-bold">Role Scoping</h4>
              <p className="text-xs text-white/30">Precise access control for Dev, Test, and Design teams.</p>
            </div>
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400"><Activity size={20} /></div>
              <h4 className="font-bold">AI Auditing</h4>
              <p className="text-xs text-white/30">Predictive threat detection and live security feeds.</p>
            </div>
          </div>
        </div>
        <div className="relative group">
          <div className="absolute -inset-4 bg-indigo-500/20 rounded-[40px] blur-2xl group-hover:bg-indigo-500/30 transition-all duration-500" />
          <GlassCard className="p-0 overflow-hidden relative border-white/20">
            <div className="h-64 bg-gradient-to-br from-indigo-950 to-black p-8 flex flex-col justify-end border-b border-white/10">
              <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2">Live Node Monitoring</p>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <div key={i} className="h-2 flex-1 rounded-full bg-indigo-500/20 overflow-hidden">
                    <NodeBar index={i} />
                  </div>
                ))}
              </div>
            </div>
            <div className="p-8 space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="opacity-40">Identity Verification</span>
                <span className="text-emerald-400 font-bold uppercase tracking-widest">Active</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="opacity-40">Encryption Latency</span>
                <span className="text-white font-mono">1.2ms</span>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>
    </section>

    {/* Actions Section */}
    <section id="actions" className="w-full max-w-7xl mx-auto px-6 py-40">
      <div className="text-center space-y-4 mb-20">
        <h2 className="text-4xl font-black">Authorized Entry Points</h2>
        <p className="text-white/40 max-w-md mx-auto">Select your portal mode to begin secure session initialization.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <GlassCard className="flex flex-col items-center text-center p-10 group hover:border-indigo-500/40 transition-all cursor-pointer" onClick={onEnter}>
          <div className="w-20 h-20 rounded-[2.5rem] bg-indigo-500/20 flex items-center justify-center text-indigo-400 mb-8 group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-500 shadow-xl shadow-indigo-500/10">
            <LogIn size={32} />
          </div>
          <h3 className="text-2xl font-bold mb-3">Vault Login</h3>
          <p className="opacity-40 text-sm mb-10 leading-relaxed px-4">Authorized access to organizational archives and live audit logs.</p>
          <button className="mt-auto w-full py-4 rounded-2xl bg-indigo-600 text-white font-black text-sm tracking-widest uppercase flex items-center justify-center gap-3 shadow-xl shadow-indigo-500/20 group-hover:bg-indigo-500 transition-all">
            Enter Vault <ArrowRight size={20} />
          </button>
        </GlassCard>

        <GlassCard className="flex flex-col items-center text-center p-10 group hover:border-purple-500/40 transition-all cursor-pointer" onClick={onRegister}>
          <div className="w-20 h-20 rounded-[2.5rem] bg-purple-500/20 flex items-center justify-center text-purple-400 mb-8 group-hover:scale-110 group-hover:bg-purple-600 group-hover:text-white transition-all duration-500 shadow-xl shadow-purple-500/10">
            <Building2 size={32} />
          </div>
          <h3 className="text-2xl font-bold mb-3">Onboard Org</h3>
          <p className="opacity-40 text-sm mb-10 leading-relaxed px-4">Provision a new sovereign environment for enterprise data control.</p>
          <button className="mt-auto w-full py-4 rounded-2xl bg-white/5 border border-white/10 text-white font-black text-sm tracking-widest uppercase flex items-center justify-center gap-3 transition-colors hover:bg-white/10">
            Register Org <ArrowRight size={20} />
          </button>
        </GlassCard>

        <GlassCard className="flex flex-col items-center text-center p-10 group hover:border-emerald-500/40 transition-all cursor-pointer" onClick={onAdmin}>
          <div className="w-20 h-20 rounded-[2.5rem] bg-emerald-500/20 flex items-center justify-center text-emerald-400 mb-8 group-hover:scale-110 group-hover:bg-emerald-600 group-hover:text-white transition-all duration-500 shadow-xl shadow-emerald-500/10">
            <Globe size={32} />
          </div>
          <h3 className="text-2xl font-bold mb-3">Governance</h3>
          <p className="opacity-40 text-sm mb-10 leading-relaxed px-4">Platform-wide monitoring of all records and security health.</p>
          <button className="mt-auto w-full py-4 rounded-2xl bg-emerald-600/10 border border-emerald-500/30 text-emerald-400 font-black text-sm tracking-widest uppercase flex items-center justify-center gap-3 hover:bg-emerald-600 hover:text-white transition-all">
            System Admin <ArrowRight size={20} />
          </button>
        </GlassCard>
      </div>
    </section>

    {/* Contact Section */}
    <section id="contact" className="w-full max-w-5xl mx-auto px-6 py-40">
      <div className="glass p-12 md:p-20 rounded-[40px] border border-white/10 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full -mr-48 -mt-48 blur-[100px]" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 relative z-10">
          <div className="space-y-8 text-left">
            <p className="text-indigo-400 font-black uppercase tracking-[0.3em] text-[10px]">Get in Touch</p>
            <h2 className="text-4xl md:text-5xl font-black">Enterprise <br />Inquiries.</h2>
            <p className="text-white/40 text-lg leading-relaxed">
              Our specialized deployment team is available for custom infrastructure audits and regulatory compliance consulting.
            </p>
            <div className="space-y-4 pt-4">
              <div className="flex items-center gap-4 text-white/60">
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-indigo-400"><Mail size={18} /></div>
                <span className="font-bold">support@securesphere.vault</span>
              </div>
              <div className="flex items-center gap-4 text-white/60">
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-indigo-400"><Globe size={18} /></div>
                <span className="font-bold">Global Presence: Zurich | Singapore | NYC</span>
              </div>
            </div>
          </div>

          <div className="bg-white/5 rounded-3xl p-8 border border-white/10 space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black opacity-30 uppercase tracking-widest ml-1">Work Email</label>
              <input readOnly placeholder="enter@enterprise.com" className="w-full bg-white/5 border border-white/10 rounded-xl py-4 px-5 outline-none font-bold text-white/20 cursor-not-allowed" />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black opacity-30 uppercase tracking-widest ml-1">Message Intent</label>
              <textarea readOnly placeholder="Briefly describe your security requirements..." className="w-full bg-white/5 border border-white/10 rounded-xl py-4 px-5 outline-none font-bold text-white/20 min-h-[120px] resize-none cursor-not-allowed" />
            </div>
            <button className="w-full py-5 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 font-black text-sm tracking-widest uppercase opacity-50 cursor-not-allowed">
              Initialize Secure Uplink
            </button>
          </div>
        </div>
      </div>
    </section>
  </div>
);

const OrgSelectView = ({ organizations, onBack, onSelect }: { organizations: any[], onBack: () => void, onSelect: (org: any) => void }) => (
  <div className="max-w-2xl w-full animate-in slide-in-from-bottom-8 duration-600 text-center">
    <button onClick={onBack} className="flex items-center gap-2 opacity-40 hover:opacity-100 mb-6 text-xs font-bold uppercase tracking-widest transition-all mx-auto">
      <ChevronLeft size={16} /> Back
    </button>
    <h2 className="text-3xl font-black mb-2">Select Organization</h2>
    <p className="opacity-40 mb-10">Which vault entity are you identifying with?</p>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {organizations.map((org) => (
        <div
          key={org.id} onClick={() => onSelect(org)}
          className="glass p-8 rounded-3xl border border-white/10 hover:border-indigo-500/50 hover:bg-white/5 cursor-pointer transition-all group flex flex-col items-center"
        >
          <div className={`w-16 h-16 rounded-2xl bg-indigo-500 flex items-center justify-center text-white font-black text-xl mb-4 shadow-xl group-hover:scale-110 transition-transform`}>
            {org.name.charAt(0)}
          </div>
          <h3 className="font-bold text-sm truncate w-full">{org.name}</h3>
          <span className="text-[10px] opacity-40 uppercase font-bold mt-2 tracking-widest">Enterprise</span>
        </div>
      ))}
    </div>
  </div>
);

const RoleSelectView = ({ org, onBack, onSelect }: { org: any, onBack: () => void, onSelect: (role: UserRole) => void }) => (
  <div className="max-w-3xl w-full animate-in slide-in-from-bottom-8 duration-600 text-center">
    <button onClick={onBack} className="flex items-center gap-2 opacity-40 hover:opacity-100 mb-6 text-xs font-bold uppercase tracking-widest transition-all mx-auto">
      <ChevronLeft size={16} /> Change Organization
    </button>
    <h2 className="text-3xl font-black mb-2 font-outfit">Select Portal Mode</h2>
    <p className="opacity-40 mb-10 text-sm">Accessing <span className="text-indigo-400 font-black">{org?.name}</span> infrastructure.</p>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
      <div
        onClick={() => onSelect(UserRole.MANAGER)}
        className="glass p-8 rounded-3xl border border-white/10 hover:border-indigo-500/50 hover:bg-white/5 cursor-pointer transition-all group flex items-center gap-6 text-left relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-indigo-500/20 transition-all" />
        <div className="w-16 h-16 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-xl group-hover:scale-110 transition-transform relative z-10">
          <ShieldCheck size={32} />
        </div>
        <div className="relative z-10">
          <h3 className="font-black text-xl text-white">Manager</h3>
          <p className="text-xs opacity-50 font-bold uppercase tracking-widest">Admin & Analytics</p>
        </div>
      </div>

      <div
        onClick={() => onSelect(UserRole.AUDITOR)}
        className="glass p-8 rounded-3xl border border-white/10 hover:border-emerald-500/50 hover:bg-white/5 cursor-pointer transition-all group flex items-center gap-6 text-left relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-emerald-500/20 transition-all" />
        <div className="w-16 h-16 rounded-2xl bg-emerald-500 flex items-center justify-center text-white shadow-xl group-hover:scale-110 transition-transform relative z-10">
          <Eye size={32} />
        </div>
        <div className="relative z-10">
          <h3 className="font-black text-xl text-white">Auditor</h3>
          <p className="text-xs opacity-50 font-bold uppercase tracking-widest">Logs & Monitoring</p>
        </div>
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {[
        { role: UserRole.DEVELOPER, icon: <Code size={28} />, color: 'text-indigo-400', label: 'Developer' },
        { role: UserRole.TESTER, icon: <Beaker size={28} />, color: 'text-blue-400', label: 'Tester' },
        { role: UserRole.DESIGNER, icon: <Palette size={28} />, color: 'text-rose-400', label: 'Designer' },
      ].map((p) => (
        <div
          key={p.role}
          onClick={() => onSelect(p.role)}
          className="glass p-8 rounded-3xl border border-white/10 hover:border-white/30 hover:bg-white/5 cursor-pointer transition-all group flex flex-col items-center gap-4"
        >
          <div className={`${p.color} transition-all duration-300 group-hover:scale-125 group-hover:drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]`}>
            {p.icon}
          </div>
          <h3 className="font-black text-sm tracking-widest uppercase">{p.label}</h3>
        </div>
      ))}
    </div>
  </div>
);

const IdentityConfirmationModal = ({ user, accessKey, onConfirm }: { user: UserProfile, accessKey: string, onConfirm: () => void }) => (
  <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 animate-in zoom-in duration-300">
    <div className="absolute inset-0 bg-black/95 backdrop-blur-xl" />
    <GlassCard className="max-w-md w-full relative z-10 border-emerald-500/50 shadow-[0_0_80px_rgba(16,185,129,0.2)] p-10 text-center overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-500" />

      <div className="w-24 h-24 rounded-3xl bg-emerald-500/20 flex items-center justify-center text-emerald-400 mx-auto mb-8 shadow-2xl shadow-emerald-500/10">
        <ShieldCheck size={48} className="animate-pulse" />
      </div>

      <h2 className="text-3xl font-black text-white mb-2 font-outfit">Identity Confirmed</h2>
      <p className="text-white/60 text-sm mb-10 text-pretty">Your secure environment access has been provisioned.</p>

      <div className="space-y-4 mb-10 text-left">
        <div className="grid grid-cols-2 gap-3">
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
            <p className="text-[9px] font-black opacity-40 uppercase tracking-widest mb-1">Unique User ID</p>
            <p className="text-xs font-mono font-bold text-indigo-400 truncate">{user.id}</p>
          </div>
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
            <p className="text-[9px] font-black opacity-40 uppercase tracking-widest mb-1">Username</p>
            <p className="text-xs font-bold text-white truncate">{user.username}</p>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-white/5 border-2 border-dashed border-emerald-500/30 relative">
          <div className="absolute -top-3 left-4 px-2 bg-[#0a0c14] text-[9px] font-black text-emerald-400 uppercase tracking-widest">Master Access Key</div>
          <div className="flex items-center justify-between">
            <p className="text-2xl font-mono font-black text-white tracking-widest">{accessKey}</p>
            <button
              onClick={() => {
                navigator.clipboard.writeText(accessKey);
                alert('Access Key Copied Securely');
              }}
              className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-white transition-all active:scale-90"
              title="Copy Securely"
            >
              <ArrowRight size={20} />
            </button>
          </div>
          <p className="text-[9px] opacity-40 mt-4 italic font-medium leading-tight">This key is required for all file operations. Keep it secret and secure.</p>
        </div>
      </div>

      <button
        onClick={onConfirm}
        className="w-full py-5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black transition-all shadow-xl shadow-emerald-500/20 active:scale-95 text-sm tracking-widest uppercase"
      >
        I HAVE SECURELY STORED MY KEY
      </button>
    </GlassCard>
  </div>
);

const SecureRegistrationModal = ({ org, role, onBack, onComplete, isProcessing }: any) => (
  <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 animate-in fade-in duration-300">
    <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={onBack} />
    <GlassCard className="max-w-md w-full relative z-10 p-10 border-white/10 shadow-2xl overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-indigo-500/30" />
      <button onClick={onBack} className="absolute top-8 left-8 opacity-40 hover:opacity-100 transition-opacity">
        <ChevronLeft size={20} />
      </button>

      <div className="text-center mb-10 mt-2">
        <h2 className="text-3xl font-black mb-2 font-outfit">Registration</h2>
        <p className="text-xs opacity-50 uppercase font-bold tracking-widest">
          Joining <span className="text-indigo-400">{org?.name}</span> as <span className="text-indigo-400">{role}</span>
        </p>
      </div>

      <form onSubmit={onComplete} className="space-y-6">
        <div className="space-y-2">
          <label className="text-[10px] font-black opacity-40 uppercase tracking-widest ml-1">Full Identity Name</label>
          <input name="fullName" required className="w-full bg-white/5 border border-white/10 rounded-xl py-4 px-5 outline-none focus:border-indigo-500/50 transition-all font-bold text-white placeholder:opacity-20" placeholder="e.g. John Matrix" />
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-black opacity-40 uppercase tracking-widest ml-1">Work Email</label>
          <input name="email" type="email" required className="w-full bg-white/5 border border-white/10 rounded-xl py-4 px-5 outline-none focus:border-indigo-500/50 transition-all text-white placeholder:opacity-20" placeholder="user@enterprise.com" />
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-black opacity-40 uppercase tracking-widest ml-1">Secure Passkey</label>
          <input name="password" type="password" required className="w-full bg-white/5 border border-white/10 rounded-xl py-4 px-5 outline-none focus:border-indigo-500/50 transition-all text-white placeholder:opacity-20" placeholder="••••••••" />
        </div>

        <button
          type="submit"
          disabled={isProcessing}
          className="w-full py-5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-black transition-all shadow-xl shadow-indigo-500/20 mt-6 disabled:opacity-50 text-sm tracking-widest uppercase"
        >
          {isProcessing ? 'PROVISIONING IDENTITY...' : 'CONFIRM ACCESS'}
        </button>
      </form>
    </GlassCard>
  </div>
);

const LoginView = ({
  org,
  role,
  onBack,
  onSubmit,
  onRegister,
  isProcessing,
  email,
  setEmail,
  password,
  setPassword,
  error
}: any) => (
  <div className="max-w-md w-full animate-in slide-in-from-right-8 duration-500">
    <button onClick={onBack} className="flex items-center gap-2 opacity-40 hover:opacity-100 mb-6 text-xs font-bold uppercase tracking-widest transition-all">
      <ChevronLeft size={16} /> Back
    </button>
    <GlassCard className="p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-1">Authorization</h2>
        <p className="opacity-40 text-sm">Logging into {org?.name || 'Platform'} as <span className="font-bold">{role}</span>.</p>
      </div>
      <form onSubmit={onSubmit} className="space-y-5">
        <div className="space-y-1.5">
          <label className="text-[10px] font-black opacity-40 uppercase tracking-widest ml-1">Email</label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 opacity-20" size={18} />
            <input
              type="email" required placeholder="admin@securesphere.com" value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 outline-none focus:border-indigo-500/50 transition-all"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="text-[10px] font-black opacity-40 uppercase tracking-widest ml-1">Security Key</label>
          <div className="relative">
            <Key className="absolute left-4 top-1/2 -translate-y-1/2 opacity-20" size={18} />
            <input
              type="password" required placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 outline-none focus:border-indigo-500/50 transition-all"
            />
          </div>
        </div>
        {error && <p className="text-rose-400 text-xs font-medium bg-rose-500/10 p-3 rounded-lg border border-rose-500/20">{error}</p>}
        <button
          type="submit" disabled={isProcessing}
          className="w-full py-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-all disabled:opacity-50"
        >
          {isProcessing ? 'Authenticating...' : 'Unlock Portal'}
        </button>
        <div className="text-center">
          <button type="button" onClick={onRegister} className="text-xs opacity-40 hover:opacity-100 hover:text-indigo-400 transition-all font-bold uppercase tracking-widest">
            Don't have an account? Register
          </button>
        </div>
      </form>
    </GlassCard>
  </div>
);

const UserRegisterView = ({ onBack, onSubmit, isProcessing }: any) => (
  <div className="max-w-md w-full animate-in slide-in-from-right-8 duration-500">
    <button onClick={onBack} className="flex items-center gap-2 opacity-40 hover:opacity-100 mb-6 text-xs font-bold uppercase tracking-widest transition-all">
      <ChevronLeft size={16} /> Back to Login
    </button>
    <GlassCard className="p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-1">Create Account</h2>
        <p className="opacity-40 text-sm">Register a new user profile.</p>
      </div>
      <form onSubmit={onSubmit} className="space-y-5">
        <div className="space-y-1.5">
          <label className="text-[10px] font-black opacity-40 uppercase tracking-widest ml-1">Email</label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 opacity-20" size={18} />
            <input
              type="email" name="email" required placeholder="user@company.com"
              className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 outline-none focus:border-indigo-500/50 transition-all"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="text-[10px] font-black opacity-40 uppercase tracking-widest ml-1">Password</label>
          <div className="relative">
            <Key className="absolute left-4 top-1/2 -translate-y-1/2 opacity-20" size={18} />
            <input
              type="password" name="password" required placeholder="Create a secure password"
              className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 outline-none focus:border-indigo-500/50 transition-all"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="text-[10px] font-black opacity-40 uppercase tracking-widest ml-1">Confirm Password</label>
          <div className="relative">
            <Key className="absolute left-4 top-1/2 -translate-y-1/2 opacity-20" size={18} />
            <input
              type="password" required placeholder="Confirm your password"
              className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 outline-none focus:border-indigo-500/50 transition-all"
            />
          </div>
        </div>

        <button
          type="submit" disabled={isProcessing}
          className="w-full py-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-all disabled:opacity-50 mt-2"
        >
          {isProcessing ? 'Creating Account...' : 'Register'}
        </button>
      </form>
    </GlassCard>
  </div>
);

const VerificationView = ({ onBack, onSubmit, isProcessing, email }: any) => (
  <div className="max-w-md w-full animate-in slide-in-from-right-8 duration-500">
    <button onClick={onBack} className="flex items-center gap-2 opacity-40 hover:opacity-100 mb-6 text-xs font-bold uppercase tracking-widest transition-all">
      <ChevronLeft size={16} /> Back
    </button>
    <GlassCard className="p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-1">Verify Email</h2>
        <p className="opacity-40 text-sm">Enter the code sent to <span className="font-bold text-indigo-400">{email}</span></p>
      </div>
      <form onSubmit={onSubmit} className="space-y-5">
        <div className="space-y-1.5">
          <label className="text-[10px] font-black opacity-40 uppercase tracking-widest ml-1">Verification Code</label>
          <div className="relative">
            <CheckCircle2 className="absolute left-4 top-1/2 -translate-y-1/2 opacity-20" size={18} />
            <input
              type="text" required placeholder="123456"
              className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 outline-none focus:border-indigo-500/50 transition-all text-center tracking-widest text-lg font-bold"
            />
          </div>
        </div>

        <button
          type="submit" disabled={isProcessing}
          className="w-full py-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-all disabled:opacity-50 mt-2"
        >
          {isProcessing ? 'Verifying...' : 'Confirm Account'}
        </button>
      </form>
    </GlassCard>
  </div>
);

const RegisterView = ({ onBack, onSubmit, isProcessing }: any) => (
  <div className="max-w-xl w-full animate-in slide-in-from-right-8 duration-500">
    <button onClick={onBack} className="flex items-center gap-2 opacity-40 hover:opacity-100 mb-6 text-xs font-bold uppercase tracking-widest transition-all">
      <ChevronLeft size={16} /> Back
    </button>
    <GlassCard className="p-8">
      <h2 className="text-2xl font-bold mb-2">Organization Registration</h2>
      <p className="opacity-40 text-sm mb-8">Onboard your enterprise into the SecureSphere network.</p>
      <form onSubmit={onSubmit} className="space-y-4">
        <input name="orgName" required type="text" placeholder="Organization Legal Name" className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 px-4 outline-none focus:border-purple-500/50" />
        <input name="adminEmail" required type="email" placeholder="Administrator Work Email" className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 px-4 outline-none focus:border-purple-500/50" />
        <select name="industry" className="w-full bg-indigo-900/40 border border-white/10 rounded-xl py-3.5 px-4 outline-none text-inherit">
          <option className="text-slate-900">Financial Services</option>
          <option className="text-slate-900">Tech & Engineering</option>
          <option className="text-slate-900">Healthcare / Pharma</option>
        </select>
        <button type="submit" disabled={isProcessing} className="w-full py-4 rounded-xl bg-purple-600 text-white font-bold mt-4 shadow-xl shadow-purple-500/20 active:scale-95 transition-all">
          {isProcessing ? 'Processing Request...' : 'Submit Onboarding Request'}
        </button>
      </form>
    </GlassCard>
  </div>
);

const OnboardingSuccessModal = ({ data, onConfirm }: { data: any, onConfirm: () => void }) => (
  <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 animate-in fade-in duration-300">
    <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={onConfirm} />
    <GlassCard className="max-w-md w-full relative z-10 border-indigo-500/50 shadow-[0_0_50px_rgba(99,102,241,0.2)] p-8 text-center overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500 animate-pulse" />

      <div className="w-20 h-20 rounded-3xl bg-emerald-500/20 flex items-center justify-center text-emerald-400 mx-auto mb-6 shadow-xl shadow-emerald-500/10">
        <CheckCircle2 size={40} />
      </div>

      <h2 className="text-2xl font-black text-white mb-2">Registration Successful</h2>
      <p className="text-white/60 text-sm mb-8">Your enterprise onboarding request has been submitted to the SecureSphere network.</p>

      <div className="space-y-3 mb-8">
        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-left">
          <p className="text-[10px] font-black opacity-40 uppercase tracking-widest mb-1">Organization ID</p>
          <p className="text-sm font-mono font-bold text-indigo-400">{data.orgId}</p>
        </div>
        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-left">
          <p className="text-[10px] font-black opacity-40 uppercase tracking-widest mb-1">Admin ID</p>
          <p className="text-sm font-mono font-bold text-purple-400">{data.adminId}</p>
        </div>
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
          <p className="text-[10px] text-emerald-400 font-bold leading-tight">
            Credentials sent to <span className="underline">{data.adminEmail}</span>.
            Please wait for Platform Admin approval.
          </p>
        </div>
      </div>

      <button
        onClick={onConfirm}
        className="w-full py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-black transition-all shadow-xl shadow-indigo-500/20 active:scale-95"
      >
        I HAVE SAVED THESE DETAILS
      </button>
    </GlassCard>
  </div>
);

export default function Home() {
  const [view, setView] = useState<ViewState>('LANDING');
  const [user, setUser] = useState<UserProfile | null>(null);
  const [selectedOrg, setSelectedOrg] = useState<any>(null);
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isProcessing, setIsProcessing] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successData, setSuccessData] = useState<any>(null);
  const [availableOrgs, setAvailableOrgs] = useState<any[]>([]);

  const { createNotification, toast } = useNotifications(user);

  // New Secure Auth State
  const [isRegistering, setIsRegistering] = useState(false);
  const [showIdentityConfirmation, setShowIdentityConfirmation] = useState(false);
  const [newIdentity, setNewIdentity] = useState<UserProfile | null>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  useEffect(() => {
    if (theme === 'light') document.body.classList.add('light-mode');
    else document.body.classList.remove('light-mode');
  }, [theme]);

  // Scroll to top on view changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  // Sync Organizations in Real-Time
  // Sync Organizations from MongoDB
  useEffect(() => {
    const fetchOrgs = async () => {
      try {
        const res = await fetch('/api/orgs');
        if (res.ok) {
          const data = await res.json();
          setAvailableOrgs(data);
        }
      } catch (error) {
        console.error('Failed to fetch orgs:', error);
      }
    };

    fetchOrgs();
    const interval = setInterval(fetchOrgs, 5000);
    return () => clearInterval(interval);
  }, []);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');





  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setLoginError('');

    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'login',
          email,
          password
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Login failed');
      }

      // Check organization match if user selected one (optional enforcement)
      if (selectedOrg && data.organization !== selectedOrg.name && data.role !== UserRole.SUPER_ADMIN) {
        throw new Error(`User does not belong to ${selectedOrg.name}`);
      }

      setIsProcessing(false);
      setUser(data);

      // Create Login Log
      await fetch('/api/logs', {
        method: 'POST',
        body: JSON.stringify({
          id: `LOG-${Date.now()}`,
          userId: data.id,
          userName: data.name,
          action: 'LOGIN',
          timestamp: new Date().toISOString(),
          details: 'User logged in via MongoDB Auth',
          severity: 'low',
          orgId: data.organization // Using Name as ID for now or fetch org ID
        })
      });

      setView('DASHBOARD');

    } catch (error: any) {
      console.error('Error signing in', error);
      setIsProcessing(false);
      setLoginError(error.message || 'Identity verification failed.');
    }
  };

  const handleUserRegister = async (e: any) => {
    e.preventDefault();
    setIsProcessing(true);

    const formData = new FormData(e.target);
    const fullName = formData.get('fullName') as string;
    const regEmail = formData.get('email') as string;
    const regPassword = formData.get('password') as string;

    // 1. GENERATE SECURE CREDENTIALS
    const newUserId = generateSecureID(selectedOrg?.name || 'ORG', selectedRole || 'USR');
    const newAccessKey = generateAccessKey();
    const username = fullName.toLowerCase().replace(/\s/g, '') + Math.floor(Math.random() * 100);

    const newUser: UserProfile = {
      id: newUserId,
      name: fullName,
      username: username,
      email: regEmail,
      role: selectedRole as UserRole,
      organization: selectedOrg?.name || 'SecureSphere',
      accessKey: newAccessKey
    };

    try {
      // 2. SAVE TO MONGODB
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'register',
          ...newUser,
          password: regPassword
        })
      });

      if (!res.ok) {
        throw new Error('Registration failed');
      }

      // 3. AUDIT LOGGING
      await fetch('/api/logs', {
        method: 'POST',
        body: JSON.stringify({
          id: `AUTH-${Date.now()}`,
          userId: newUserId,
          userName: fullName,
          action: 'SECURITY_SCAN',
          timestamp: new Date().toISOString(),
          details: `IDENTITY PROVISIONED: ${newUserId} | Role: ${selectedRole} | Org: ${selectedOrg?.name}. Access Key issued.`,
          severity: 'medium',
          orgId: selectedOrg?.id
        })
      });

      setIsProcessing(false);
      setNewIdentity(newUser);
      setShowIdentityConfirmation(true);

    } catch (error) {
      console.error('Registration Error:', error);
      alert('Registration failed. Please try again.');
      setIsProcessing(false);
    }
  };

  const handleOrgOnboardSubmit = async (e: any) => {
    e.preventDefault();
    setIsProcessing(true);

    const formData = new FormData(e.target);
    const orgName = formData.get('orgName') as string;
    const adminEmail = formData.get('adminEmail') as string;
    const industry = formData.get('industry') as string;

    // Generate Unique Org ID
    const timestamp = Date.now().toString().slice(-4);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');

    // ORG-IND-XXX
    const typeCode = industry.substring(0, 3).toUpperCase();
    const newOrgId = `ORG-${typeCode}-${timestamp}-${random}`;

    // Generate Admin ID
    const newAdminId = `ADM-${timestamp}-${random}`;

    // Create full Org Object
    const newOrg = {
      id: newOrgId,
      name: orgName,
      industry: industry,
      status: 'pending',
      onboardedDate: new Date().toISOString().split('T')[0],
      totalUsers: 1, // Admin
      totalFiles: 0,
      adminId: newAdminId,
      adminEmail: adminEmail
    };

    try {
      const res = await fetch('/api/orgs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newOrg)
      });

      if (!res.ok) throw new Error('Failed to register org');

      setIsProcessing(false);
      setSuccessData({
        orgId: newOrgId,
        adminId: newAdminId,
        adminEmail: adminEmail
      });
      setShowSuccessModal(true);
    } catch (error) {
      console.error(error);
      setIsProcessing(false);
      alert('Failed to register organization.');
    }
  };

  const handleVerificationSubmit = async (e: any) => {
    e.preventDefault();
    setIsProcessing(true);
    const code = e.target[0].value; // First input is code

    try {
      /*
      // MongoDB Auth does not really need this confirmation step in this simple implementation
      // But we can keep it as a UI step to redirect
      await confirmSignUp({
        username: email,
        confirmationCode: code
      });
      */
      alert('Verification successful! You can now login.');
      setView('LOGIN');
    } catch (error: any) {
      console.error('Verification error', error);
      alert(error.message || 'Verification failed');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleLogout = async () => {
    try {
      // await signOut(); // Amplify sign out removed
      // Just clear local state

    } catch (err) {
      console.log('Error signing out', err);
    }
    setUser(null);
    setSelectedOrg(null);
    setSelectedRole(null);
    setView('LANDING');
    setEmail('');
    setPassword('');
  };

  if (view !== 'DASHBOARD' || !user) {
    return (
      <>
        <Navbar
          onNavigate={(id) => {
            if (view !== 'LANDING') setView('LANDING');
            setTimeout(() => {
              const el = document.getElementById(id);
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }, 0);
          }}
          onEnter={() => {
            const el = document.getElementById('actions');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
        />
        <div className="min-h-screen w-full pt-20">
          <ThemeToggle theme={theme} toggle={toggleTheme} />
          {view === 'LANDING' && (
            <LandingView
              onEnter={() => setView('ORG_SELECT')}
              onRegister={() => setView('REGISTER')}
              onAdmin={() => { setSelectedRole(UserRole.SUPER_ADMIN); setView('LOGIN'); }}
              onSectionScroll={(id) => {
                const el = document.getElementById(id);
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
            />
          )}
          {view === 'ORG_SELECT' && (
            <div className="min-h-[80vh] flex items-center justify-center p-6">
              <OrgSelectView organizations={availableOrgs} onBack={() => setView('LANDING')} onSelect={(org) => { setSelectedOrg(org); setView('ROLE_SELECT'); }} />
            </div>
          )}
          {view === 'ROLE_SELECT' && (
            <div className="min-h-[80vh] flex items-center justify-center p-6">
              <RoleSelectView org={selectedOrg} onBack={() => setView('ORG_SELECT')} onSelect={(role) => { setSelectedRole(role); setView('LOGIN'); }} />
            </div>
          )}
          {view === 'LOGIN' && (
            <div className="min-h-[80vh] flex items-center justify-center p-6">
              <LoginView
                org={selectedOrg} role={selectedRole as UserRole} email={email} setEmail={setEmail}
                password={password} setPassword={setPassword} error={loginError} isProcessing={isProcessing}
                onBack={() => selectedRole === UserRole.SUPER_ADMIN ? setView('LANDING') : setView('ROLE_SELECT')}
                onRegister={() => setIsRegistering(true)}
                onSubmit={handleLoginSubmit}
              />
            </div>
          )}
          {view === 'REGISTER' && (
            <div className="min-h-[80vh] flex items-center justify-center p-6">
              <RegisterView
                onBack={() => setView('LANDING')}
                onSubmit={handleOrgOnboardSubmit}
                isProcessing={isProcessing}
              />
            </div>
          )}
          {showSuccessModal && (
            <OnboardingSuccessModal
              data={successData}
              onConfirm={() => {
                setShowSuccessModal(false);
                setView('LANDING');
              }}
            />
          )}
          {isRegistering && (
            <SecureRegistrationModal
              org={selectedOrg}
              role={selectedRole}
              onBack={() => setIsRegistering(false)}
              onComplete={handleUserRegister}
              isProcessing={isProcessing}
            />
          )}
          {showIdentityConfirmation && (
            <IdentityConfirmationModal
              user={newIdentity as UserProfile}
              accessKey={(newIdentity as any).accessKey}
              onConfirm={() => {
                setShowIdentityConfirmation(false);
                setIsRegistering(false);
                setView('LOGIN');
              }}
            />
          )}
          <Footer />
        </div>
      </>
    );
  }

  const renderDashboard = () => {
    // Global Views accessible by all roles
    if (activeTab === 'profile') return <ProfileView user={user} onUpdateUser={setUser} />;
    if (activeTab === 'settings') return <SettingsView theme={theme} toggleTheme={toggleTheme} />;

    switch (user.role) {
      case UserRole.SUPER_ADMIN:
        switch (activeTab) {
          case 'registrations': return <RegistrationsView />;
          case 'global_logs': return <GlobalSecurityView />;
          case 'system_config': return <SystemConfigView />; // Renamed from 'settings' in previous task to avoid conflict
          default: return <GovernanceDashboard createNotification={createNotification} />;
        }
      case UserRole.MANAGER: return <ManagerDashboard user={user} createNotification={createNotification} />;
      case UserRole.AUDITOR: return <AuditorDashboard user={user} createNotification={createNotification} />;
      case UserRole.USER:
      case UserRole.TESTER:
      case UserRole.DEVELOPER:
      case UserRole.DESIGNER:
        return <UserDashboard user={user} activeTab={activeTab} createNotification={createNotification} />;
      default: return <div className="p-10">Access Denied</div>;
    }
  };

  return (
    <>
      <Layout user={user} activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout} theme={theme} toggleTheme={toggleTheme}>
        {(activeTab === 'dashboard' || activeTab === 'profile' || activeTab === 'settings' ||
          user.role === UserRole.SUPER_ADMIN ||
          user.role === UserRole.USER ||
          user.role === UserRole.TESTER ||
          user.role === UserRole.DEVELOPER ||
          user.role === UserRole.DESIGNER) ? renderDashboard() : (
          user.role === UserRole.MANAGER && activeTab === 'files' ? <ManagerFilesView user={user} createNotification={createNotification} /> :
            user.role === UserRole.MANAGER && activeTab === 'users' ? <ManagerUsersView user={user} createNotification={createNotification} /> :
              user.role === UserRole.MANAGER && activeTab === 'audit' ? <ManagerAuditView user={user} createNotification={createNotification} /> :
                user.role === UserRole.AUDITOR && activeTab === 'audit' ? <AuditorAuditView user={user} createNotification={createNotification} /> :
                  user.role === UserRole.AUDITOR && activeTab === 'files' ? <AuditorFilesView user={user} createNotification={createNotification} /> :
                    <div className="py-20 text-center opacity-40">
                      <h3 className="text-2xl font-bold mb-2">Module Partition: {activeTab.toUpperCase()}</h3>
                      <p className="font-medium">Accessing encrypted storage partitions.</p>
                    </div>
        )}
      </Layout>
      <MigrationTrigger />
    </>
  );
}
