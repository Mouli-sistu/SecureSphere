import React from 'react';
import { Notification } from '../../hooks/useNotifications';
import { Bell, Check, Clock } from 'lucide-react';

interface NotificationPanelProps {
    notifications: Notification[];
    onRead: (id: string) => void;
    onReadAll: () => void;
    onClose: () => void;
}

const NotificationPanel: React.FC<NotificationPanelProps> = ({ notifications, onRead, onReadAll, onClose }) => {
    return (
        <div className="absolute top-16 right-20 w-96 bg-[#1a1b26] border border-white/10 rounded-2xl shadow-2xl backdrop-blur-xl z-50 animate-in fade-in zoom-in-95 duration-200 overflow-hidden">
            <div className="p-4 border-b border-white/5 flex items-center justify-between bg-white/5">
                <h3 className="font-bold flex items-center gap-2">
                    <Bell size={16} className="text-indigo-400" />
                    Notifications
                    <span className="bg-indigo-500/20 text-indigo-400 text-[10px] px-2 py-0.5 rounded-full">
                        {notifications.filter(n => !n.read).length}
                    </span>
                </h3>
                {notifications.length > 0 && (
                    <button
                        onClick={onReadAll}
                        className="text-[10px] uppercase font-bold tracking-widest opacity-60 hover:opacity-100 hover:text-emerald-400 transition-colors"
                    >
                        Mark all read
                    </button>
                )}
            </div>

            <div className="max-h-[400px] overflow-y-auto">
                {notifications.length === 0 ? (
                    <div className="p-8 text-center opacity-40">
                        <Bell size={32} className="mx-auto mb-3 opacity-50" />
                        <p className="text-sm font-medium">No new notifications</p>
                    </div>
                ) : (
                    <div className="divide-y divide-white/5">
                        {notifications.map((notif) => (
                            <div
                                key={notif.id}
                                onClick={() => onRead(notif.id)}
                                className={`p-4 hover:bg-white/5 transition-colors cursor-pointer group relative ${!notif.read ? 'bg-indigo-500/5' : ''}`}
                            >
                                {!notif.read && (
                                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-500" />
                                )}
                                <div className="flex justify-between items-start mb-1">
                                    <h4 className={`text-sm font-bold ${!notif.read ? 'text-white' : 'opacity-60'}`}>{notif.title}</h4>
                                    <span className="text-[10px] font-mono opacity-40 flex items-center gap-1">
                                        {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>
                                <p className="text-xs opacity-60 line-clamp-2">{notif.message}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="p-2 border-t border-white/5 bg-black/20 text-center">
                <button onClick={onClose} className="w-full py-2 text-xs font-bold opacity-40 hover:opacity-100 transition-opacity">
                    Close Panel
                </button>
            </div>
        </div>
    );
};

export default NotificationPanel;
