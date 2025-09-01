
import { NextRequest, NextResponse } from "next/server";
import {getFlow, runFlow, type Model} from "genkit";
import { ai } from "@/ai";

// Import all flows so that they are registered with Genkit
import '@/ai/flows/craft-item-flow';
import '@/ai/flows/generate-image-flow';
import '@/ai/flows/generate-next-turn';
import '@/ai/flows/manage-combat-scenario';
import '@/ai/flows/query-game-director';
import '@/ai/flows/test-api-key-flow';
import '@/ai/flows/test-deepseek-api-key-flow';
import type { AppSettings } from "@/lib/types";


async function selectModel(settings: AppSettings): Promise<Model<any> | null> {
    const { localLlm, deepseek, geminiApiKeys } = settings;

    const isLocalPrioritized = localLlm.enabled && localLlm.prioritize;
    const isDeepseekPrioritized = deepseek.enabled && deepseek.prioritize;
    const areGeminiKeysAvailable = geminiApiKeys.some(k => k.enabled);

    if (isLocalPrioritized) {
        return ai.model('openai/gpt-4', {
                client: { apiKey: "local-model", baseURL: localLlm.endpoint }
        });
    }

    if (isDeepseekPrioritized && deepseek.apiKey) {
        return ai.model('openai/deepseek-chat', {
                client: { apiKey: deepseek.apiKey, baseURL: deepseek.endpoint }
        });
    }

    if (areGeminiKeysAvailable) {
        const key = geminiApiKeys.find(k => k.enabled && k.status !== 'invalid' && k.status !== 'quota_exceeded');
        if (key) {
            return ai.model('googleai/gemini-pro', { requestMiddleware: (req, next) => {
                if (!req.headers) req.headers = new Headers();
                req.headers.set('x-goog-api-key', key.value);
                return next(req);
            }});
        }
    }
    
    if (localLlm.enabled) {
        return ai.model('openai/gpt-4', {
                client: { apiKey: "local-model", baseURL: localLlm.endpoint }
        });
    }
    if (deepseek.enabled && deepseek.apiKey) {
        return ai.model('openai/deepseek-chat', {
                client: { apiKey: deepseek.apiKey, baseURL: deepseek.endpoint }
        });
    }

    const anyValidGeminiKey = geminiApiKeys.find(k => k.enabled);
    if(anyValidGeminiKey) {
        return ai.model('googleai/gemini-pro', { requestMiddleware: (req, next) => {
            if (!req.headers) req.headers = new Headers();
            req.headers.set('x-goog-api-key', anyValidGeminiKey.value);
            return next(req);
        }});
    }

    return null; // No model available
}


export async function POST(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  const flowId = params.slug;
  const { input, settings } = await req.json();

  try {
    const flow = await getFlow(flowId);
    if (!flow) {
      return NextResponse.json({ error: "Flow not found" }, { status: 404 });
    }

    const model = await selectModel(settings);
    if (!model) {
        return NextResponse.json({ error: { message: "هیچ مدل هوش مصنوعی معتبری در تنظیمات یافت نشد." } }, { status: 400 });
    }

    const result = await runFlow(flow, input, {model});
    return NextResponse.json(result);

  } catch (err: any) {
    console.error(`Error running flow ${flowId}:`, err);
    return NextResponse.json(
      { error: { message: err.message || "An unexpected error occurred." } },
      { status: 500 }
    );
  }
}
