
"use client";

import { useState } from 'react';
import { Cpu, Loader2, CheckCircle, XCircle, HelpCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Button } from '@/components/ui/button';
import { useSettingsContext } from "@/context/settings-context";
import { testDeepseekApiKey } from '@/ai/flows/test-deepseek-api-key-flow';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useToast } from '@/hooks/use-toast';

type TestStatus = 'unchecked' | 'valid' | 'invalid' | 'testing';

export function DeepseekSettings() {
    const { settings, updateSettings } = useSettingsContext();
    const [status, setStatus] = useState<TestStatus>('unchecked');
    const { toast } = useToast();

    const handleTest = async () => {
        if (!settings.deepseek.apiKey || !settings.deepseek.endpoint) {
            toast({
                variant: "destructive",
                title: "اطلاعات ناقص",
                description: "لطفاً کلید API و آدرس Endpoint را وارد کنید.",
            });
            return;
        }

        setStatus('testing');
        try {
            const result = await testDeepseekApiKey({
                apiKey: settings.deepseek.apiKey,
                endpoint: settings.deepseek.endpoint,
            });
            setStatus(result.status);
            if (result.status === 'invalid') {
                toast({
                    variant: "destructive",
                    title: "تست ناموفق بود",
                    description: result.error || "کلید API یا آدرس Endpoint نامعتبر است.",
                });
            }
        } catch (error: any) {
            console.error("Failed to test Deepseek API key:", error);
            setStatus('invalid');
            toast({
                variant: "destructive",
                title: "خطای تست",
                description: error.message || "یک خطای ناشناخته در هنگام تست رخ داد.",
            });
        }
    }

    const getStatusIcon = () => {
        switch (status) {
            case 'valid': return <CheckCircle className="text-green-500" />;
            case 'invalid': return <XCircle className="text-destructive" />;
            case 'testing': return <Loader2 className="animate-spin" />;
            default: return <HelpCircle className="text-muted-foreground" />;
        }
    };
     const getStatusTooltip = () => {
        switch (status) {
            case 'valid': return "اتصال موفق بود";
            case 'invalid': return "اتصال ناموفق بود. کلید یا آدرس را بررسی کنید.";
            case 'testing': return "در حال تست...";
            default: return "وضعیت بررسی نشده";
        }
    }


    return (
        <TooltipProvider>
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Cpu className="w-6 h-6 text-primary"/>هوش مصنوعی DeepSeek (اختیاری)</CardTitle>
                    <CardDescription>از مدل‌های زبان DeepSeek به عنوان جایگزین یا پشتیبان استفاده کنید. آدرس Endpoint معمولاً به `/v1/chat/completions` ختم می‌شود.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                        <Label htmlFor="ds-enabled">فعال‌سازی DeepSeek</Label>
                        <Switch id="ds-enabled" checked={settings.deepseek.enabled} onCheckedChange={(checked) => updateSettings(draft => {draft.deepseek.enabled = checked})} />
                    </div>
                    {settings.deepseek.enabled && (
                        <>
                            <div className="grid sm:grid-cols-3 gap-2 items-center">
                                <Label htmlFor="ds-api-key" className="sm:col-span-1">کلید API</Label>
                                <Input id="ds-api-key" type="password" placeholder="کلید API DeepSeek" className="sm:col-span-2" value={settings.deepseek.apiKey} onChange={(e) => updateSettings(draft => {draft.deepseek.apiKey = e.target.value; setStatus('unchecked');})} />
                            </div>
                            <div className="grid sm:grid-cols-3 gap-2 items-center">
                                <Label htmlFor="ds-endpoint" className="sm:col-span-1">آدرس Endpoint</Label>
                                <Input id="ds-endpoint" placeholder="https://api.deepseek.com/v1/chat/completions" className="sm:col-span-2" value={settings.deepseek.endpoint} onChange={(e) => updateSettings(draft => {draft.deepseek.endpoint = e.target.value; setStatus('unchecked');})} />
                            </div>
                            <div className="flex items-center justify-between">
                                <Label htmlFor="ds-prioritize">اولویت‌بندی DeepSeek</Label>
                                <Switch id="ds-prioritize" checked={settings.deepseek.prioritize} onCheckedChange={(checked) => updateSettings(draft => {draft.deepseek.prioritize = checked})} />
                            </div>
                            <div className="flex items-center justify-end gap-2">
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <div className="p-2">{getStatusIcon()}</div>
                                    </TooltipTrigger>
                                    <TooltipContent><p>{getStatusTooltip()}</p></TooltipContent>
                                </Tooltip>
                                <Button onClick={handleTest} variant="secondary" disabled={status === 'testing'}>تست اتصال</Button>
                            </div>
                        </>
                    )}
                </CardContent>
            </Card>
        </TooltipProvider>
    );
}
