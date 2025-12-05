
"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Trash2, Plus, Key, CheckCircle, AlertTriangle, Wand, CircleDashed } from 'lucide-react';
import type { ApiKey } from '@/lib/types';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useSettingsContext } from "@/context/settings-context";
import { AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion';
import { runFlow } from '@/lib/ai-actions';
import { useToast } from '@/hooks/use-toast';

export function GeminiApiKeys() {
  const { settings, updateSettings } = useSettingsContext();
  const { toast } = useToast();
  const [newKey, setNewKey] = useState('');
  const [isTesting, setIsTesting] = useState<string | null>(null); // Holds ID of key being tested

  const handleAddKey = () => {
    if (newKey.trim()) {
      updateSettings(draft => {
        draft.geminiApiKeys.push({
          id: crypto.randomUUID(),
          name: `کلید ${draft.geminiApiKeys.length + 1}`,
          value: newKey.trim(),
          enabled: true,
          status: 'unchecked',
        });
      });
      setNewKey('');
    }
  };

  const handleRemoveKey = (id: string) => {
    updateSettings(draft => {
      draft.geminiApiKeys = draft.geminiApiKeys.filter(k => k.id !== id);
    });
  };

  const handleUpdateKey = (id: string, value: string) => {
    updateSettings(draft => {
      const key = draft.geminiApiKeys.find(k => k.id === id);
      if (key) {
        key.value = value;
        key.status = 'unchecked';
      }
    });
  };

  const handleToggleEnable = (id: string) => {
    updateSettings(draft => {
      const key = draft.geminiApiKeys.find(k => k.id === id);
      if (key) key.enabled = !key.enabled;
    });
  }

  const handleTestKey = async (key: ApiKey) => {
    setIsTesting(key.id);
    try {
        const result = await runFlow<{apiKey: string}, {status: 'valid' | 'invalid', message: string}>('testApiKey', { apiKey: key.value });
        updateSettings(draft => {
            const foundKey = draft.geminiApiKeys.find(k => k.id === key.id);
            if (foundKey) {
                foundKey.status = result.status;
            }
        });
        toast({
            title: result.status === 'valid' ? 'موفقیت‌آمیز' : 'ناموفق',
            description: result.message,
            variant: result.status === 'valid' ? 'default' : 'destructive',
        });
    } catch(error: any) {
        toast({
            title: 'خطا در تست کلید',
            description: error.message || "یک خطای ناشناخته رخ داد.",
            variant: 'destructive'
        })
    } finally {
        setIsTesting(null);
    }
  };

  const getStatusIcon = (status: ApiKey['status']) => {
    switch (status) {
      case 'valid': return <CheckCircle className="text-green-500" />;
      case 'invalid': return <AlertTriangle className="text-destructive" />;
      default: return <CircleDashed className="text-muted-foreground" />;
    }
  }

  return (
    <AccordionItem value="gemini">
      <AccordionTrigger className="text-lg font-semibold flex items-center gap-3">
        <Wand className="w-5 h-5 text-blue-500" />
        Google Gemini
      </AccordionTrigger>
      <AccordionContent className="pt-4 space-y-6">
        <div className="text-sm text-muted-foreground">
            موتور اصلی تولید داستان. می‌توانید چندین کلید برای چرخش خودکار اضافه کنید.
        </div>
        <div className="space-y-4">
          <TooltipProvider>
            {settings.geminiApiKeys.map(key => (
              <div key={key.id} className="flex items-center gap-2">
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button size="icon" variant="ghost" className="text-muted-foreground">
                            {isTesting === key.id ? <Loader2 className="animate-spin" /> : getStatusIcon(key.status)}
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent><p>وضعیت: {key.status}</p></TooltipContent>
                </Tooltip>
                <Input
                  type="password"
                  value={key.value}
                  onChange={e => handleUpdateKey(key.id, e.target.value)}
                  placeholder="AIza..."
                  className="font-mono flex-grow"
                />
                <Button onClick={() => handleTestKey(key)} disabled={!!isTesting}>
                  تست
                </Button>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      size="icon"
                      variant={key.enabled ? "default" : "outline"}
                      onClick={() => handleToggleEnable(key.id)}
                    >
                      {key.enabled ? 'فعال' : 'غیرفعال'}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{key.enabled ? "این کلید در حال استفاده است." : "این کلید استفاده نمی‌شود."}</p>
                  </TooltipContent>
                </Tooltip>
                <Button size="icon" variant="destructive" onClick={() => handleRemoveKey(key.id)}>
                  <Trash2 />
                </Button>
              </div>
            ))}
          </TooltipProvider>
        </div>

        <div className="flex gap-2">
          <Input
            value={newKey}
            onChange={e => setNewKey(e.target.value)}
            placeholder="یک کلید API جدید اضافه کنید"
            onKeyDown={(e) => e.key === 'Enter' && handleAddKey()}
          />
          <Button onClick={handleAddKey}><Plus className="ml-1"/> افزودن</Button>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}
