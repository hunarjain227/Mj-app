import type { Category } from '@/types';

export const categoryName = (c: Category | undefined, lang: string) =>
  c ? (lang === 'hi' && c.nameHi ? c.nameHi : c.name) : '';
