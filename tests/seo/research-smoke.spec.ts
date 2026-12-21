import { test, expect } from '@playwright/test';
import { researchPages } from '../../data/research-pages';
import { auditResearch } from '../../services/research-auditor';
import { captureResearch } from '../../services/research-extractor';
// Representative pages only on PR gate; full 49-page suite is on demand.
const samples=['sportland-research-sr-002','sl-sole-taxonomy-evidence','sl-durability-evidence'];
for (const entry of researchPages.filter(x=>samples.includes(x.anchor))) {
 test(`RESEARCH-SMOKE ${entry.anchor} mobile`,async ({page},info)=>{
  await page.setViewportSize({width:390,height:844});
  const snapshot=await captureResearch(page,entry);
  const findings=auditResearch(entry,snapshot);
  await info.attach('research-findings',{body:JSON.stringify(findings,null,2),contentType:'application/json'});
  expect(findings.filter(x=>x.severity==='error')).toEqual([]);
 });
}
