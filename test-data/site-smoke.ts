import data from './site-smoke.json';
import type { PageCheck } from '@/pages/ui/smoke/site.page';

export const publicPages = data.public as unknown as PageCheck[];
export const staffPages = data.staff as unknown as PageCheck[];
export const reviewPage = data.review as [string, PageCheck[2]];
