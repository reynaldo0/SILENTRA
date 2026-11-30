const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8011/api/v1";

type TokenProvider = () => string | null;

let getInMemoryToken: TokenProvider = () => null;

export function registerTokenProvider(provider: TokenProvider): void {
  getInMemoryToken = provider;
}

export interface ApiError {
  status: number;
  message: string;
}

export async function apiRequest<TResponse>(
  path: string,
  options: RequestInit = {},
): Promise<TResponse> {
  const headers = new Headers(options.headers);
  const token = getInMemoryToken();

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  if (
    !(options.body instanceof FormData) &&
    !headers.has("Content-Type") &&
    options.body
  ) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    credentials: "omit",
  });

  if (!response.ok) {
    let message = "Terjadi kesalahan saat menghubungi layanan.";
    try {
      const data = (await response.json()) as { detail?: string };
      if (typeof data.detail === "string") {
        message = data.detail;
      }
    } catch {
      // Gunakan pesan default jika respons bukan JSON
    }
    const err: ApiError = { status: response.status, message };
    throw err;
  }

  return (await response.json()) as TResponse;
}

export async function apiDownloadBlob(
  path: string,
  options: RequestInit = {},
): Promise<Blob> {
  const headers = new Headers(options.headers);
  const token = getInMemoryToken();

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  if (
    !(options.body instanceof FormData) &&
    !headers.has("Content-Type") &&
    options.body
  ) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    credentials: "omit",
  });

  if (!response.ok) {
    const err: ApiError = {
      status: response.status,
      message: "Gagal mengunduh dokumen dari server.",
    };
    throw err;
  }

  return await response.blob();
}
