export const previewMode = process.env.E2E_PREVIEW === '1';

const target = new URL(process.env.E2E_BASE_URL ?? 'http://localhost:3100');
if (
  target.protocol !== 'http:' ||
  !['127.0.0.1', 'localhost'].includes(target.hostname) ||
  target.href !== target.origin + '/'
) {
  throw new Error(
    'E2E_BASE_URL must be a local HTTP origin for a disposable test instance.',
  );
}

export const targetUrl = previewMode
  ? 'https://cabinet74-preview.barbershop-project.workers.dev'
  : target.origin;
