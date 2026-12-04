export const FORM_LIMITS = {
  FULL_NAME_MIN: 2,
  FULL_NAME_MAX: 100,
  PHONE_MIN_DIGITS: 10,
  PHONE_MAX_DIGITS: 15,
  PHONE_MAX_CHARS: 20,
  PASSWORD_MIN: 8,
  PASSWORD_MAX: 72,
  PET_NAME_MIN: 2,
  PET_NAME_MAX: 50,
  LOCATION_MIN: 3,
  LOCATION_MAX: 120,
  DESCRIPTION_MIN: 10,
  DESCRIPTION_MAX: 500,
} as const;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_ALLOWED_REGEX = /^[+\d\s()-]+$/;
const NAME_LETTERS_REGEX = /[A-Za-zÀ-ÿ]/;

export function validateEmail(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'El correo electrónico es obligatorio.';
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return 'Ingresa un correo electrónico válido (ej. nombre@correo.com).';
  }
  return undefined;
}

export function validateFullName(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'El nombre completo es obligatorio.';
  }
  if (trimmed.length < FORM_LIMITS.FULL_NAME_MIN) {
    return `El nombre debe tener al menos ${FORM_LIMITS.FULL_NAME_MIN} caracteres.`;
  }
  if (trimmed.length > FORM_LIMITS.FULL_NAME_MAX) {
    return `El nombre no puede superar ${FORM_LIMITS.FULL_NAME_MAX} caracteres.`;
  }
  if (!NAME_LETTERS_REGEX.test(trimmed)) {
    return 'Ingresa un nombre válido con letras.';
  }
  return undefined;
}

export function validatePhone(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'El teléfono de contacto es obligatorio.';
  }
  if (!PHONE_ALLOWED_REGEX.test(trimmed)) {
    return 'Solo se permiten números, espacios, guiones y el símbolo +.';
  }
  const digits = trimmed.replace(/\D/g, '');
  if (
    digits.length < FORM_LIMITS.PHONE_MIN_DIGITS ||
    digits.length > FORM_LIMITS.PHONE_MAX_DIGITS
  ) {
    return `Ingresa un número válido (${FORM_LIMITS.PHONE_MIN_DIGITS} a ${FORM_LIMITS.PHONE_MAX_DIGITS} dígitos).`;
  }
  return undefined;
}

export function validatePassword(
  value: string,
  requireStrength = false,
): string | undefined {
  if (!value) {
    return 'La contraseña es obligatoria.';
  }
  if (requireStrength && value.length < FORM_LIMITS.PASSWORD_MIN) {
    return `La contraseña debe tener al menos ${FORM_LIMITS.PASSWORD_MIN} caracteres.`;
  }
  if (value.length > FORM_LIMITS.PASSWORD_MAX) {
    return `La contraseña no puede superar ${FORM_LIMITS.PASSWORD_MAX} caracteres.`;
  }
  return undefined;
}

export function validateConfirmPassword(
  password: string,
  confirmPassword: string,
): string | undefined {
  if (!confirmPassword) {
    return 'Confirma tu contraseña.';
  }
  if (confirmPassword !== password) {
    return 'Las contraseñas no coinciden.';
  }
  return undefined;
}

export function validatePetName(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'El nombre de la mascota es obligatorio.';
  }
  if (trimmed.length < FORM_LIMITS.PET_NAME_MIN) {
    return `El nombre debe tener al menos ${FORM_LIMITS.PET_NAME_MIN} caracteres.`;
  }
  if (trimmed.length > FORM_LIMITS.PET_NAME_MAX) {
    return `El nombre no puede superar ${FORM_LIMITS.PET_NAME_MAX} caracteres.`;
  }
  return undefined;
}

export function validateLocation(
  value: string,
  type: 'LOST' | 'ADOPTION',
): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return type === 'LOST'
      ? 'Indica la zona donde se perdió la mascota.'
      : 'Indica el área o zona de adopción.';
  }
  if (trimmed.length < FORM_LIMITS.LOCATION_MIN) {
    return `Escribe al menos ${FORM_LIMITS.LOCATION_MIN} caracteres para la ubicación.`;
  }
  if (trimmed.length > FORM_LIMITS.LOCATION_MAX) {
    return `La zona no puede superar ${FORM_LIMITS.LOCATION_MAX} caracteres.`;
  }
  return undefined;
}

export function validateDescription(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'La descripción es obligatoria.';
  }
  if (trimmed.length < FORM_LIMITS.DESCRIPTION_MIN) {
    return `Escribe al menos ${FORM_LIMITS.DESCRIPTION_MIN} caracteres para describir a la mascota.`;
  }
  if (trimmed.length > FORM_LIMITS.DESCRIPTION_MAX) {
    return `La descripción no puede superar ${FORM_LIMITS.DESCRIPTION_MAX} caracteres.`;
  }
  return undefined;
}
