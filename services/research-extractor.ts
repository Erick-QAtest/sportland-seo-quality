import type { Page } from '@playwright/test';
import type { ResearchPage } from '../data/research-pages';
import type { ResearchSnapshot } from './research-auditor';
export async function captureResearch(page: Page, expected: ResearchPage): Promise<ResearchSnapshot> {
 const response=await page.goto(expected.path,{waitUntil:'domcontentloaded',timeout:45000});
 const selector=`[id="${expected.anchor}"]`;
 const module=page.locator(selector);
 // Wait for the actual component, not networkidle (ads can keep requests open).
 await module.first().waitFor({state:'attached',timeout:10000}).catch(()=>undefined);
 const snapshot=await page.evaluate((sel)=>{
   const elements=document.querySelectorAll<HTMLElement>(sel); const el=elements[0];
   return {moduleCount:elements.length,text:el?.innerText??'',heading:el?.querySelector('h2,h3')?.textContent??'',links:Array.from(el?.querySelectorAll('a[href]')??[],a=>a.getAttribute('href')??''),ids:Array.from(document.querySelectorAll('[id]'),x=>x.id),declaredLanguage:el?.getAttribute('lang')??null,moduleWidth:el?.clientWidth??0,scrollWidth:el?.scrollWidth??0,canonical:document.querySelector('link[rel="canonical"]')?.getAttribute('href')??null,robots:document.querySelector('meta[name="robots"]')?.getAttribute('content')??'',title:document.title};
 },selector);
 return {...snapshot,url:page.url(),status:response?.status()??0,headerRobots:response?.headers()['x-robots-tag']??''};
}
