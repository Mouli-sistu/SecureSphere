import { useState, useEffect } from 'react';
import { FileMetadata, UserProfile, ActivityLog } from '../types';

export const useDashboardData = () => {
    const [stats, setStats] = useState({
        totalFiles: 0,
        totalUsers: 0,
        storageUsed: 0,
        securityHealth: 100,
        activeMembers: [] as UserProfile[]
    });
    const [chartData, setChartData] = useState<any[]>([]);
    const [recentLogs, setRecentLogs] = useState<ActivityLog[]>([]);

    useEffect(() => {
        const loadData = async () => {
            try {
                // 1. Load Data from MongoDB APIs
                const [filesRes, usersRes, logsRes] = await Promise.all([
                    fetch('/api/files'),
                    fetch('/api/users'),
                    fetch('/api/logs')
                ]);

                const files: FileMetadata[] = filesRes.ok ? await filesRes.json() : [];
                const users: UserProfile[] = usersRes.ok ? await usersRes.json() : [];
                const logs: ActivityLog[] = logsRes.ok ? await logsRes.json() : [];

                // 2. Compute Aggregates
                const totalSize = files.reduce((acc, f) => acc + f.size, 0);

                // Security Health: Start at 100, deduct for high severity logs in last 24h
                const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
                const recentThreats = logs.filter(l => l.severity === 'high' && l.timestamp > oneDayAgo).length;
                const health = Math.max(0, 100 - (recentThreats * 10));

                // 3. Prepare Chart Data (Last 7 Days)
                const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
                const last7Days = Array.from({ length: 7 }, (_, i) => {
                    const d = new Date();
                    d.setDate(d.getDate() - (6 - i));
                    return d;
                });

                const newChartData = last7Days.map(date => {
                    const dayStr = date.toISOString().split('T')[0];
                    const dayLogs = logs.filter(l => l.timestamp.startsWith(dayStr));

                    return {
                        name: days[date.getDay()],
                        downloads: dayLogs.filter(l => l.action === 'DOWNLOAD').length,
                        uploads: dayLogs.filter(l => l.action === 'UPLOAD').length,
                        shares: dayLogs.filter(l => l.action.includes('SHARE')).length
                    };
                });

                setStats({
                    totalFiles: files.length,
                    totalUsers: users.length,
                    storageUsed: totalSize,
                    securityHealth: health,
                    activeMembers: users.slice(0, 5)
                });

                setChartData(newChartData);
                setRecentLogs(logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 5));
            } catch (error) {
                console.error("Failed to load dashboard data", error);
            }
        };

        loadData();
        const interval = setInterval(loadData, 5000); // Poll every 5s

        return () => clearInterval(interval);
    }, []);

    const formatBytes = (bytes: number) => {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    return { stats, chartData, recentLogs, formatBytes };
};
