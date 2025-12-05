
"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Loader2, Server, CheckCircle, AlertTriangle, CircleDashed } from 'lucide-react';
import type { LocalLlmSettings as LocalLlmSettingsType } from '@/lib/types';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useSettingsContext } from "@/context/settings-context";
import { AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion';
import { useToast } from '@/hooks/use-toast';
import { runFlow } from '@/lib/ai-actions';

export function LocalLlmSettings() {
  const { settings, updateSettings } = useSettingsContext();
  const [isTesting, setIsTesting] = useState(false);
  const [testStatus, setTestStatus] = useState<'unchecked' | 'valid' | 'invalid'>('unchecked');
  const { toast } = useToast();

  const handleUpdate = (updates: Partial<LocalLlmSettingsType>) => {
    updateSettings(draft => {
      draft.localLlm = { ...draft.localLlm, ...updates };
      setTestStatus('unchecked');
    });
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestStatus('unchecked');
    try {
        const result = await runFlow<{endpoint: string}, {status: 'valid' | 'invalid', message: string}>('testLocalLlm', { endpoint: settings.localLlm.endpoint });
        setTestStatus(result.status);
        toast({
            title: result.status === 'valid' ? 'موفقیت‌آمیز' : 'ناموفق',
            description: result.message,
            variant: result.status === 'valid' ? 'default' : 'destructive',
        });
    } catch(error: any) {
        setTestStatus('invalid');
        toast({
            title: 'خطا در تست اتصال',
            description: error.message || "یک خطای ناشناخته رخ داد.",
            variant: 'destructive'
        })
    } finally {
        setIsTesting(false);
    }
  }

  const getStatusIcon = () => {
    switch (testStatus) {
      case 'valid': return <CheckCircle className="text-green-500" />;
      case 'invalid': return <AlertTriangle className="text-destructive" />;
      default: return <CircleDashed className="text-muted-foreground" />;
    }
  }

  return (
    <AccordionItem value="local-llm">
      <AccordionTrigger className="text-lg font-semibold flex items-center gap-3">
        <Server className="w-5 h-5 text-green-500" />
        مدل زبان محلی (Local LLM)
      </AccordionTrigger>
      <AccordionContent className="pt-4 space-y-6">
        <div className="text-sm text-muted-foreground">
          از یک مدل زبان بزرگ که روی کامپیوتر خودتان اجرا می‌شود (با استفاده از ابزارهایی مانند Ollama یا LM Studio) استفاده کنید.
        </div>
        <div className="flex items-center space-x-2 space-x-reverse">
          <Switch
            id="local-llm-enabled"
            checked={settings.localLlm.enabled}
            onCheckedChange={(checked) => handleUpdate({ enabled: checked })}
          />
          <Label htmlFor="local-llm-enabled">فعال‌سازی مدل محلی</Label>
        </div>
        
        <div className="space-y-2">
            <Label htmlFor="local-llm-endpoint">آدرس سرور (Endpoint)</Label>
            <div className="flex items-center gap-2">
              <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                        <Button size="icon" variant="ghost" className="text-muted-foreground">
                            {isTesting ? <Loader2 className="animate-spin" /> : getStatusIcon()}
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent><p>وضعیت: {testStatus}</p></TooltipContent>
                  </Tooltip>
              </TooltipProvider>
              <Input
                  id="local-llm-endpoint"
                  value={settings.localLlm.endpoint}
                  onChange={e => handleUpdate({ endpoint: e.target.value })}
                  placeholder="http://localhost:11434"
                  disabled={!settings.localLlm.enabled}
                  className="font-mono"
                  dir="ltr"
              />
              <Button onClick={handleTestConnection} disabled={!settings.localLlm.enabled || isTesting}>
                  تست اتصال
              </Button>
            </div>
        </div>

        <div className="flex items-center space-x-2 space-x-reverse pt-4 border-t">
          <Switch
            id="local-llm-prioritize"
            checked={settings.localLlm.prioritize}
            onCheckedChange={(checked) => handleUpdate({ prioritize: checked })}
            disabled={!settings.localLlm.enabled}
          />
          <Label htmlFor="local-llm-prioritize">
            اولویت دادن به مدل محلی
          </Label>
        </div>
        <p className="text-xs text-muted-foreground -mt-4">
            اگر این گزینه فعال باشد و مدل محلی در دسترس باشد، همیشه به جای مدل‌های ابری (Gemini) از آن استفاده خواهد شد.
        </p>
      </AccordionContent>
    </AccordionItem>
  );
}
