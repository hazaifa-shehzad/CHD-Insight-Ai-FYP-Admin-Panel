import { apiClient } from "@/lib/api/client";

import type { AiModelInformation } from "@/features/ai-model/types/ai-model.types";

const AI_MODEL_ENDPOINT = "/admin/ai-model";

export async function getAiModelInformation(
  signal?: AbortSignal,
): Promise<AiModelInformation> {
  const response = await apiClient.get<AiModelInformation>(AI_MODEL_ENDPOINT, {
    signal,
  });

  return response.data;
}
