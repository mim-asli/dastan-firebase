
"use client";

import { useState, useCallback } from 'react';
import { useToast } from "@/hooks/use-toast";

export function useImageGenerator(imageGenEnabled: boolean) {
    const [currentImage, setCurrentImage] = useState<string | null>(null);
    const [isImageLoading, setIsImageLoading] = useState(false);
    const { toast } = useToast();

    const generateImage = useCallback(async (prompt: string) => {
        if (!imageGenEnabled) return;
        setIsImageLoading(true);
        
        toast({
            variant: "destructive",
            title: "ویژگی غیرفعال شد",
            description: "تمام قابلیت های هوش مصنوعی برای بازسازی حذف شده است.",
        });

        setTimeout(() => {
          setIsImageLoading(false);
        }, 1000)

    }, [imageGenEnabled, toast]);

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
