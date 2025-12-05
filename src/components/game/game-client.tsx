
"use client";

import { useState, useEffect } from "react";
import { StoryDisplay } from "@/components/game/story-display";
import { InteractionPanel } from "@/components/game/interaction-panel";
import { Sidebar } from "@/components/sidebar";
import { Button } from "@/components/ui/button";
import { Loader2, AlertTriangle, LogOut, FilePlus, PanelLeftOpen } from "lucide-react";
import { GameDirectorChat } from "./game-director-chat";
import { WelcomeGuide } from "./welcome-guide";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { useGameContext } from "@/context/game-context";
import { useSettingsContext } from "@/context/settings-context";

export function GameClient() {
    const { 
        gameState, 
        handleAction, 
        resetGame,
        currentImage,
        isImageLoading,
    } = useGameContext();
    const { settings, updateSettings } = useSettingsContext();

    const [isDirectorChatOpen, setIsDirectorChatOpen] = useState(false);
    const [isWelcomeGuideVisible, setIsWelcomeGuideVisible] = useState(false);

    useEffect(() => {
        // Show guide on first turn of a new game only if the setting is enabled
        if (gameState && gameState.worldState.day === 1 && gameState.story.length <= 2 && settings.showWelcomeGuide) {
            setIsWelcomeGuideVisible(true);
        } else {
            setIsWelcomeGuideVisible(false);
        }
    }, [gameState, settings.showWelcomeGuide]);

    const handleCloseWelcomeGuide = (dontShowAgain: boolean) => {
        setIsWelcomeGuideVisible(false);
        if (dontShowAgain) {
            updateSettings(draft => {
                draft.showWelcomeGuide = false;
            });
        }
    }
  
    if (!gameState) {
        return (
             <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground p-4">
                <Loader2 className="w-16 h-16 text-primary animate-spin" />
                <p className="mt-4 text-muted-foreground">در حال آماده سازی بازی...</p>
            </div>
        )
    }

    if (gameState.isGameOver) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground p-4 text-center">
                <AlertTriangle className="w-24 h-24 text-destructive mb-4" />
                <h1 className="text-6xl font-headline text-destructive mb-2">بازی تمام شد</h1>
                <p className="text-xl text-muted-foreground mb-8 max-w-2xl">{gameState.story[gameState.story.length-1]}</p>
                <Button size="lg" onClick={resetGame}>
                    <FilePlus className="ml-2" /> شروع یک افسانه جدید
                </Button>
            </div>
        );
    }
  
  return (
        <TooltipProvider>
            <GameDirectorChat 
                isOpen={isDirectorChatOpen}
                onClose={() => setIsDirectorChatOpen(false)}
            />
            <div className="lg:grid lg:grid-cols-[1fr_400px] xl:grid-cols-[1fr_450px] w-full h-dvh overflow-hidden">
                {/* Main Content Area */}
                <main className="flex flex-col h-full bg-background overflow-hidden">
                    {/* Header */}
                    <header className="flex justify-between items-center p-2 sm:p-4 border-b flex-shrink-0">
                        <h1 className="text-4xl font-headline text-primary tracking-widest uppercase">داستان</h1>
                        <div className="flex items-center gap-2">
                          <div className="lg:hidden">
                            <Sheet>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <SheetTrigger asChild>
                                    <Button size="icon" variant="ghost"><PanelLeftOpen /></Button>
                                  </SheetTrigger>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>باز کردن منو</p>
                                </TooltipContent>
                              </Tooltip>
                              <SheetContent side="left" className="p-0 pt-10 bg-transparent border-none w-[350px]">
                                <SheetHeader>
                                  <SheetTitle className="sr-only">منوی بازی</SheetTitle>
                                  <SheetDescription className="sr-only">
                                    در پنل‌های بازی مانند علائم حیاتی، موجودی و نقشه پیمایش کنید.
                                  </SheetDescription>
                                </SheetHeader>
                                <Sidebar />
                              </SheetContent>
                            </Sheet>
                          </div>
                          <AlertDialog>
                              <Tooltip>
                                  <TooltipTrigger asChild>
                                  <AlertDialogTrigger asChild>
                                      <Button size="icon" variant="ghost"><LogOut/></Button>
                                  </AlertDialogTrigger>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                  <p>خروج به منوی اصلی</p>
                                  </TooltipContent>
                              </Tooltip>
                              <AlertDialogContent>
                              <AlertDialogHeader>
                                  <AlertDialogTitle>بازگشت به منوی اصلی؟</AlertDialogTitle>
                                  <AlertDialogDescription>
                                  پیشرفت شما به صورت خودکار ذخیره شده است. آیا می‌خواهید به منوی اصلی بازگردید؟
                                  </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                  <AlertDialogCancel>لغو</AlertDialogCancel>
                                  <AlertDialogAction onClick={resetGame}>
                                  خروج
                                  </AlertDialogAction>
                              </AlertDialogFooter>
                              </AlertDialogContent>
                          </AlertDialog>
                        </div>
                    </header>

                    {/* Story Display - takes up remaining space and scrolls */}
                    <div className="flex-grow overflow-y-auto relative">
                        {isWelcomeGuideVisible && <WelcomeGuide onClose={handleCloseWelcomeGuide} />}
                        <div className="relative h-full">
                            <StoryDisplay 
                                storySegments={gameState.story} 
                                image={currentImage}
                                isImageLoading={isImageLoading}
                            />
                            {gameState.isLoading && !isImageLoading && (
                                <div className="absolute inset-0 bg-black/70 flex items-center justify-center z-20">
                                    <Loader2 className="w-16 h-16 text-primary animate-spin" />
                                </div>
                            )}
                        </div>
                    </div>
                    
                    {/* Interaction Panel - fixed at the bottom */}
                    <div className="p-2 sm:p-4 border-t bg-card/50 flex-shrink-0">
                        <InteractionPanel 
                            choices={gameState.choices} 
                            onAction={handleAction} 
                            isLoading={gameState.isLoading}
                            onDirectorChat={() => setIsDirectorChatOpen(true)}
                        />
                    </div>
                </main>

                {/* Sidebar - Hidden on small screens */}
                <aside className="hidden lg:block h-full bg-background/50 backdrop-blur-md p-4 border-l">
                    <Sidebar />
                </aside>
            </div>
        </TooltipProvider>
    );
}
