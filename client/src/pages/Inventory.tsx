import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Pencil, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { PART_CONDITIONS, type PartCondition } from '@partlink/shared';
import { apiFetch } from '../lib/api';
import { useAuthStore } from '../store/auth';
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
  condition?: PartCondition;
  dataQuality: string;
  lastVerifiedAt: string | null;
}

export function Inventory() {
  const user = useAuthStore((s) => s.user);
  const { activeSellerId, demoRunning } = useUiStore();
  const sellerId = demoRunning ? activeSellerId : user?.sellerId || activeSellerId;
  const qc = useQueryClient();

  const [tab, setTab] = useState<'STOCK' | 'CHAT' | 'QUICK'>('STOCK');
  const [chatText, setChatText] = useState('mere paas 6205 bearing 12 pieces hai\nB-52 v belt 8 hai, 150 rs each');
  const [parsedChat, setParsedChat] = useState<
    { raw: string; name: string; partNo: string | null; qty: number | null; price: number | null }[]
  >([]);

  const [quickName, setQuickName] = useState('');
  const [quickPartNo, setQuickPartNo] = useState('');
  const [quickQty, setQuickQty] = useState('5');
  const [quickUnit, setQuickUnit] = useState('pcs');
  const [quickPrice, setQuickPrice] = useState('');
  const [quickCondition, setQuickCondition] = useState<PartCondition>('NEW');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editPartNo, setEditPartNo] = useState('');
  const [editQty, setEditQty] = useState('');
  const [editUnit, setEditUnit] = useState('pcs');
  const [editPrice, setEditPrice] = useState('');
  const [editCondition, setEditCondition] = useState<PartCondition>('NEW');

  const { data: items = [] } = useQuery({
    queryKey: ['inventory', sellerId],
    queryFn: () => apiFetch<InvItem[]>(`/inventory?sellerId=${sellerId}`),
    enabled: Boolean(sellerId),
  });

  const handleChatParse = async () => {
    try {
      const res = await apiFetch<{ parsed: typeof parsedChat }>('/inventory/chat-parse', {
        method: 'POST',
        body: JSON.stringify({ text: chatText }),
      });
      setParsedChat(res.parsed);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to parse message');
    }
  };

  const handleChatCommit = async () => {
    try {
      await apiFetch('/inventory/chat-commit', {
        method: 'POST',
        body: JSON.stringify({ sellerId, items: parsedChat }),
      });
      toast.success('Added to stock!');
      setParsedChat([]);
      qc.invalidateQueries({ queryKey: ['inventory', sellerId] });
      setTab('STOCK');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to save items');
    }
  };

  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/inventory/quick-add', {
        method: 'POST',
        body: JSON.stringify({
          sellerId,
          name: quickName.trim() || undefined,
          partNo: quickPartNo.trim() || undefined,
          qty: quickQty !== '' ? Number(quickQty) : null,
          unit: quickUnit,
          priceInr: quickPrice !== '' ? Number(quickPrice) : null,
          condition: quickCondition,
        }),
      });
      toast.success('Product added to stock!');
      setQuickName('');
      setQuickPartNo('');
      setQuickQty('5');
      setQuickPrice('');
      qc.invalidateQueries({ queryKey: ['inventory', sellerId] });
      setTab('STOCK');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to add product');
    }
  };

  const startEdit = (it: InvItem) => {
    setEditingId(it.id);
    setEditName(it.rawName);
    setEditPartNo(it.rawPartNo ?? '');
    setEditQty(it.qty !== null && it.qty !== undefined ? String(it.qty) : '');
    setEditUnit(it.unit || 'pcs');
    setEditPrice(it.priceInr !== null && it.priceInr !== undefined ? String(it.priceInr) : '');
    setEditCondition(it.condition || 'NEW');
  };

  const saveEdit = async (id: string) => {
    try {
      await apiFetch(`/inventory/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          rawName: editName.trim(),
          rawPartNo: editPartNo.trim() || null,
          qty: editQty !== '' ? Number(editQty) : null,
          unit: editUnit.trim() || 'pcs',
          priceInr: editPrice !== '' ? Number(editPrice) : null,
          condition: editCondition,
        }),
      });
      toast.success('Stock updated!');
      setEditingId(null);
      qc.invalidateQueries({ queryKey: ['inventory', sellerId] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to update product');
    }
  };

  const deleteItem = async (id: string) => {
    try {
      await apiFetch(`/inventory/${id}`, { method: 'DELETE' });
      toast.success('Product deleted from stock');
      if (editingId === id) setEditingId(null);
      qc.invalidateQueries({ queryKey: ['inventory', sellerId] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete product');
    }
  };

  const verifyItem = async (id: string) => {
    try {
      await apiFetch(`/inventory/${id}/verify`, { method: 'POST', body: JSON.stringify({}) });
      toast.success('Stock verified!');
      qc.invalidateQueries({ queryKey: ['inventory', sellerId] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to verify stock');
    }
  };

  return (
    <div className="space-y-6 pb-10">
      <div>
        <Sticker>INVENTORY</Sticker>
        <h1 className="font-display font-extrabold text-3xl md:text-5xl mt-3">
          Messy-Data Friendly Stock
        </h1>
        {user?.company && (
          <p className="text-sm text-ink-soft mt-1">
            Store: <span className="font-semibold text-ink">{user.company}</span>
          </p>
        )}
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
                type="number"
                min={0}
                value={quickQty}
                onChange={(e) => setQuickQty(e.target.value)}
                className="w-full h-12 px-3 rounded-xl bg-surface border border-ink font-mono text-sm"
              />
            </div>
            <div>
              <MonoLabel className="mb-1">PRICE (₹)</MonoLabel>
              <input
                type="number"
                min={0}
                value={quickPrice}
                onChange={(e) => setQuickPrice(e.target.value)}
                placeholder="e.g. 340"
                className="w-full h-12 px-3 rounded-xl bg-surface border border-ink font-mono text-sm"
              />
            </div>
            <div>
              <MonoLabel className="mb-1">UNIT</MonoLabel>
              <select
                value={quickUnit}
                onChange={(e) => setQuickUnit(e.target.value)}
                className="w-full h-12 px-3 rounded-xl bg-surface border border-ink text-sm font-semibold"
              >
                <option value="pcs">pcs</option>
                <option value="box">box</option>
                <option value="set">set</option>
                <option value="m">m</option>
              </select>
            </div>
            <div>
              <MonoLabel className="mb-1">CONDITION</MonoLabel>
              <select
                value={quickCondition}
                onChange={(e) => setQuickCondition(e.target.value as PartCondition)}
                className="w-full h-12 px-3 rounded-xl bg-surface border border-ink text-sm font-semibold"
              >
                {PART_CONDITIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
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
          {items.length === 0 ? (
            <div className="py-8 text-center space-y-3">
              <MonoLabel>NO PRODUCTS LISTED YET</MonoLabel>
              <p className="text-sm text-ink-soft">
                Use Quick Add or WhatsApp / Chat Add to list spare parts in your store.
              </p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-line font-mono text-[11px] uppercase text-muted">
                  <th className="py-3 pr-4">Part Name</th>
                  <th className="py-3 pr-4">Part No</th>
                  <th className="py-3 pr-4">Qty</th>
                  <th className="py-3 pr-4">Price</th>
                  <th className="py-3 pr-4">Condition</th>
                  <th className="py-3 pr-4">Quality</th>
                  <th className="py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((it) => {
                  const isEditing = editingId === it.id;
                  return (
                    <tr key={it.id} className="border-b border-line/60 align-middle">
                      <td className="py-3 pr-4 font-medium">
                        {isEditing ? (
                          <input
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="w-full min-w-[160px] h-9 px-2.5 rounded-lg bg-sand border border-ink text-xs"
                          />
                        ) : (
                          it.rawName
                        )}
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs">
                        {isEditing ? (
                          <input
                            value={editPartNo}
                            onChange={(e) => setEditPartNo(e.target.value)}
                            className="w-28 h-9 px-2 rounded-lg bg-sand border border-ink font-mono text-xs"
                          />
                        ) : (
                          it.rawPartNo || '—'
                        )}
                      </td>
                      <td className="py-3 pr-4 font-mono tabular-nums">
                        {isEditing ? (
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              min={0}
                              value={editQty}
                              onChange={(e) => setEditQty(e.target.value)}
                              className="w-16 h-9 px-2 rounded-lg bg-sand border border-ink font-mono text-xs"
                            />
                            <input
                              value={editUnit}
                              onChange={(e) => setEditUnit(e.target.value)}
                              className="w-14 h-9 px-2 rounded-lg bg-sand border border-ink text-xs"
                            />
                          </div>
                        ) : (
                          `${it.qty ?? 'Unknown'} ${it.unit}`
                        )}
                      </td>
                      <td className="py-3 pr-4 font-mono tabular-nums text-xs">
                        {isEditing ? (
                          <input
                            type="number"
                            min={0}
                            value={editPrice}
                            onChange={(e) => setEditPrice(e.target.value)}
                            placeholder="₹"
                            className="w-20 h-9 px-2 rounded-lg bg-sand border border-ink font-mono text-xs"
                          />
                        ) : it.priceInr !== null && it.priceInr !== undefined ? (
                          `₹${it.priceInr}`
                        ) : (
                          'Quote'
                        )}
                      </td>
                      <td className="py-3 pr-4 text-xs">
                        {isEditing ? (
                          <select
                            value={editCondition}
                            onChange={(e) => setEditCondition(e.target.value as PartCondition)}
                            className="h-9 px-2 rounded-lg bg-sand border border-ink text-xs"
                          >
                            {PART_CONDITIONS.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="font-mono text-[11px] uppercase">{it.condition || 'NEW'}</span>
                        )}
                      </td>
                      <td className="py-3 pr-4">
                        <StatChip checked={it.dataQuality === 'HIGH'}>{it.dataQuality}</StatChip>
                      </td>
                      <td className="py-3">
                        {isEditing ? (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => saveEdit(it.id)}
                              aria-label="Save product"
                              className="inline-flex items-center gap-1 px-2.5 h-8 rounded-full bg-orchid text-on-accent text-xs font-semibold"
                            >
                              <Check className="h-3.5 w-3.5" /> Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              aria-label="Cancel edit"
                              className="inline-flex items-center gap-1 px-2.5 h-8 rounded-full border border-line text-xs font-semibold text-ink-soft"
                            >
                              <X className="h-3.5 w-3.5" /> Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => startEdit(it)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-ink hover:text-indigo"
                            >
                              <Pencil className="h-3.5 w-3.5" /> Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => verifyItem(it.id)}
                              className="text-xs font-semibold text-cobalt hover:underline"
                            >
                              Verify
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteItem(it.id)}
                              aria-label={`Delete ${it.rawName}`}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-danger hover:underline"
                            >
                              <Trash2 className="h-3.5 w-3.5" /> Delete
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </HardCard>
      )}
    </div>
  );
}
