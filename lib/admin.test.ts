import { afterEach, describe, expect, it } from "vitest";
import { adminGateOpen, isAdminUserId } from "@/lib/admin";

const ORIGINAL = process.env.ADMIN_USER_IDS;

afterEach(() => {
  if (ORIGINAL === undefined) delete process.env.ADMIN_USER_IDS;
  else process.env.ADMIN_USER_IDS = ORIGINAL;
});

describe("isAdminUserId", () => {
  it("allows everyone when ADMIN_USER_IDS is unset", () => {
    delete process.env.ADMIN_USER_IDS;
    expect(isAdminUserId("user_anyone")).toBe(true);
    expect(adminGateOpen()).toBe(true);
  });

  it("allows only listed Clerk user ids", () => {
    process.env.ADMIN_USER_IDS = "user_a, user_b";
    expect(isAdminUserId("user_a")).toBe(true);
    expect(isAdminUserId("user_b")).toBe(true);
    expect(isAdminUserId("user_c")).toBe(false);
    expect(adminGateOpen()).toBe(false);
  });

  it("ignores empty entries after trimming", () => {
    process.env.ADMIN_USER_IDS = " user_a , , user_b ";
    expect(isAdminUserId("user_a")).toBe(true);
    expect(isAdminUserId("user_b")).toBe(true);
    expect(isAdminUserId("")).toBe(false);
  });
});
