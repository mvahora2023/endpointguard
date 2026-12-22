/* All workspace actions are local, simulated and resettable. */
let guideIndex=-1;
const isSecurity=Boolean(baseline.findings);
const toggleTheme=()=>{
    const cls=isSecurity?'light':'dark';
    const active=document.body.classList.toggle(cls);
    const dark=isSecurity?!active:active;
    byId('theme').textContent=dark?'Theme: light':'Theme: dark';
    byId('theme').setAttribute('aria-pressed',String(dark));
};
byId('theme').addEventListener('click',toggleTheme);
if(isSecurity){byId('theme').textContent='Theme: light';byId('theme').setAttribute('aria-pressed','true');}
function jump(id){const e=byId(id);e.scrollIntoView({block:'start'});}
function showGuide(){
    const s=guideSteps[guideIndex];
    byId('guided').hidden=guideIndex<0;
    if(!s)return;
    byId('guide-step').textContent='GUIDED DEMO · '+(guideIndex+1)+' / '+guideSteps.length;
    byId('guide-title').textContent=s.title;byId('guide-text').textContent=s.text;
    byId('guide-next').textContent=s.button;
}
function exitGuide(){guideIndex=-1;showGuide();}
byId('start-demo').addEventListener('click',()=>{reset();resetWorkspace();guideIndex=0;guideSteps[0].enter?.();showGuide();jump('guided');byId('guide-next').focus();});
byId('guide-next').addEventListener('click',()=>{const s=guideSteps[guideIndex];if(!s)return;s.run?.();if(++guideIndex>=guideSteps.length){exitGuide();byId('start-demo').focus();return;}guideSteps[guideIndex].enter?.();showGuide();});
byId('guide-exit').addEventListener('click',()=>{exitGuide();byId('start-demo').focus();});
byId('reset').addEventListener('click',()=>{resetWorkspace();exitGuide();});
for(const a of document.querySelectorAll('nav a'))a.addEventListener('click',()=>{for(const link of document.querySelectorAll('nav a'))link.removeAttribute('aria-current');a.setAttribute('aria-current','true');});
function renderWizard(payload){
    if(!payload){byId('wizard-stage').textContent='STEP 1 · Select account and action';byId('wizard-compare').innerHTML='';return;}
    const {user:u,after,op}=payload;
    byId('wizard-stage').textContent='STEP 2 · Review the proposed change before recording';
    byId('wizard-compare').innerHTML='<div class="compare"><div><small>Current · '+esc(u.id)+'</small>'+esc(u.state+' / '+u.permission)+'</div><div><small>Proposed · '+esc(op)+'</small>'+esc(after)+'</div></div>';
}
function syncWorkspace(list){
    const m=baseline.metrics,bad=m.devices-m.compliant-m.unknownDevices;
    byId('compliance-chart').innerHTML='<div class="ring-wrap"><div class="ring" style="--ok:'+(m.compliant/m.devices*100)+'%;--bad:'+((m.compliant+bad)/m.devices*100)+'%"><div>'+Math.round(m.compliant/m.devices*100)+'%<small>compliant</small></div></div><div class="legend"><span><i class="dot" style="background:#159670"></i>'+m.compliant+' compliant</span><span><i class="dot" style="background:#da785d"></i>'+bad+' noncompliant</span><span><i class="dot" style="background:#9b91b5"></i>'+m.unknownDevices+' unknown</span></div></div>';
    byId('severity-chart').innerHTML=['High','Medium','Unknown'].map(s=>{const n=count(baseline.findings,'severity',s);return '<div class="chart-bar"><button class="linkbtn" data-severity="'+s+'">'+s+'</button><span class="chart-track" aria-hidden="true"><i style="width:'+(100*n/m.findings)+'%"></i></span><strong>'+n+'</strong></div>';}).join('');
    byId('investigation-cards').innerHTML=(list||baseline.findings).map(f=>'<article class="risk-card"><div>'+tag(f.severity)+' <small>'+esc(f.subject)+'</small><h3>'+esc(f.issue)+'</h3><p>'+esc(f.action)+'</p></div>'+choose(f.id,'Review')+'</article>').join('')||'<p class="muted">No matching findings.</p>';
    const u=find(baseline.users,selected);
    byId('permission-compare').innerHTML=u?'<div class="compare"><div><small>Observed permission</small>'+esc(u.permission)+'</div><div><small>Expected permission</small>'+esc(u.state==='Disabled'?'None':u.role==='Support'?'Support':'Standard')+'</div></div>':'';
}
function setFindingView(tableView){byId("finding-table").hidden=!tableView;byId("investigation-cards").hidden=tableView;byId("table-view").setAttribute("aria-pressed",String(tableView));byId("cards-view").setAttribute("aria-pressed",String(!tableView));}
byId("table-view").addEventListener("click",()=>setFindingView(true));byId("cards-view").addEventListener("click",()=>setFindingView(false));
function resetWorkspace(){setFindingView(false);renderWizard(null);render();}
byId('severity-chart').addEventListener('click',e=>{const b=e.target.closest('[data-severity]');if(!b)return;byId('severity').value=b.dataset.severity;render();jump('findings');});
byId('investigation-cards').addEventListener('click',e=>{
    const b=e.target.closest('[data-select]'),f=b&&find(baseline.findings,b.dataset.select);if(!f)return;
    selectedFinding=f.id;selected=f.subject;render();byId('remediate').focus();
});
const guideSteps=[
    {title:'Review excess privilege',text:'U-02 is staff with Admin permissions. Compare observed access with the expected Standard permission.',button:'Log remediation proposal',enter:()=>{const f=baseline.findings.find(f=>f.issue==='Excess privilege');selected=f.subject;selectedFinding=f.id;render();jump('findings');},run:()=>addAudit('U-02 remediation proposal: Confirm role and ticket approval; propose least-privilege access.')},
    {title:'Preview an access change',text:'Use Permission review to compare current access with proposed Standard access. This does not modify an account.',button:'Preview permission change',enter:()=>{byId('workflow-user').value='U-02';byId('operation').value='Permission review';invalidate();},run:()=>preview()},
    {title:'Record the dry-run audit',text:'Review the proposed change in the wizard. Record an audit decision, not an account change.',button:'Record dry-run audit',run:()=>{if(proposal){addAudit(proposal);invalidate();byId('proposal').textContent='Dry-run audit recorded; inventory unchanged.';}}},
    {title:'Demo complete',text:'The audit timeline records both proposals. Original account and compliance evidence stays unchanged.',button:'Finish demo'}
];
resetWorkspace();
