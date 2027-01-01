import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { rewriteEnvironmentContent, updateEnvironmentFiles } from './deploy';

describe('deploy', () => {
  describe('rewriteEnvironmentContent', () => {
    it('replaces existing commitSha and commitShaFull values', () => {
      const input = `export const environment = {\n  production: true,\n  commitSha: 'DEV',\n  commitShaFull: 'OLD',\n};\n`;
      const output = rewriteEnvironmentContent(input, 'abc1234', 'abc1234567890');
      expect(output).toContain(`commitSha: 'abc1234'`);
      expect(output).toContain(`commitShaFull: 'abc1234567890'`);
      expect(output).not.toContain('DEV');
      expect(output).not.toContain('OLD');
    });

    it('inserts commitShaFull right after commitSha when missing', () => {
      const input = `export const environment = {\n  commitSha: 'DEV',\n};\n`;
      const output = rewriteEnvironmentContent(input, 'abc1234', 'abc1234567890');
      expect(output).toBe(
        `export const environment = {\n  commitSha: 'abc1234',\n  commitShaFull: 'abc1234567890',\n};\n`,
      );
    });
  });

  describe('updateEnvironmentFiles', () => {
    let dir: string;

    beforeEach(() => {
      dir = mkdtempSync(join(tmpdir(), 'webbed-deploy-'));
    });

    afterEach(() => {
      rmSync(dir, { recursive: true, force: true });
    });

    it('updates all provided environment files in place', async () => {
      const envA = join(dir, 'environment.ts');
      const envB = join(dir, 'environment.prod.ts');
      writeFileSync(envA, `export const environment = { commitSha: 'DEV' };\n`);
      writeFileSync(envB, `export const environment = { commitSha: 'DEV', commitShaFull: 'DEV' };\n`);

      const logSpy = jest.spyOn(console, 'log').mockImplementation(() => undefined);
      await updateEnvironmentFiles([envA, envB], '1234567', '1234567890abcdef');
      logSpy.mockRestore();

      expect(readFileSync(envA, 'utf8')).toContain(`commitSha: '1234567'`);
      expect(readFileSync(envA, 'utf8')).toContain(`commitShaFull: '1234567890abcdef'`);
      expect(readFileSync(envB, 'utf8')).toContain(`commitShaFull: '1234567890abcdef'`);
    });
  });
});
