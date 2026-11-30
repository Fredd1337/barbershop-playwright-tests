import { execFileSync } from 'node:child_process';
import { isAbsolute } from 'node:path';

export default function resetLocalEnvironment() {
  const script = process.env.E2E_LOCAL_RESET_SCRIPT;
  if (!script || !isAbsolute(script))
    throw new Error('Set an absolute E2E_LOCAL_RESET_SCRIPT.');
  execFileSync(process.execPath, [script, 'reset'], { stdio: 'inherit' });
}
