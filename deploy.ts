import { execSync } from 'child_process';
import { promises as fs } from 'fs';
import * as path from 'path';
import { updatePostUpdatesForDeploy } from './post-updates.js';

export function rewriteEnvironmentContent(envContent: string, commitShaShort: string, commitShaFull: string): string {
  let updated = envContent.replace(/commitSha:\s*'[^']*'/, `commitSha: '${commitShaShort}'`);

  if (/commitShaFull:\s*'[^']*'/.test(updated)) {
    updated = updated.replace(/commitShaFull:\s*'[^']*'/, `commitShaFull: '${commitShaFull}'`);
  } else {
    updated = updated.replace(
      /commitSha:\s*'[^']*'/,
      (match) => `${match},\n  commitShaFull: '${commitShaFull}'`,
    );
  }

  return updated;
}

export async function updateEnvironmentFiles(
  envPaths: string[],
  commitShaShort: string,
  commitShaFull: string,
): Promise<void> {
  for (const envPath of envPaths) {
    try {
      const envContent = await fs.readFile(envPath, 'utf8');
      const updated = rewriteEnvironmentContent(envContent, commitShaShort, commitShaFull);
      await fs.writeFile(envPath, updated, 'utf8');
      console.log(`Updated ${envPath}`);
    } catch (error) {
      console.error(`Error updating ${envPath}: ${(error as Error).message}`);
    }
  }
}

function updatePostUpdates() {
  try {
    updatePostUpdatesForDeploy();
  } catch (error) {
    console.error(`Error updating post updates: ${(error as Error).message}`);
    process.exitCode = 1;
  }
}

if (process.argv[1]?.endsWith('deploy.js') || process.argv[1]?.endsWith('deploy.ts')) {
  const root = process.cwd();
  const commitShaShort = execSync('git rev-parse --short HEAD').toString().trim();
  const commitShaFull = execSync('git rev-parse HEAD').toString().trim();
  const envPaths = [
    path.join(root, 'src/environments/environment.ts'),
    path.join(root, 'src/environments/environment.prod.ts'),
  ];

  updateEnvironmentFiles(envPaths, commitShaShort, commitShaFull).then(() => {
    updatePostUpdates();
    console.log('Done');
  });
}
