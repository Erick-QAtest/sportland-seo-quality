import type { ResearchPage } from '../data/research-pages';
export type Severity = 'error' | 'warning';
export type Finding = { code: string; severity: Severity; detail: string };
export type ResearchSnapshot = { url: string; status: number; moduleCount: number; text: string; heading: string; links: string[]; ids: string[]; declaredLanguage: string | null; moduleWidth: number; scrollWidth: number; canonical: string | null; robots: string; headerRobots: string; title: string };
export const BASE = 'https://sportlandmx.com';
export function normalizedPath(path: string): string { try { return decodeURI(path).replace(/\/$/, '') || '/'; } catch { return path; } }
export function isStore(url: URL): boolean { return url.origin === BASE || url.origin === 'https://www.sportlandmx.com'; }
export function resolveLink(href: string, from: string): URL | null { try { const u = new URL(href, from); return ['https:', 'http:'].includes(u.protocol) ? u : null; } catch { return null; } }
export function auditResearch(expected: ResearchPage, s: ResearchSnapshot): Finding[] {
 const out: Finding[] = []; const add = (code: string, detail: string, severity: Severity = 'error') => out.push({code,detail,severity});
 if (s.status < 200 || s.status >= 300) add('HTTP', String(s.status));
 const final = resolveLink(s.url,BASE);
 if (!final || !isStore(final) || normalizedPath(final.pathname) !== normalizedPath(expected.path)) add('ROUTE', s.url);
 if (s.moduleCount !== 1) add('MODULE_COUNT', `Expected 1; received ${s.moduleCount}`);
 if (!s.heading.trim()) add('HEADING', 'Research heading missing');
 if (!/SPORTLAND RESEARCH/i.test(s.text)) add('BRAND', 'Research label missing');
 if (expected.version === 'V2' && !/\bV2\b/.test(s.text)) add('VERSION','V2 missing');
 if (expected.version === 'V1') add('LEGACY','V1 allowed by baseline; migrate separately','warning');
 if (!s.links.length) add('REFERENCES','No links in module');
 if (s.declaredLanguage && s.declaredLanguage.split('-')[0] !== expected.language) add('LANGUAGE',s.declaredLanguage);
 if (!s.declaredLanguage && expected.language !== 'es') add('LANGUAGE_UNDECLARED','Module lacks explicit language','warning');
 for (const href of s.links) { const u = resolveLink(href,s.url); if (!u) {add('LINK_SCHEME',href);continue;} if (final && isStore(u) && normalizedPath(u.pathname) === normalizedPath(final.pathname) && u.hash) { let id = u.hash.slice(1); try {id=decodeURIComponent(id);} catch { /* preserve raw */ } if(!s.ids.includes(id)) add('LOCAL_ANCHOR',href); } }
 if (s.moduleWidth <= 0) add('HIDDEN_MODULE','Research is not visible');
 else if (s.scrollWidth > s.moduleWidth + 2) add('OVERFLOW',`${s.scrollWidth} > ${s.moduleWidth}`);
 if (!s.title.trim()) add('TITLE','Document title missing');
 if (/\bnoindex\b/i.test(s.robots+' '+s.headerRobots)) add('NOINDEX','Indexability directive found');
 if (!s.canonical) add('CANONICAL_MISSING','Canonical absent','warning');
 else { const c=resolveLink(s.canonical,s.url); if(!c || !isStore(c) || normalizedPath(c.pathname)!==normalizedPath(expected.path)) add('CANONICAL_DIFFERENT',s.canonical,'warning'); }
 return out;
}
export function auditResearchGraph(snapshots: ResearchSnapshot[]): Finding[] {
 const byPath = new Map(snapshots.map(s => [normalizedPath(new URL(s.url).pathname),s])); const out: Finding[]=[];
 for (const s of snapshots) for (const href of s.links) { const u=resolveLink(href,s.url); if(!u || !isStore(u) || !u.hash) continue; const dest=byPath.get(normalizedPath(u.pathname)); if(!dest) continue; let id=u.hash.slice(1); try{id=decodeURIComponent(id);}catch{} if(!dest.ids.includes(id)) out.push({code:'CROSS_ANCHOR',severity:'error',detail:`${s.url} -> ${u.href}`}); }
 return out;
}
export function classifyHttp(status: number, external: boolean): Severity | 'pass' { if(status>=200 && status<300) return 'pass'; if(status===429 || (external && [401,403,408,503].includes(status))) return 'warning'; return 'error'; }
