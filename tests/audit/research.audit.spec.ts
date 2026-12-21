import { test, expect } from '@playwright/test';
import { researchPages } from '../../data/research-pages';
import { auditResearch, auditResearchGraph, BASE, classifyHttp, isStore, normalizedPath, resolveLink, type ResearchSnapshot, type Finding } from '../../services/research-auditor';
import { captureResearch } from '../../services/research-extractor';
// Serial, opt-in, read-only. Avoid adding 49 navigations to every PR.
test.describe.configure({retries:0});
test('RESEARCH-AUDIT complete inventory and graph',async ({page,request},info)=>{
 test.setTimeout(25*60*1000);
 const findings: Finding[]=[]; const snapshots:ResearchSnapshot[]=[];
 for(const entry of researchPages){
  try{const s=await captureResearch(page,entry);snapshots.push(s);findings.push(...auditResearch(entry,s).map(f=>({...f,detail:`${entry.path}: ${f.detail}`}))); if(s.status===429){findings.push({code:'RATE_LIMIT',severity:'error',detail:'Store throttled; inventory audit incomplete'});break;}}
  catch(e){findings.push({code:'NAVIGATION',severity:'error',detail:`${entry.path}: ${String(e)}`});}
 }
 findings.push(...auditResearchGraph(snapshots));
 const covered=new Set(snapshots.map(s=>normalizedPath(new URL(s.url).pathname)));const targets=new Map<string,URL>();const fragments=new Map<string,Set<string>>();
 for(const s of snapshots) for(const href of s.links){const u=resolveLink(href,s.url);if(!u)continue;if(isStore(u)&&covered.has(normalizedPath(u.pathname)))continue; if(!isStore(u)&&process.env.RESEARCH_EXTERNAL!=='1')continue;const hash=u.hash.slice(1);u.hash='';targets.set(u.href,u);if(isStore(u)&&hash){const set=fragments.get(u.href)??new Set<string>();try{set.add(decodeURIComponent(hash));}catch{set.add(hash);}fragments.set(u.href,set);}}
 const blockedHosts=new Set<string>();
 for(const u of targets.values()){
  const external=!isStore(u);if(blockedHosts.has(u.host)){findings.push({code:'NOT_CHECKED',severity:'warning',detail:u.href});continue;}
  try{const resp=await request.get(u.href,{timeout:15000,maxRedirects:5,failOnStatusCode:false});const status=resp.status();const severity=classifyHttp(status,external);if(severity!=='pass')findings.push({code:'LINK_HTTP',severity,detail:`${status} ${u.href}`});if(status===429){blockedHosts.add(u.host);if(!external)findings.push({code:'RATE_LIMIT',severity:'error',detail:'Internal link audit incomplete'});} if(normalizedPath(new URL(resp.url()).pathname)!==normalizedPath(u.pathname))findings.push({code:'REDIRECT',severity:'warning',detail:`${u.href} -> ${resp.url()}`});if(!external&&status>=200&&status<300&&fragments.has(u.href)){const html=await resp.text();const actualIds=await page.evaluate(source=>Array.from(new DOMParser().parseFromString(source,'text/html').querySelectorAll('[id]'),el=>el.id),html);for(const anchor of fragments.get(u.href)??[]){if(!actualIds.includes(anchor))findings.push({code:'TARGET_ANCHOR',severity:'error',detail:`${u.href}#${anchor}`});}}await resp.dispose();}
  catch(e){findings.push({code:'LINK_UNCONFIRMED',severity:external?'warning':'error',detail:`${u.href}: ${String(e)}`});}
 }
 await info.attach('research-audit.json',{body:JSON.stringify({expected:researchPages.length,observed:snapshots.length,externalEnabled:process.env.RESEARCH_EXTERNAL==='1',distinctTargets:targets.size,findings},null,2),contentType:'application/json'});
 expect(snapshots.length,'Inventory coverage').toBe(researchPages.length);
 expect(findings.filter(x=>x.severity==='error')).toEqual([]);
});
