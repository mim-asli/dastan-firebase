
"use client";

import { BrainCircuit, Cpu, Cloud, Layers, Link2, HardDrive } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";


export function ModelGuidance() {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><BrainCircuit className="w-6 h-6 text-primary"/>راهنمای انتخاب و استفاده از مدل</CardTitle>
                <CardDescription>
                    توصیه‌هایی برای به دست آوردن بهترین تجربه داستانی با توجه به منابع سیستم شما.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Accordion type="single" collapsible className="w-full">
                    <AccordionItem value="item-1">
                        <AccordionTrigger>
                            <div className="flex items-center gap-3">
                                <div className="flex items-center gap-2 text-blue-400"><Cloud/> ابری</div> 
                                <span className="text-muted-foreground">در مقابل</span> 
                                <div className="flex items-center gap-2 text-green-400"><Cpu/> محلی</div>
                            </div>
                        </AccordionTrigger>
                        <AccordionContent className="space-y-2 text-muted-foreground text-sm leading-relaxed pr-2">
                           <p><strong className="text-blue-400">مدل‌های ابری (مانند Gemini):</strong> نیازی به سخت‌افزار قوی ندارند و معمولاً کیفیت بالایی ارائه می‌دهند. تنها نقطه ضعف آن‌ها نیاز به کلید API و اتصال به اینترنت است.</p>
                           <p><strong className="text-green-400">مدل‌های محلی (Local):</strong> روی کامپیوتر شما اجرا می‌شوند، رایگان هستند و به اینترنت نیاز ندارند. اما به سخت‌افزار قوی (RAM و کارت گرافیک) نیازمندند و ممکن است سرعت کمتری داشته باشند.</p>
                           <p><strong>توصیه:</strong> اگر سیستم قدرتمندی دارید، مدل‌های محلی گزینه‌ای عالی هستند. در غیر این صورت، استفاده از کلید API Gemini تجربه روان‌تری را فراهم می‌کند.</p>
                        </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="item-2">
                        <AccordionTrigger>
                           <div className="flex items-center gap-3"><Layers/>چگونه بهترین مدل محلی را انتخاب کنیم؟</div>
                        </AccordionTrigger>
                        <AccordionContent className="space-y-2 text-muted-foreground text-sm leading-relaxed pr-2">
                           <p>انتخاب مدل محلی یک <strong className="text-foreground">بده بستان</strong> بین کیفیت، سرعت و مصرف منابع است.</p>
                           <ul className="list-disc list-inside space-y-1">
                               <li><strong className="text-foreground">مدل‌های بزرگ (13B+ پارامتر):</strong> داستان‌های بسیار خلاقانه و پیچیده‌ای تولید می‌کنند اما به RAM بسیار زیادی نیاز دارند و کندتر هستند. (مانند مدلی که شما دانلود کردید)</li>
                               <li><strong className="text-foreground">مدل‌های متوسط (7B-8B پارامتر):</strong> این مدل‌ها <strong className="text-primary">نقطه شروع عالی</strong> هستند. تعادل بی‌نظیری بین کیفیت و سرعت ارائه می‌دهند. مدل‌هایی مانند <span className="font-mono text-xs">Llama-3-8B</span> یا <span className="font-mono text-xs">Phi-3-mini</span> گزینه‌های فوق‌العاده‌ای هستند.</li>
                               <li><strong className="text-foreground">مدل‌های کوچک (زیر 7B):</strong> بسیار سریع هستند و منابع کمی مصرف می‌کنند، اما ممکن است در داستان‌سرایی‌های پیچیده دچار مشکل شوند.</li>
                           </ul>
                        </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="item-3">
                        <AccordionTrigger>
                            <div className="flex items-center gap-3"><HardDrive/>کوانتیزیشن (Quantization) چیست؟</div>
                        </AccordionTrigger>
                        <AccordionContent className="space-y-2 text-muted-foreground text-sm leading-relaxed pr-2">
                            <p>کوانتیزیشن مهم‌ترین تکنیک برای کاهش مصرف منابع مدل‌های محلی است. این فرآیند، حجم مدل و میزان مصرف RAM/VRAM را به شدت کاهش می‌دهد، در حالی که افت کیفیت آن بسیار ناچیز است.</p>
                            <p><strong>توصیه عملی:</strong> هنگام دانلود مدل از ابزارهایی مانند Ollama یا Hugging Face، به دنبال نسخه‌های کوانتیزه شده با پسوندهایی مانند <strong className="text-primary font-mono text-xs">Q4_K_M</strong> یا <strong className="text-primary font-mono text-xs">Q5_K_M</strong> بگردید. این نسخه‌ها بهترین تعادل بین اندازه و کیفیت را دارند.</p>
                        </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="item-4">
                        <AccordionTrigger>
                            <div className="flex items-center gap-3"><Link2/>دریافت آدرس Endpoint از ابزارها</div>
                        </AccordionTrigger>
                        <AccordionContent className="space-y-2 text-muted-foreground text-sm leading-relaxed pr-2">
                            <p>ابزارهایی که مدل‌های محلی را اجرا می‌کنند، یک سرور روی کامپیوتر شما ایجاد می‌کنند. شما باید آدرس این سرور را در بخش "هوش مصنوعی محلی" وارد کنید.</p>
                             <ul className="list-disc list-inside space-y-1">
                               <li><strong className="text-foreground">برای LM Studio:</strong> پس از اجرای مدل و فعال کردن سرور، آدرس معمولاً چیزی شبیه <code className="font-mono text-xs bg-muted p-1 rounded">http://localhost:1234/v1/chat/completions</code> است.</li>
                               <li><strong className="text-foreground">برای Ollama:</strong> آدرس پیش‌فرض معمولاً <code className="font-mono text-xs bg-muted p-1 rounded">http://localhost:11434/v1/chat/completions</code> است.</li>
                           </ul>
                           <p>این آدرس را از کنسول یا رابط کاربری ابزار خود کپی کرده و در فیلد مربوطه در تنظیمات این برنامه قرار دهید.</p>
                        </AccordionContent>
                    </AccordionItem>
                </Accordion>
            </CardContent>
        </Card>
    )
}
