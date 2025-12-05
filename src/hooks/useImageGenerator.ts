
"use client";

import { useState, useCallback } from 'react';
import { useToast } from "@/hooks/use-toast";
import { runFlow } from '@/lib/ai-actions';
import { useModelSelector } from './use-model-selector';

export function useImageGenerator(imageGenEnabled: boolean) {
    const [currentImage, setCurrentImage] = useState<string | null>(null);
    const [isImageLoading, setIsImageLoading] = useState(false);
    const { toast } = useToast();
    const modelConfig = useModelSelector();

    const generateImage = useCallback(async (prompt: string) => {
        if (!imageGenEnabled) return;
        if (!modelConfig || modelConfig.provider !== 'gemini') {
            // Image generation might only be supported via Gemini for now
            return;
        }

        setIsImageLoading(true);
        try {
            // NOTE: The 'generateImageFlow' is not defined.
            // This will fail until the flow is created.
            // For now, we will simulate a loading state.
            // const response = await runFlow<string, { imageUrl: string }>('generateImageFlow', prompt, modelConfig);
            // setCurrentImage(response.imageUrl);
            
            // MOCK
            await new Promise(resolve => setTimeout(resolve, 3000));
             // Using a placeholder image service
            setCurrentImage(`https://placehold.co/1280x720/000000/FFFFFF/png?text=${encodeURIComponent(prompt)}`);


        } catch (error: any) {
            console.error("Image generation failed:", error);
            toast({
                title: "خطا در تولید تصویر",
                description: "متأسفانه، تولید تصویر با خطا مواجه شد.",
                variant: "destructive",
            });
        } finally {
            setIsImageLoading(false);
        }

    }, [imageGenEnabled, toast, modelConfig]);

    const clearImage = useCallback(() => {
        setCurrentImage(null);
        setIsImageLoading(false);
    }, []);

    return {
        currentImage,
        isImageLoading,
        generateImage,
        clearImage,
    }
}
