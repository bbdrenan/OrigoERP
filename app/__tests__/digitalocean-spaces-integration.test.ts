import { describe, it, expect } from 'vitest';

describe('DigitalOcean Spaces Integration', () => {
  it('should have DO_SPACES_NAME configured', () => {
    const spaceName = process.env.EXPO_PUBLIC_DO_SPACES_NAME;
    expect(spaceName).toBeDefined();
    expect(spaceName).toBe('origo-backup');
  });

  it('should have DO_SPACES_REGION configured', () => {
    const region = process.env.EXPO_PUBLIC_DO_SPACES_REGION;
    expect(region).toBeDefined();
    expect(region).toBe('sfo3');
  });

  it('should have DO_SPACES_TOKEN configured', () => {
    const token = process.env.EXPO_PUBLIC_DO_SPACES_TOKEN;
    expect(token).toBeDefined();
    expect(token).toMatch(/^dop_v1_/);
  });

  it('should have DO_SPACES_ENDPOINT configured', () => {
    const endpoint = process.env.EXPO_PUBLIC_DO_SPACES_ENDPOINT;
    expect(endpoint).toBeDefined();
    expect(endpoint).toContain('digitaloceanspaces.com');
  });

  it('should validate DigitalOcean Spaces credentials format', () => {
    const spaceName = process.env.EXPO_PUBLIC_DO_SPACES_NAME;
    const region = process.env.EXPO_PUBLIC_DO_SPACES_REGION;
    const token = process.env.EXPO_PUBLIC_DO_SPACES_TOKEN;
    const endpoint = process.env.EXPO_PUBLIC_DO_SPACES_ENDPOINT;

    expect(spaceName).toMatch(/^[a-z0-9-]+$/);
    expect(region).toMatch(/^[a-z0-9]+$/);
    expect(token).toMatch(/^dop_v1_[a-f0-9]+$/);
    expect(endpoint).toMatch(/^https:\/\/.+\.digitaloceanspaces\.com$/);
  });

  it('should have all required DigitalOcean Spaces environment variables', () => {
    const required = [
      'EXPO_PUBLIC_DO_SPACES_NAME',
      'EXPO_PUBLIC_DO_SPACES_REGION',
      'EXPO_PUBLIC_DO_SPACES_TOKEN',
      'EXPO_PUBLIC_DO_SPACES_ENDPOINT',
    ];

    required.forEach((key) => {
      expect(process.env[key]).toBeDefined();
    });
  });
});
