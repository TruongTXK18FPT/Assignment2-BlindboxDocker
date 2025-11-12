import { getClientApiBaseUrl, getServerApiBaseUrl } from './env';

export type LoginRequest = {
  email: string;
  password: string;
};

export type LoginResponse = {
  token: string;
  accountId: number;
  email: string;
  role: number;
  isActive: boolean;
};

export type BlindBox = {
  blindBoxId: number;
  name: string;
  categoryId: number;
  categoryName: string;
  brandId: number;
  rarity: string;
  price: number;
  releaseDate: string;
  stock: number;
};

export type BlindBoxPayload = {
  name: string;
  categoryId: number;
  brandId: number;
  rarity: string;
  price: number;
  stock: number;
};

export type Brand = {
  brandId: number;
  brandName: string;
  countryOfOrigin: string;
};

async function apiFetch<T>(path: string, init: RequestInit = {}, token?: string): Promise<T> {
  const isServer = typeof window === 'undefined';
  const baseUrl = isServer ? getServerApiBaseUrl() : getClientApiBaseUrl();
  const headers = new Headers(init.headers);
  headers.set('Content-Type', 'application/json');
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers,
    cache: 'no-store',
  });

  if (!response.ok) {
    let message = response.statusText;
    try {
      const data = await response.json();
      if (typeof data === 'string') {
        message = data;
      } else if (data?.message) {
        message = data.message;
      }
    } catch {
      // ignore json parse errors
    }
    throw new Error(message || 'Request failed');
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  if (!text) {
    return undefined as T;
  }

  return JSON.parse(text) as T;
}

export async function login(request: LoginRequest) {
  return apiFetch<LoginResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export async function getBlindBoxes(token?: string) {
  const data = await apiFetch<BlindBox[]>('/api/blindboxes', undefined, token);
  return data;
}

export async function createBlindBox(payload: BlindBoxPayload, token: string) {
  return apiFetch<BlindBox>(
    '/api/blindboxes',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token
  );
}

export async function updateBlindBox(id: number, payload: BlindBoxPayload, token: string) {
  return apiFetch<BlindBox>(
    `/api/blindboxes/${id}`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    },
    token
  );
}

export async function deleteBlindBox(id: number, token: string) {
  return apiFetch<void>(
    `/api/blindboxes/${id}`,
    {
      method: 'DELETE',
    },
    token
  );
}

export async function getBrandById(id: number) {
  return apiFetch<Brand>(`/api/brands/${id}`);
}

export type User = {
  accountId: number;
  username: string;
  email: string;
  role: number;
  isActive: boolean;
};

export type HomeImage = {
  id: string;
  description: string;
  imageUrl: string;
  imageHint: string;
};

export type HomeImagesResponse = {
  users: User[];
  images: HomeImage[];
};

export async function getUsersAndHomeImages() {
  return apiFetch<HomeImagesResponse>('/api/users/home-images');
}

// Users API
export async function getUsers(token?: string) {
  return apiFetch<User[]>('/api/users', undefined, token);
}

export type UserPayload = {
  username: string;
  email: string;
  password: string;
  role: number;
  isActive: boolean;
};

export async function createUser(payload: UserPayload, token: string) {
  return apiFetch<User>(
    '/api/users',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token
  );
}

export async function updateUser(id: number, payload: UserPayload, token: string) {
  return apiFetch<User>(
    `/api/users/${id}`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    },
    token
  );
}

export async function deleteUser(id: number, token: string) {
  return apiFetch<void>(
    `/api/users/${id}`,
    {
      method: 'DELETE',
    },
    token
  );
}

// Brands API
export async function getBrands(token?: string) {
  return apiFetch<Brand[]>('/api/brands', undefined, token);
}

export type BrandPayload = {
  brandName: string;
  countryOfOrigin: string;
};

export async function createBrand(payload: BrandPayload, token: string) {
  return apiFetch<Brand>(
    '/api/brands',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token
  );
}

export async function updateBrand(id: number, payload: BrandPayload, token: string) {
  return apiFetch<Brand>(
    `/api/brands/${id}`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    },
    token
  );
}

export async function deleteBrand(id: number, token: string) {
  return apiFetch<void>(
    `/api/brands/${id}`,
    {
      method: 'DELETE',
    },
    token
  );
}

// Categories API
export type Category = {
  categoryId: number;
  categoryName: string;
  description: string;
  rarityLevel: string;
  priceRange: string;
};

export async function getCategories(token?: string) {
  return apiFetch<Category[]>('/api/categories', undefined, token);
}

export type CategoryPayload = {
  categoryName: string;
  description: string;
  rarityLevel: string;
  priceRange: string;
};

export async function createCategory(payload: CategoryPayload, token: string) {
  return apiFetch<Category>(
    '/api/categories',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token
  );
}

export async function updateCategory(id: number, payload: CategoryPayload, token: string) {
  return apiFetch<Category>(
    `/api/categories/${id}`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    },
    token
  );
}

export async function deleteCategory(id: number, token: string) {
  return apiFetch<void>(
    `/api/categories/${id}`,
    {
      method: 'DELETE',
    },
    token
  );
}

