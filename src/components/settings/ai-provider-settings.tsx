
"use client";

import { BrainCircuit } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GeminiApiKeys } from "./gemini-api-keys";
import { LocalLlmSettings } from "./local-llm-settings";

export function AIProviderSettings() {

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><BrainCircuit className="w-6 h-6 text-primary"/>پیکربندی هوش مصنوعی</CardTitle>
                <CardDescription>
                    موتور هوش مصنوعی بازی را انتخاب و پیکربندی کنید. می‌توانید از مدل‌های ابری (مانند Gemini) یا یک مدل محلی (Local LLM) استفاده کنید.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Tabs defaultValue="gemini" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="gemini">Google Gemini</TabsTrigger>
                        <TabsTrigger value="local-llm">مدل زبان محلی</TabsTrigger>
                    </TabsList>
                    <GeminiApiKeys />
                    <LocalLlmSettings />
                </Tabs>
            </CardContent>
        </Card>
    )
}
