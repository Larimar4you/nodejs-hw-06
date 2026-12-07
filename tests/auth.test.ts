import { describe, it, expect } from "vitest";
import { RegisterSchema } from "../src/validators/auth.validator.ts";

describe("RegisterSchema", () => {
  const validUser = {
    username: "testuser",
    email: "test@example.com",
    password: "Test123456",
    name: "Larisa",
  };

  it("should accept valid registration data", () => {
    const result = RegisterSchema.safeParse(validUser);

    expect(result.success).toBe(true);
  });

  it("should reject an invalid email", () => {
    const result = RegisterSchema.safeParse({
      ...validUser,
      email: "invalid-email",
    });

    expect(result.success).toBe(false);
  });

  it("should reject a short password", () => {
    const result = RegisterSchema.safeParse({
      ...validUser,
      password: "123",
    });

    expect(result.success).toBe(false);
  });
});
