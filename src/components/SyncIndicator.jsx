import React, { useEffect, useState } from 'react';
import { getAllPending, clearAllPending } from '../services/idb';
import API from '../services/api';

export default function SyncIndicator() {
  const [pending, setPending] = useState(0);
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    const update = async () => {
      const all = await getAllPending();
      setPending(all.length);
    };
    update();
    const onOnline = () => { setOnline(true); trySync(); update(); };
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => { window.removeEventListener('online', onOnline); window.removeEventListener('offline', onOffline); };
  }, []);

  async function trySync() {
    const all = await getAllPending();
    if (all.length === 0) return;
    // enviar agrupado por tipo
    const attendance = all.filter(i => i.type === 'attendance').map(i => i.payload);
    if (attendance.length > 0) {
      try {
        await API.post('/sync', { type: 'attendance', payload: attendance });
        await clearAllPending();
        setPending(0);
        alert('Sincronización completa.');
      } catch (err) {
        console.error('Sync failed', err);
      }
    }
  }

  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <div style={{ color: online ? 'green' : 'orange' }}>{online ? 'En línea' : 'Offline'}</div>
      <div style={{ color: pending > 0 ? 'var(--warning)' : 'var(--color-muted)' }}>
        Pendientes: {pending}
      </div>
    </div>
  );
}
