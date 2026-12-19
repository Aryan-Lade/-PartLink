import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiFetch } from '../lib/api';
import { useUiStore } from '../store/ui';
import { HardCard } from '../components/brand/HardCard';
import { MonoLabel } from '../components/brand/MonoLabel';
import { PillButton } from '../components/brand/PillButton';
import { StatChip } from '../components/brand/StatChip';
import { Sticker } from '../components/brand/Sticker';

interface InvItem {
  id: string;
  rawName: string;
  rawPartNo: string | null;
  qty: number | null;
  unit: string;
  priceInr: number | null;
  dataQuality: string;
  lastVerifiedAt: string | null;
}

export function Inventory() {
  const { activeSellerId } = useUiStore();
  const qc = useQueryClient();
  const [tab, setTab] = useState<'STOCK' | 'CHAT' | 'QUICK'>('STOCK');
  const [chatText, setChatText] = useState('mere paas 6205 bearing 12 pieces hai\nB-52 v belt 8 hai, 150 rs each');
  const [parsedChat, setParsedChat] = useState<
    { raw: string; name: string; partNo: string | null; qty: number | null; price: number | null }[]
  >([]);
  const [quickName, setQuickName] = useState('');
  const [quickPartNo, setQuickPartNo] = useState('');
  const [quickQty, setQuickQty] = useState('5');

  const { data: items = [] } = useQuery({
    queryKey: ['inventory', activeSellerId],
    queryFn: () => apiFetch<InvItem[]>(`/inventory?sellerId=${activeSellerId}`),
  });

  const handleChatParse = async () => {
    const res = await apiFetch<{ parsed: typeof parsedChat }>('/inventory/chat-parse', {
      method: 'POST',
      body: JSON.stringify({ text: chatText }),
    });
    setParsedChat(res.parsed);
  };

  const handleChatCommit = async () => {
    await apiFetch('/inventory/chat-commit', {
      method: 'POST',
      body: JSON.stringify({ sellerId: activeSellerId, items: parsedChat }),
    });
    toast.success('Added to stock!');
    setParsedChat([]);
    qc.invalidateQueries({ queryKey: ['inventory', activeSellerId] });
    setTab('STOCK');
  };

  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/inventory/quick-add', {
      method: 'POST',
      body: JSON.stringify({
        sellerId: activeSellerId,
        name: quickName || undefined,
        partNo: quickPartNo || undefined,
        qty: quickQty ? Number(quickQty) : null,
      }),
    });
    toast.success('Part added to stock!');
    setQuickName('');
    setQuickPartNo('');
    qc.invalidateQueries({ queryKey: ['inventory', activeSellerId] });
    setTab('STOCK');
  };

  const verifyItem = async (id: string) => {
    await apiFetch(`/inventory/${id}/verify`, { method: 'POST', body: JSON.stringify({}) });
    toast.success('Stock verified!');
    qc.invalidateQueries({ queryKey: ['inventory', activeSellerId] });
  };

  return (
    <div className="space-y-6 pb-10">
      <div>
        <Sticker>INVENTORY</Sticker>
        <h1 className="font-display font-extrabold text-3xl md:text-5xl mt-3">
          Messy-Data Friendly Stock
        </h1>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['STOCK', 'CHAT', 'QUICK'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-full text-xs font-mono font-bold uppercase border ${
              tab === t ? 'bg-ink text-white border-ink' : 'bg-surface text-ink-soft border-line'
            }`}
          >
            {t === 'STOCK' ? `My Stock (${items.length})` : t === 'CHAT' ? 'WhatsApp / Chat Add' : 'Quick Add'}
          </button>
        ))}
      </div>

      {tab === 'CHAT' && (
        <HardCard tone="lavender" noHover>
          <MonoLabel className="mb-2">PASTE WHATSAPP / HINGLISH STOCK MESSAGE</MonoLabel>
          <textarea
            rows={4}
            value={chatText}
            onChange={(e) => setChatText(e.target.value)}
            className="w-full p-4 rounded-2xl bg-surface border-[1.5px] border-ink text-sm font-mono"
          />
          <div className="mt-4 flex gap-3">
            <PillButton variant="secondary" onClick={handleChatParse}>
              Parse Message
            </PillButton>
            {parsedChat.length > 0 && (
              <PillButton variant="primary" onClick={handleChatCommit}>
                Add {parsedChat.length} items to stock
              </PillButton>
            )}
          </div>
          {parsedChat.length > 0 && (
            <div className="mt-4 space-y-2">
              <MonoLabel>PARTLINK UNDERSTOOD:</MonoLabel>
              {parsedChat.map((p, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-surface border border-line flex flex-wrap gap-2 text-xs">
                  <StatChip>{p.name}</StatChip>
                  {p.partNo && <StatChip checked>Part: {p.partNo}</StatChip>}
                  <StatChip>Qty: {p.qty ?? 'Unknown'}</StatChip>
                  {p.price && <StatChip>₹{p.price}</StatChip>}
                </div>
              ))}
            </div>
          )}
        </HardCard>
      )}

      {tab === 'QUICK' && (
        <HardCard tone="pink" noHover>
          <form onSubmit={handleQuickAdd} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <MonoLabel className="mb-1">PART NAME</MonoLabel>
              <input
                value={quickName}
                onChange={(e) => setQuickName(e.target.value)}
                placeholder="e.g. Deep groove ball bearing"
                className="w-full h-12 px-3 rounded-xl bg-surface border border-ink text-sm"
              />
            </div>
            <div>
              <MonoLabel className="mb-1">PART NUMBER</MonoLabel>
              <input
                value={quickPartNo}
                onChange={(e) => setQuickPartNo(e.target.value)}
                placeholder="e.g. 6205-2RS"
                className="w-full h-12 px-3 rounded-xl bg-surface border border-ink font-mono text-sm"
              />
            </div>
            <div>
              <MonoLabel className="mb-1">QTY (LEAVE BLANK IF UNSURE)</MonoLabel>
              <input
                value={quickQty}
                onChange={(e) => setQuickQty(e.target.value)}
                className="w-full h-12 px-3 rounded-xl bg-surface border border-ink font-mono text-sm"
              />
            </div>
            <div className="md:col-span-3">
              <PillButton type="submit" variant="primary" showArrow>
                Save to Stock
              </PillButton>
            </div>
          </form>
        </HardCard>
      )}

      {tab === 'STOCK' && (
        <HardCard tone="surface" noHover className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-line font-mono text-[11px] uppercase text-muted">
                <th className="py-3 pr-4">Part Name</th>
                <th className="py-3 pr-4">Part No</th>
                <th className="py-3 pr-4">Qty</th>
                <th className="py-3 pr-4">Quality</th>
                <th className="py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it) => (
                <tr key={it.id} className="border-b border-line/60">
                  <td className="py-3 pr-4 font-medium">{it.rawName}</td>
                  <td className="py-3 pr-4 font-mono text-xs">{it.rawPartNo || '—'}</td>
                  <td className="py-3 pr-4 font-mono tabular-nums">
                    {it.qty ?? 'Unknown'} {it.unit}
                  </td>
                  <td className="py-3 pr-4">
                    <StatChip checked={it.dataQuality === 'HIGH'}>{it.dataQuality}</StatChip>
                  </td>
                  <td className="py-3">
                    <button
                      onClick={() => verifyItem(it.id)}
                      className="text-xs font-semibold text-cobalt hover:underline"
                    >
                      Verify now
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </HardCard>
      )}
    </div>
  );
}
