import type { Role } from "@/lib/db/schema";

/**
 * Hak kelola akun dan koneksi (D-033). Admin = pusat, semua Posyandu. Akun `faskes` = pengelola satu Posyandu:
 * membuat dan mengatur kader/bidan di Posyandu-nya sendiri. Ibu mandiri; terhubung lewat permintaan.
 */
export type Actor = { role: Role; posyanduId: string | null };
export type Target = { role: Role; posyanduId: string | null };

/** Peran yang wajib terikat ke satu Posyandu. */
export const POSYANDU_ROLES: readonly Role[] = ["kader", "bidan", "faskes"];
export const needsPosyandu = (role: Role) => POSYANDU_ROLES.includes(role);

/** Peran yang boleh diberikan oleh pengelola. */
export function assignableRoles(actor: Actor): Role[] {
  if (actor.role === "admin") return ["ibu", "kader", "bidan", "faskes", "admin"];
  if (actor.role === "faskes" && actor.posyanduId) return ["kader", "bidan"];
  return [];
}

export const canManageAccounts = (actor: Actor) => assignableRoles(actor).length > 0;

/** Boleh mengubah/mengirim tautan sandi untuk akun `target`? */
export function canManage(actor: Actor, target: Target): boolean {
  if (actor.role === "admin") return true;
  return (
    actor.role === "faskes" &&
    actor.posyanduId !== null &&
    target.posyanduId === actor.posyanduId &&
    (target.role === "kader" || target.role === "bidan")
  );
}

/**
 * Boleh mengirim tautan atur ulang sandi? Admin semua akun; faskes untuk kader, bidan, dan ibu yang terhubung
 * ke Posyandu-nya (membantu admin pusat).
 */
export function canSendReset(actor: Actor, target: Target): boolean {
  if (actor.role === "admin") return true;
  return (
    actor.role === "faskes" &&
    actor.posyanduId !== null &&
    target.posyanduId === actor.posyanduId &&
    (target.role === "kader" || target.role === "bidan" || target.role === "ibu")
  );
}

/** Lihat/pulihkan arsip anak: admin semua; faskes hanya anak Posyandu-nya. Hapus permanen tetap admin saja. */
export function canRestoreChild(actor: Actor, childPosyanduId: string | null): boolean {
  if (actor.role === "admin") return true;
  return actor.role === "faskes" && actor.posyanduId !== null && childPosyanduId === actor.posyanduId;
}

/** Posyandu yang dipakai saat membuat/mengubah akun: faskes selalu Posyandu-nya sendiri. */
export function posyanduFor(actor: Actor, role: Role, chosen: string): string | null {
  if (!needsPosyandu(role)) return null;
  if (actor.role === "faskes") return actor.posyanduId;
  return chosen || null;
}

/** Boleh menyetujui/menolak permintaan ibu ke Posyandu `posyanduId`? Kader, bidan, faskes Posyandu itu, atau admin. */
export function canDecideConnection(actor: Actor, posyanduId: string): boolean {
  if (actor.role === "admin") return true;
  return needsPosyandu(actor.role) && actor.posyanduId === posyanduId;
}
