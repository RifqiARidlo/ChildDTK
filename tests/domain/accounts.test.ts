import { describe, expect, it } from "vitest";
import {
  assignableRoles,
  canDecideConnection,
  canManage,
  canRestoreChild,
  canSendReset,
  posyanduFor,
} from "@/lib/domain/accounts";

const P1 = "11111111-1111-1111-1111-111111111111";
const P2 = "22222222-2222-2222-2222-222222222222";
const admin = { role: "admin", posyanduId: null } as const;
const faskes = { role: "faskes", posyanduId: P1 } as const;

describe("hak kelola akun", () => {
  it("admin memberi semua peran; faskes hanya kader dan bidan; lainnya tidak ada", () => {
    expect(assignableRoles(admin)).toContain("faskes");
    expect(assignableRoles(faskes)).toEqual(["kader", "bidan"]);
    expect(assignableRoles({ role: "bidan", posyanduId: P1 })).toEqual([]);
    expect(assignableRoles({ role: "faskes", posyanduId: null })).toEqual([]);
  });

  it("faskes hanya mengelola kader/bidan di Posyandu-nya", () => {
    expect(canManage(faskes, { role: "kader", posyanduId: P1 })).toBe(true);
    expect(canManage(faskes, { role: "kader", posyanduId: P2 })).toBe(false);
    expect(canManage(faskes, { role: "admin", posyanduId: P1 })).toBe(false);
    expect(canManage(faskes, { role: "ibu", posyanduId: P1 })).toBe(false);
    expect(canManage(admin, { role: "faskes", posyanduId: P2 })).toBe(true);
  });

  it("Posyandu akun: faskes selalu miliknya; ibu/admin tanpa Posyandu", () => {
    expect(posyanduFor(faskes, "bidan", P2)).toBe(P1);
    expect(posyanduFor(admin, "kader", P2)).toBe(P2);
    expect(posyanduFor(admin, "ibu", P2)).toBeNull();
    expect(posyanduFor(admin, "kader", "")).toBeNull();
  });

  it("permintaan ibu diputuskan petugas Posyandu tujuan atau admin", () => {
    expect(canDecideConnection({ role: "kader", posyanduId: P1 }, P1)).toBe(true);
    expect(canDecideConnection({ role: "bidan", posyanduId: P1 }, P2)).toBe(false);
    expect(canDecideConnection({ role: "ibu", posyanduId: P1 }, P1)).toBe(false);
    expect(canDecideConnection(admin, P2)).toBe(true);
  });

  it("faskes membantu: tautan sandi untuk kader/bidan/ibu Posyandu-nya, pulihkan arsip Posyandu-nya", () => {
    expect(canSendReset(faskes, { role: "ibu", posyanduId: P1 })).toBe(true);
    expect(canSendReset(faskes, { role: "ibu", posyanduId: null })).toBe(false);
    expect(canSendReset(faskes, { role: "faskes", posyanduId: P1 })).toBe(false);
    expect(canManage(faskes, { role: "ibu", posyanduId: P1 })).toBe(false);
    expect(canRestoreChild(faskes, P1)).toBe(true);
    expect(canRestoreChild(faskes, P2)).toBe(false);
    expect(canRestoreChild({ role: "kader", posyanduId: P1 }, P1)).toBe(false);
  });
});
