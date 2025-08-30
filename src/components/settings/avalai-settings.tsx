
"use client";

import { useState } from 'react';
import { Cloud, Loader2, CheckCircle, XCircle, HelpCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Button } from '@/components/ui/button';
import { useSettingsContext } from "@/context/settings-context";
import { testAvalaiApiKey } from '@/ai/flows/test-avalai-api-key-flow';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useToast } from '@/hooks/use-toast';

type TestStatus = 'unchecked' | 'valid' | 'invalid' | 'testing';

export function AvalAiSettings() {
    const { settings, updateSettings } = useSettingsContext();
    const [status, setStatus] = useState<TestStatus>('unchecked');
    const { toast } = useToast();

    const handleTest = async () => {
        if (!settings.avalAi.apiKey || !settings.avalAi.endpoint) {
            toast({
                variant: "destructive",
                title: "اطلاعات ناقص",
                description: "لطفاً کلید API و آدرس Endpoint را وارد کنید.",
            });
            return;
        }

        setStatus('testing');
        try {
            const result = await testAvalaiApiKey({
                apiKey: settings.avalAi.apiKey,
                endpoint: settings.avalAi.endpoint,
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
            console.error("Failed to test Aval AI API key:", error);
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
                    <CardTitle className="flex items-center gap-2"><Cloud className="w-6 h-6 text-primary"/>هوش مصنوعی Aval AI (اختیاری)</CardTitle>
                    <CardDescription>از مدل‌های زبان Aval AI به عنوان جایگزین یا پشتیبان استفاده کنید. این یک سرویس ایرانی است.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                        <Label htmlFor="aval-enabled">فعال‌سازی Aval AI</Label>
                        <Switch id="aval-enabled" checked={settings.avalAi.enabled} onCheckedChange={(checked) => updateSettings(draft => {draft.avalAi.enabled = checked})} />
                    </div>
                    {settings.avalAi.enabled && (
                        <>
                            <div className="grid sm:grid-cols-3 gap-2 items-center">
                                <Label htmlFor="aval-api-key" className="sm:col-span-1">کلید API</Label>
                                <Input id="aval-api-key" type="password" placeholder="کلید API Aval AI" className="sm:col-span-2" value={settings.avalAi.apiKey} onChange={(e) => updateSettings(draft => {draft.avalAi.apiKey = e.target.value; setStatus('unchecked');})} />
                            </div>
                            <div className="grid sm:grid-cols-3 gap-2 items-center">
                                <Label htmlFor="aval-endpoint" className="sm:col-span-1">آدرس Endpoint</Label>
                                <Input id="aval-endpoint" placeholder="https://api.avalai.ir/v1/chat/completions" className="sm:col-span-2" value={settings.avalAi.endpoint} onChange={(e) => updateSettings(draft => {draft.avalAi.endpoint = e.target.value; setStatus('unchecked');})} />
                            </div>
                            <div className="flex items-center justify-between">
                                <Label htmlFor="aval-prioritize">اولویت‌بندی Aval AI</Label>
                                <Switch id="aval-prioritize" checked={settings.avalAi.prioritize} onCheckedChange={(checked) => updateSettings(draft => {draft.avalAi.prioritize = checked})} />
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
