
"use client";

import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Send, ChevronsLeft, Mic, MicOff, AlertCircle } from 'lucide-react';
import { useSpeechRecognition } from '@/hooks/use-speech-recognition';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useToast } from '@/hooks/use-toast';


interface InteractionPanelProps {
  choices: string[];
  onAction: (action: string) => void;
  isLoading: boolean;
}

export function InteractionPanel({ choices, onAction, isLoading }: InteractionPanelProps) {
  const [customInput, setCustomInput] = useState('');
  const { toast } = useToast();
  const {
    isListening,
    transcript,
    startListening,
    stopListening,
    isSupported,
    error,
  } = useSpeechRecognition();

  useEffect(() => {
    if (transcript) {
      setCustomInput(transcript);
    }
  }, [transcript]);

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customInput.trim() && !isLoading) {
      onAction(customInput.trim());
      setCustomInput('');
    }
  };

  const onDirectorChat = () => {
    toast({
        title: "ویژگی غیرفعال شد",
        description: "تمام قابلیت های هوش مصنوعی برای بازسازی حذف شده است.",
    });
  }
  
  return (
    <TooltipProvider>
      <Card className="bg-card/80 backdrop-blur-sm border">
        <CardHeader className="pb-2 pt-4">
          <CardTitle className="font-headline text-2xl tracking-wider">اقدامات</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col flex-grow gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-2">
            {choices?.map((choice, index) => (
              <Button
                key={index}
                variant="outline"
                className="justify-start text-right h-auto whitespace-normal py-2 bg-background/50 hover:bg-background/80"
                onClick={() => onAction(choice)}
                disabled={isLoading}
              >
                <ChevronsLeft className="ml-2 h-4 w-4 shrink-0" />
                {choice}
              </Button>
            ))}
          </div>
          <div className="mt-auto pt-2">
              <form onSubmit={handleCustomSubmit} className="flex gap-2">
                  <Input
                      placeholder={"چه کار می‌کنی؟"}
                      value={customInput}
                      onChange={(e) => setCustomInput(e.target.value)}
                      disabled={isLoading}
                      className="bg-background/50 focus:ring-primary"
                  />
                  {isSupported ? (
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                                type="button"
                                size="icon"
                                onClick={isListening ? stopListening : startListening}
                                disabled={isLoading}
                                variant={isListening ? 'destructive' : 'outline'}
                                className="bg-background/50 hover:bg-background/80"
                            >
                                {isListening ? <MicOff /> : <Mic />}
                                <span className="sr-only">{isListening ? 'توقف ضبط' : 'شروع ضبط'}</span>
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>{isListening ? 'توقف ضبط' : 'ورودی صوتی'}</p>
                        </TooltipContent>
                    </Tooltip>
                  ) : (
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button type="button" size="icon" disabled={true} variant="outline">
                                <MicOff />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>تشخیص گفتار توسط این مرورگر پشتیبانی نمی‌شود.</p>
                        </TooltipContent>
                    </Tooltip>
                  )}
                  <Button type="submit" size="icon" disabled={isLoading} variant="default">
                      <Send />
                  </Button>
              </form>
              {error && (
                <p className="text-xs text-destructive mt-2 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {error}
                </p>
              )}
          </div>
        </CardContent>
      </Card>
    </TooltipProvider>
  );
}
