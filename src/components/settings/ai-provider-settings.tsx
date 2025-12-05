
"use client";

import { BrainCircuit } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Accordion } from "../ui/accordion";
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
                <Accordion type="single" collapsible className="w-full" defaultValue="gemini">
                    <GeminiApiKeys />
                    <LocalLlmSettings />
                </Accordion>
            </CardContent>
        </Card>
    )
}
