
'use client';

import { useEffect, useState } from 'react';

const MigrationTrigger = () => {
    const [status, setStatus] = useState<string>('');
    const [foundItems, setFoundItems] = useState<{ orgs: number, logs: number, profiles: number } | null>(null);

    const performMigration = async (force = false) => {
        // 1. Check if migration already completed
        if (!force && localStorage.getItem('securesphere_migrated_v1') === 'true') {
            console.log('Migration already complete.');
            return;
        }

        console.log('Starting legacy data migration...');
        setStatus('Detecting legacy data...');

        // 2. Gather LocalStorage Data
        const legacyOrgs = localStorage.getItem('mock_org_registrations');
        const legacyOrgs2 = localStorage.getItem('pending_registrations');
        const legacyLogs = localStorage.getItem('mock_global_logs') || localStorage.getItem('mock_logs');

        console.log('Orgs Found:', legacyOrgs ? 'YES' : 'NO', 'Pending Orgs Found:', legacyOrgs2 ? 'YES' : 'NO');
        console.log('Logs Found:', legacyLogs ? 'YES' : 'NO');

        const orgs = JSON.parse(legacyOrgs || legacyOrgs2 || '[]');
        const logs = JSON.parse(legacyLogs || '[]');

        // Collect arbitrary profile data
        const profiles: any[] = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith('profile_')) {
                try {
                    const profile = JSON.parse(localStorage.getItem(key) || '{}');
                    const id = key.replace('profile_', '');
                    profiles.push({ ...profile, id });
                } catch (e) { }
            }
        }

        setFoundItems({ orgs: orgs.length, logs: logs.length, profiles: profiles.length });
        console.log(`Summary: ${orgs.length} orgs, ${logs.length} logs, ${profiles.length} profiles`);

        // 3. Trigger Client Migration API
        if (orgs.length > 0 || logs.length > 0 || profiles.length > 0) {
            setStatus(`Migrating ${orgs.length} Items...`);
            try {
                const res = await fetch('/api/migrate/client', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ orgs, logs, profiles })
                });
                if (!res.ok) throw new Error('Client migration failed');
                console.log('Migration step 1 (Browser Data) success');
            } catch (error) {
                console.error('Client data migration error:', error);
            }
        } else {
            console.log('No LocalStorage items found to migrate.');
            setStatus('No legacy data found in browser. Checking cloud metadata...');
        }

        // 4. Trigger DynamoDB Migration API
        try {
            const res = await fetch('/api/migrate/dynamodb', {
                method: 'POST'
            });
            const data = await res.json();
            console.log('DynamoDB Migration result:', data);
            if (!res.ok) throw new Error('DynamoDB migration failed');
        } catch (error) {
            console.error('DynamoDB migration error:', error);
        }

        // 5. Mark as complete
        localStorage.setItem('securesphere_migrated_v1', 'true');
        console.log('Migration process finished.');
        setStatus('Sync successful. MongoDB is now live.');

        // Reload to reflect changes
        setTimeout(() => {
            window.location.reload();
        }, 3000);
    };

    const handleSeed = async () => {
        setStatus('Seeding database with default mock data...');
        try {
            const res = await fetch('/api/seed', { method: 'POST' });
            if (res.ok) {
                setStatus('Seeding successful! Reloading...');
                localStorage.setItem('securesphere_migrated_v1', 'true');
                setTimeout(() => window.location.reload(), 2000);
            } else {
                setStatus('Seeding failed. Please check console.');
            }
        } catch (error) {
            console.error('Seeding error:', error);
            setStatus('Connection error during seeding.');
        }
    };

    useEffect(() => {
        performMigration();
    }, []);

    if (!status) return null;

    return (
        <div className="fixed bottom-6 right-6 z-[999] p-5 bg-white/10 backdrop-blur-2xl border border-white/20 rounded-3xl shadow-2xl max-w-sm animate-in fade-in slide-in-from-bottom-10 duration-700">
            <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-indigo-500 rounded-full animate-pulse shadow-lg shadow-indigo-500/50" />
                    <p className="text-white text-sm font-bold tracking-tight">{status}</p>
                </div>

                {status.includes('No legacy data found') && (
                    <div className="pt-2 flex flex-col gap-2">
                        <p className="text-white/60 text-xs leading-relaxed">
                            It looks like your browser storage is empty. If this is a new installation, you can populate the database with default demo data.
                        </p>
                        <button
                            onClick={handleSeed}
                            className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black transition-all active:scale-95 shadow-xl shadow-indigo-600/20"
                        >
                            POPULATE DEMO DATA
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MigrationTrigger;
