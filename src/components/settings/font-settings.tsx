
"use client";

import { Type } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useSettingsContext } from "@/context/settings-context";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

const availableFonts = {
    'font-vazir': 'وزیرمتن (پیش‌فرض)',
};

export function FontSettings() {
    const { settings, updateSettings } = useSettingsContext();

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Type className="w-6 h-6 text-primary"/>فونت برنامه</CardTitle>
                <CardDescription>فونت اصلی متن‌های بازی را انتخاب کنید.</CardDescription>
            </CardHeader>
            <CardContent>
                <RadioGroup 
                    value={settings.font} 
                    onValueChange={(value) => updateSettings(draft => { draft.font = value as keyof typeof availableFonts; })}
                    className="grid grid-cols-1 sm:grid-cols-3 gap-4"
                >
                    {Object.entries(availableFonts).map(([fontClass, fontName]) => (
                        <Label 
                            key={fontClass} 
                            htmlFor={`font-${fontClass}`}
                            className={cn(
                                "flex items-center gap-3 rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer", 
                                settings.font === fontClass && "border-primary ring-2 ring-primary"
                            )}
                        >
                            <RadioGroupItem value={fontClass} id={`font-${fontClass}`} />
                            <span className={cn("text-lg", fontClass)}>{fontName}</span>
                        </Label>
                    ))}
                </RadioGroup>
            </CardContent>
        </Card>
    )
}
