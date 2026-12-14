// client/src/components/transactions/SmartEntry.jsx
import { useState } from 'react';
import { Sparkles, Check, X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { aiService } from '@/services/ai.service.js';
import { transactionService } from '@/services/transaction.service.js';
import { useCategories } from '@/hooks/useCategories.js';

const EMPTY_DRAFT = {
  amount: '',
  type: 'EXPENSE',
  categoryId: '',
  description: '',
  date: new Date().toISOString().slice(0, 10),
  merchant: '',
  confidence: 0,
};

export const SmartEntry = ({ onCreated }) => {
  const { categories } = useCategories();

  const [text, setText] = useState('');
  const [parsing, setParsing] = useState(false);
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleParse = async (e) => {
    e?.preventDefault();
    const value = text.trim();
    if (value.length < 3) return;

    setParsing(true);
    try {
      const response = await aiService.parseReceipt(value);
      const parsed = response.data.parsed;

      setDraft({
        ...EMPTY_DRAFT,
        amount: String(parsed.amount ?? ''),
        type: parsed.type ?? 'EXPENSE',
        categoryId: parsed.categoryId ?? '',
        description: parsed.description ?? '',
        merchant: parsed.merchant ?? '',
        date: parsed.date ? parsed.date.slice(0, 10) : EMPTY_DRAFT.date,
        confidence: parsed.confidence ?? 0,
      });

      if (parsed.confidence < 0.5) {
        toast.warning('Low confidence — please double-check the details.');
      }
    } catch (err) {
      toast.error(err.message || 'Could not parse that');
    } finally {
      setParsing(false);
    }
  };

  const handleFieldChange = (field) => (e) =>
    setDraft((prev) => ({ ...prev, [field]: e.target.value }));

  const handleConfirm = async () => {
    if (!draft) return;

    const amount = Number(draft.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      toast.error('Amount must be a positive number');
      return;
    }

    setSaving(true);
    try {
      await transactionService.create({
        amount,
        type: draft.type,
        categoryId: draft.categoryId || null,
        description: draft.description || null,
        merchant: draft.merchant || null,
        date: new Date(draft.date).toISOString(),
        source: 'AI',
        aiConfidence: draft.confidence,
      });

      toast.success('Transaction saved');
      setDraft(null);
      setText('');
      onCreated?.();
    } catch (err) {
      toast.error(err.message || 'Could not save');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setDraft(null);
  };

  const filteredCategories = categories.filter((c) => c.type === draft?.type);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          <CardTitle>Smart entry</CardTitle>
        </div>
        <CardDescription>
          Describe a transaction in plain English — the AI fills in the rest.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <form onSubmit={handleParse} className="flex flex-col gap-2 sm:flex-row">
          <Input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder='e.g. "Spent $12 on coffee at Starbucks yesterday"'
            disabled={parsing || !!draft}
            className="flex-1"
          />
          <Button type="submit" disabled={parsing || !!draft || text.trim().length < 3}>
            {parsing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Parsing…
              </>
            ) : (
              'Parse'
            )}
          </Button>
        </form>

        {draft && (
          <div className="space-y-4 rounded-lg border bg-muted/40 p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">Confirm the details</p>
              <Badge variant={draft.confidence >= 0.8 ? 'default' : 'secondary'}>
                {Math.round(draft.confidence * 100)}% confident
              </Badge>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="se-amount">Amount</Label>
                <Input
                  id="se-amount"
                  type="number"
                  step="0.01"
                  min="0"
                  value={draft.amount}
                  onChange={handleFieldChange('amount')}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="se-type">Type</Label>
                <select
                  id="se-type"
                  value={draft.type}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, type: e.target.value, categoryId: '' }))
                  }
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <option value="EXPENSE">Expense</option>
                  <option value="INCOME">Income</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="se-category">Category</Label>
                <select
                  id="se-category"
                  value={draft.categoryId}
                  onChange={handleFieldChange('categoryId')}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <option value="">Uncategorized</option>
                  {filteredCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="se-date">Date</Label>
                <Input
                  id="se-date"
                  type="date"
                  value={draft.date}
                  onChange={handleFieldChange('date')}
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="se-description">Description</Label>
                <Input
                  id="se-description"
                  value={draft.description}
                  onChange={handleFieldChange('description')}
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="se-merchant">Merchant (optional)</Label>
                <Input
                  id="se-merchant"
                  value={draft.merchant}
                  onChange={handleFieldChange('merchant')}
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2">
              <Button variant="ghost" onClick={handleCancel} disabled={saving}>
                <X className="mr-2 h-4 w-4" />
                Cancel
              </Button>
              <Button onClick={handleConfirm} disabled={saving}>
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving…
                  </>
                ) : (
                  <>
                    <Check className="mr-2 h-4 w-4" />
                    Save transaction
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};