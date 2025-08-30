
"use client";

import { Cpu } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { useSettingsContext } from "@/context/settings-context";

export function DeepseekSettings() {
    const { settings, updateSettings } = useSettingsContext();

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Cpu className="w-6 h-6 text-primary"/>هوش مصنوعی DeepSeek (اختیاری)</CardTitle>
                <CardDescription>از مدل‌های زبان DeepSeek به عنوان جایگزین یا پشتیبان استفاده کنید.</CardDescription>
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
                            <Input id="ds-api-key" type="password" placeholder="کلید API DeepSeek" className="sm:col-span-2" value={settings.deepseek.apiKey} onChange={(e) => updateSettings(draft => {draft.deepseek.apiKey = e.target.value})} />
                        </div>
                        <div className="grid sm:grid-cols-3 gap-2 items-center">
                            <Label htmlFor="ds-model-id" className="sm:col-span-1">شناسه مدل</Label>
                            <Input id="ds-model-id" placeholder="deepseek-chat" className="sm:col-span-2" value={settings.deepseek.modelId} onChange={(e) => updateSettings(draft => {draft.deepseek.modelId = e.target.value})} />
                        </div>
                        <div className="grid sm:grid-cols-3 gap-2 items-center">
                            <Label htmlFor="ds-endpoint" className="sm:col-span-1">آدرس Endpoint</Label>
                            <Input id="ds-endpoint" placeholder="https://api.deepseek.com/chat/completions" className="sm:col-span-2" value={settings.deepseek.endpoint} onChange={(e) => updateSettings(draft => {draft.deepseek.endpoint = e.target.value})} />
                        </div>
                        <div className="flex items-center justify-between">
                            <Label htmlFor="ds-prioritize">اولویت‌بندی DeepSeek</Label>
                            <Switch id="ds-prioritize" checked={settings.deepseek.prioritize} onCheckedChange={(checked) => updateSettings(draft => {draft.deepseek.prioritize = checked})} />
                        </div>
                    </>
                )}
            </CardContent>
        </Card>
    );
}
