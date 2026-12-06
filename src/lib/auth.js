export const SESSION_COOKIE = "novus_session";

export const ROLES = {
  PELANGGAN: "pelanggan",
  RESEPSIONIS: "resepsionis",
  ADMIN: "admin",
};

export const DEMO_ACCOUNTS = [
  {
    email: "pelanggan@novus.id",
    password: "password123",
    name: "Tamu Pelanggan",
    role: ROLES.PELANGGAN,
  },
  {
    email: "resepsionis@novus.id",
    password: "password123",
    name: "Staf Resepsionis",
    role: ROLES.RESEPSIONIS,
  },
  {
    email: "admin@novus.id",
    password: "password123",
    name: "Administrator",
    role: ROLES.ADMIN,
  },
];

const ROLE_RULES = {
  [ROLES.PELANGGAN]: ["/", "/booking"],
  [ROLES.RESEPSIONIS]: [
    "/",
    "/admin",
    "/admin/reservasi",
    "/admin/kamar",
    "/admin/tamu",
  ],
  [ROLES.ADMIN]: [
    "/",
    "/admin",
    "/admin/reservasi",
    "/admin/kamar",
    "/admin/tamu",
    "/admin/pengguna",
  ],
};

export function canAccess(role, pathname) {
  const allowed = ROLE_RULES[role];
  if (!allowed) return false;
  return allowed.includes(pathname);
}

export function defaultHomeForRole(role) {
  return role === ROLES.ADMIN || role === ROLES.RESEPSIONIS ? "/admin" : "/";
}

function getSecret() {
  return process.env.AUTH_SECRET || "novus-hotel-frontend-rbac-secret";
}

function toBase64Url(bytes) {
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function fromBase64Url(str) {
  const padded =
    str.replace(/-/g, "+").replace(/_/g, "/") +
    "=".repeat((4 - (str.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function hmacKey() {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(getSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

export async function signSession(payload) {
  const data = toBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const sig = await crypto.subtle.sign(
    "HMAC",
    await hmacKey(),
    new TextEncoder().encode(data),
  );
  return `${data}.${toBase64Url(new Uint8Array(sig))}`;
}

export async function verifySession(token) {
  if (!token || !token.includes(".")) return null;
  const [data, sig] = token.split(".");
  if (!data || !sig) return null;
  try {
    const valid = await crypto.subtle.verify(
      "HMAC",
      await hmacKey(),
      fromBase64Url(sig),
      new TextEncoder().encode(data),
    );
    if (!valid) return null;
    const parsed = JSON.parse(new TextDecoder().decode(fromBase64Url(data)));
    if (!parsed?.role || !ROLE_RULES[parsed.role]) return null;
    return parsed;
  } catch {
    return null;
  }
}
