export const ADMIN_EMAIL = 'vivianeambrosio72@gmail.com';

export const isAdminEmail = (email: string | null | undefined) => email?.trim().toLowerCase() === ADMIN_EMAIL;

export async function sha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, '0')).join('');
}
