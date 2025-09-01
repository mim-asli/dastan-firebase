
"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface HelpDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HelpDialog({ isOpen, onClose }: HelpDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-headline">راهنمای بازی داستان</DialogTitle>
          <DialogDescription>
            پاسخ به سوالات متداول در مورد این بازی نقش‌آفرینی مبتنی بر هوش مصنوعی.
          </DialogDescription>
        </DialogHeader>
        <div className="max-h-[70vh] overflow-y-auto pr-4">
            <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="item-1">
                    <AccordionTrigger>«داستان» چیست؟</AccordionTrigger>
                    <AccordionContent className="leading-relaxed">
                    «داستان» یک بازی نقش‌آفرینی متنی (Text-Based RPG) است که توسط هوش مصنوعی (AI) هدایت می‌شود. در این بازی هیچ داستان از پیش نوشته شده‌ای وجود ندارد. هر اقدام شما، هر انتخاب و هر کلمه‌ای که تایپ می‌کنید، داستان را به شکلی منحصر به فرد شکل می‌دهد. هوش مصنوعی در نقش «استاد بازی» یا Game Master (GM)، دنیا را توصیف می‌کند، به اقدامات شما واکنش نشان می‌دهد و چالش‌های جدیدی را پیش روی شما قرار می‌دهد.
                    </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-2">
                    <AccordionTrigger>چگونه بازی کنم؟</AccordionTrigger>
                    <AccordionContent className="leading-relaxed">
                    بازی کردن ساده است. پس از شروع یک ماجراجویی جدید، هوش مصنوعی صحنه را برای شما توصیف می‌کند و چندین انتخاب پیشنهادی در پایین صفحه به شما ارائه می‌دهد. شما می‌توانید:
                    <br/>
                    - روی یکی از انتخاب‌های پیشنهادی کلیک کنید.
                    <br/>
                    - اقدام سفارشی خود را در کادر متن تایپ کرده و ارسال کنید (مثلاً: «به دنبال سرنخ روی میز می‌گردم»).
                    <br/>
                    - از طریق نوار کناری، وضعیت شخصیت، موجودی، مهارت‌ها و نقشه خود را بررسی کنید.
                    </d>
                    </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-3">
                    <AccordionTrigger>آیا به کلید API نیاز دارم؟</AccordionTrigger>
                    <AccordionContent className="leading-relaxed">
                    نه لزوماً! این بازی طوری طراحی شده که هم با مدل‌های ابری (مانند Google Gemini) و هم با مدل‌های محلی (Local LLMs) کار کند.
                    <br/>
                    <b>- مدل‌های ابری (Gemini):</b> نیاز به کلید API دارند که می‌توانید از صفحه تنظیمات وارد کنید. این مدل‌ها معمولاً کیفیت بالایی دارند و نیازی به سخت‌افزار قوی ندارند.
                    <br/>
                    <b>- مدل‌های محلی (Local):</b> روی کامپیوتر شخصی شما اجرا می‌شوند و نیازی به اینترنت یا کلید API ندارند، اما به سخت‌افزار قوی (RAM و کارت گرافیک) نیازمندند. می‌توانید از ابزارهایی مانند Ollama یا LM Studio برای اجرای آن‌ها استفاده کنید و آدرس سرور محلی را در تنظیمات وارد نمایید.
                    </AccordionContent>
                </AccordionItem>
                 <AccordionItem value="item-4">
                    <AccordionTrigger>تولید تصویر چیست؟</AccordionTrigger>
                    <AccordionContent className="leading-relaxed">
                     اگر این گزینه را در تنظیمات فعال کنید، هوش مصنوعی در لحظات کلیدی داستان (مانند کشف یک مکان جدید، رویارویی با یک دشمن مهم یا یک رویداد حماسی) یک تصویر منحصر به فرد تولید می‌کند تا به غوطه‌وری شما در داستان کمک کند. این قابلیت از مدل‌های تولید تصویر گوگل استفاده می‌کند و ممکن است هزینه‌بر باشد.
                    </AccordionContent>
                </AccordionItem>
                 <AccordionItem value="item-5">
                    <AccordionTrigger>بازی چگونه ذخیره می‌شود؟</AccordionTrigger>
                    <AccordionContent className="leading-relaxed">
                    بازی شما به صورت <b>خودکار</b> پس از هر اقدام در حافظه مرورگر شما ذخیره می‌شود. شما می‌توانید با خیال راحت پنجره را ببندید و بعداً از طریق بخش «بارگذاری ماجراجویی» در منوی اصلی، داستان خود را دقیقاً از همانجایی که رها کرده بودید ادامه دهید. همچنین می‌توانید فایل ذخیره خود را خروجی گرفته و در سیستم دیگری وارد کنید.
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </div>
      </DialogContent>
    </Dialog>
  );
}
