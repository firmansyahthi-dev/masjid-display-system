import type { DisplayConfig } from '../types/display';

interface DisplayApiResponse {
  success: boolean;
  data?: DisplayConfig;
  message?: string;
}

type UpdateDisplayConfigPayload = Partial<
  Pick<DisplayConfig, 'mosqueName' | 'mosqueAddress' | 'logoUrl'>
>;

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(
  /\/$/,
  ''
);

async function requestDisplayConfig(
  tenantId: string,
  options?: RequestInit
): Promise<DisplayConfig> {
  if (import.meta.env.PROD && !API_BASE_URL) {
    throw new Error('VITE_API_BASE_URL belum dikonfigurasi');
  }

  const response = await fetch(
    `${API_BASE_URL}/api/display/${encodeURIComponent(tenantId)}`,
    options
  );

  let result: DisplayApiResponse;

  try {
    result = (await response.json()) as DisplayApiResponse;
  } catch {
    throw new Error('Respons server tidak valid');
  }

  if (!response.ok || !result.success || !result.data) {
    throw new Error(result.message || 'Gagal memproses konfigurasi masjid');
  }

  return result.data;
}

export async function getDisplayConfig(
  tenantId: string
): Promise<DisplayConfig> {
  return requestDisplayConfig(tenantId);
}

export async function updateDisplayConfig(
  tenantId: string,
  payload: UpdateDisplayConfigPayload
): Promise<DisplayConfig> {
  return requestDisplayConfig(tenantId, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
}
