import { AuthResponse, Pet, PetType, Species, User } from '@/types/models';
import { getStoredToken } from './storage';

const RAW_API_URL =
  process.env.EXPO_PUBLIC_API_URL?.trim() || 'http://10.0.2.2:3000';

export const API_BASE_URL = RAW_API_URL.replace(/\/+$/, '');

export class ApiError extends Error {
  readonly status: number;
  readonly isNetworkError: boolean;

  constructor(message: string, status = 0, isNetworkError = false) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.isNetworkError = isNetworkError;
  }
}

let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null) {
  unauthorizedHandler = handler;
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: Record<string, unknown> | FormData;
  auth?: boolean;
  timeoutMs?: number;
}

async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const {
    method = 'GET',
    body,
    auth = false,
    timeoutMs = 20000,
  } = options;

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  const isFormData = body instanceof FormData;
  if (body && !isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  if (auth) {
    const token = await getStoredToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
      signal: controller.signal,
    });

    const text = await response.text();
    let parsed: any = null;
    if (text) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = null;
      }
    }

    if (!response.ok) {
      if (response.status === 401 && auth && unauthorizedHandler) {
        unauthorizedHandler();
      }

      const rawMessage = parsed?.message;
      const message = Array.isArray(rawMessage)
        ? rawMessage[0]
        : typeof rawMessage === 'string'
          ? rawMessage
          : 'Ocurrió un error al procesar tu solicitud.';

      throw new ApiError(message, response.status, false);
    }

    return parsed as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiError(
        'La conexión tardó demasiado. Intenta nuevamente.',
        0,
        true,
      );
    }

    throw new ApiError('No se pudo conectar al servidor.', 0, true);
  } finally {
    clearTimeout(timeoutId);
  }
}

async function uploadMultipart<T>(
  path: string,
  formData: FormData,
  timeoutMs = 45000,
): Promise<T> {
  const token = await getStoredToken();

  return new Promise<T>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${API_BASE_URL}${path}`);
    xhr.timeout = timeoutMs;
    xhr.setRequestHeader('Accept', 'application/json');
    if (token) {
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    }

    xhr.onload = () => {
      const text = xhr.responseText || '';
      let parsed: any = null;
      if (text) {
        try {
          parsed = JSON.parse(text);
        } catch {
          parsed = null;
        }
      }

      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(parsed as T);
        return;
      }

      if (xhr.status === 401 && unauthorizedHandler) {
        unauthorizedHandler();
      }

      const rawMessage = parsed?.message;
      const message = Array.isArray(rawMessage)
        ? rawMessage[0]
        : typeof rawMessage === 'string'
          ? rawMessage
          : 'Ocurrió un error al subir la publicación.';

      reject(new ApiError(message, xhr.status, false));
    };

    xhr.ontimeout = () => {
      reject(
        new ApiError(
          'La subida de la imagen tardó demasiado. Intenta nuevamente.',
          0,
          true,
        ),
      );
    };

    xhr.onerror = () => {
      reject(new ApiError('No se pudo conectar al servidor.', 0, true));
    };

    xhr.send(formData);
  });
}

export const authApi = {
  register(payload: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
  }) {
    return request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: payload,
    });
  },

  login(payload: { email: string; password: string }) {
    return request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: payload,
    });
  },

  me() {
    return request<User>('/auth/me', {
      method: 'GET',
      auth: true,
    });
  },

  updateProfile(payload: { fullName: string }) {
    return request<User>('/auth/me', {
      method: 'PATCH',
      body: payload,
      auth: true,
    });
  },

  changePassword(payload: { currentPassword: string; newPassword: string }) {
    return request<{ updated: boolean }>('/auth/password', {
      method: 'PATCH',
      body: payload,
      auth: true,
    });
  },

  deleteAccount() {
    return request<{ deleted: boolean }>('/auth/me', {
      method: 'DELETE',
      auth: true,
    });
  },
};

export const petsApi = {
  list(filters?: { type?: PetType; species?: Species; search?: string }) {
    const params = new URLSearchParams();
    if (filters?.type) {
      params.set('type', filters.type);
    }
    if (filters?.species) {
      params.set('species', filters.species);
    }
    if (filters?.search?.trim()) {
      params.set('search', filters.search.trim());
    }
    const qs = params.toString();
    return request<Pet[]>(`/pets${qs ? `?${qs}` : ''}`, { method: 'GET' });
  },

  listMine() {
    return request<Pet[]>('/pets/mine', {
      method: 'GET',
      auth: true,
    });
  },

  getById(id: string) {
    return request<Pet>(`/pets/${encodeURIComponent(id)}`, {
      method: 'GET',
    });
  },

  create(payload: {
    name: string;
    species: Species;
    type: PetType;
    location?: string;
    description: string;
    photoUri: string;
    photoMimeType?: string;
  }) {
    const formData = new FormData();
    formData.append('name', payload.name);
    formData.append('species', payload.species);
    formData.append('type', payload.type);
    if (payload.location?.trim()) {
      formData.append('location', payload.location.trim());
    }
    formData.append('description', payload.description);

    const ext = payload.photoUri.split('.').pop()?.toLowerCase();
    const mimeType =
      payload.photoMimeType ||
      (ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg');

    formData.append('photo', {
      uri: payload.photoUri,
      name: `huellas-${Date.now()}.${ext === 'png' ? 'png' : 'jpg'}`,
      type: mimeType,
    } as unknown as Blob);

    return uploadMultipart<Pet>('/pets', formData, 45000);
  },

  update(
    id: string,
    payload: Partial<{
      name: string;
      species: Species;
      type: PetType;
      location: string;
      description: string;
    }>,
  ) {
    return request<Pet>(`/pets/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: payload,
      auth: true,
    });
  },

  remove(id: string) {
    return request<{ deleted: boolean; id: string }>(
      `/pets/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
        auth: true,
      },
    );
  },
};
