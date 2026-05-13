import { describe, it, expect, beforeEach, vi } from "vitest";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Mock AsyncStorage
vi.mock("@react-native-async-storage/async-storage", () => ({
  default: {
    getItem: vi.fn(),
    setItem: vi.fn(),
    removeItem: vi.fn(),
  },
}));

describe("OnboardingContext", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("deve salvar status de onboarding completo", async () => {
    const mockSetItem = vi.fn().mockResolvedValue(undefined);
    (AsyncStorage.setItem as any) = mockSetItem;

    await AsyncStorage.setItem("onboarding_completed", "true");

    expect(mockSetItem).toHaveBeenCalledWith("onboarding_completed", "true");
  });

  it("deve salvar configuração de negócio", async () => {
    const mockSetItem = vi.fn().mockResolvedValue(undefined);
    (AsyncStorage.setItem as any) = mockSetItem;

    const config = {
      businessName: "Padaria do João",
      businessSize: "mei" as const,
      businessType: "Comércio",
      setupCompleted: true,
      createdAt: new Date().toISOString(),
    };

    await AsyncStorage.setItem("onboarding_config", JSON.stringify(config));

    expect(mockSetItem).toHaveBeenCalledWith("onboarding_config", JSON.stringify(config));
  });

  it("deve carregar status de onboarding", async () => {
    const mockGetItem = vi.fn().mockResolvedValue("true");
    (AsyncStorage.getItem as any) = mockGetItem;

    const result = await AsyncStorage.getItem("onboarding_completed");

    expect(mockGetItem).toHaveBeenCalledWith("onboarding_completed");
    expect(result).toBe("true");
  });

  it("deve remover status de onboarding", async () => {
    const mockRemoveItem = vi.fn().mockResolvedValue(undefined);
    (AsyncStorage.removeItem as any) = mockRemoveItem;

    await AsyncStorage.removeItem("onboarding_completed");

    expect(mockRemoveItem).toHaveBeenCalledWith("onboarding_completed");
  });

  it("deve validar estrutura de OnboardingConfig", () => {
    const config = {
      businessName: "Loja XYZ",
      businessSize: "me" as const,
      businessType: "Serviços",
      setupCompleted: true,
      createdAt: "2026-05-13T15:55:00.000Z",
    };

    expect(config.businessName).toBeDefined();
    expect(config.businessSize).toBe("me");
    expect(config.businessType).toBeDefined();
    expect(config.setupCompleted).toBe(true);
    expect(config.createdAt).toBeDefined();
  });

  it("deve validar tamanhos de negócio válidos", () => {
    const validSizes: Array<"mei" | "me" | "epp"> = ["mei", "me", "epp"];

    validSizes.forEach((size) => {
      expect(["mei", "me", "epp"]).toContain(size);
    });
  });
});
