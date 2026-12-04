export type PetType = 'LOST' | 'ADOPTION';
export type Species = 'DOG' | 'CAT' | 'OTHER';

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  createdAt: string;
  petsCount?: number;
}

export interface PetPublisher {
  id: string;
  fullName: string;
  phone: string;
}

export interface Pet {
  id: string;
  name: string;
  species: Species;
  type: PetType;
  location?: string | null;
  description: string;
  photoUrl: string;
  photoPublicId: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
  user: PetPublisher;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export const PET_TYPE_LABEL: Record<PetType, string> = {
  LOST: 'Perdido',
  ADOPTION: 'Adopción',
};

export const SPECIES_LABEL: Record<Species, string> = {
  DOG: 'Perro',
  CAT: 'Gato',
  OTHER: 'Otro',
};
