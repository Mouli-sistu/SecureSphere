import { useState, useEffect, useCallback } from 'react';
import { UserProfile } from '../types';

export interface Notification {
    id: string;
    title: string;
    message: string;
    type: 'info' | 'success' | 'warning' | 'error';
    timestamp: string;
    read: boolean;
}

export const useNotifications = (user: UserProfile | null) => {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

    // Notifications are session-scoped ephemeral data — no persistent storage needed
    useEffect(() => {
        if (!user) return;
        setNotifications([]);
    }, [user?.id]);

    const saveToStorage = (newNotifications: Notification[]) => {
        // No-op: notifications are session-scoped
    };

    const createNotification = useCallback((title: string, message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
        const newNotification: Notification = {
            id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            title,
            message,
            type,
            timestamp: new Date().toISOString(),
            read: false,
        };

        setNotifications(prev => {
            const updated = [newNotification, ...prev];
            saveToStorage(updated);
            return updated;
        });

        // Trigger Toast immediately
        setToast({ message: title, type: type === 'warning' ? 'error' : type === 'error' ? 'error' : 'success' });

        // Auto clear toast
        setTimeout(() => setToast(null), 3000);
    }, [user]);

    const markAsRead = useCallback((id: string) => {
        setNotifications(prev => {
            const updated = prev.map(n => n.id === id ? { ...n, read: true } : n);
            saveToStorage(updated);
            return updated;
        });
    }, [user]);

    const markAllAsRead = useCallback(() => {
        setNotifications(prev => {
            const updated = prev.map(n => ({ ...n, read: true }));
            saveToStorage(updated);
            return updated;
        });
    }, [user]);

    const unreadCount = notifications.filter(n => !n.read).length;

    return {
        notifications,
        unreadCount,
        createNotification,
        markAsRead,
        markAllAsRead,
        toast
    };
};
