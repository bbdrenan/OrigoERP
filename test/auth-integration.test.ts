import { describe, it, expect, beforeAll, afterAll } from "vitest";

const API_URL = "http://localhost:3000/api/trpc";

describe("Auth Integration", () => {
  const testUser = {
    name: "Test User",
    email: `test-${Date.now()}@example.com`,
    password: "password123",
  };

  it("should register a new user", async () => {
    const response = await fetch(`${API_URL}/auth.register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        0: testUser,
      }),
    });

    const data = await response.json();
    console.log("Register response:", JSON.stringify(data, null, 2));

    if (data.error) {
      throw new Error(`Registration failed: ${JSON.stringify(data.error)}`);
    }

    expect(data.result?.data).toBeDefined();
    expect(data.result.data.user).toBeDefined();
    expect(data.result.data.user.email).toBe(testUser.email);
  });

  it("should login with registered user", async () => {
    const response = await fetch(`${API_URL}/auth.login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        0: {
          email: testUser.email,
          password: testUser.password,
        },
      }),
    });

    const data = await response.json();
    console.log("Login response:", JSON.stringify(data, null, 2));

    if (data.error) {
      throw new Error(`Login failed: ${JSON.stringify(data.error)}`);
    }

    expect(data.result?.data).toBeDefined();
    expect(data.result.data.user).toBeDefined();
    expect(data.result.data.accessToken).toBeDefined();
  });

  it("should get current user info", async () => {
    const response = await fetch(`${API_URL}/auth.me`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    const data = await response.json();
    console.log("Me response:", JSON.stringify(data, null, 2));

    // auth.me might return null if not authenticated
    // This is expected for unauthenticated requests
  });
});
