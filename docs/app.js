'use strict';
const baseline = window.LAB_DATA;
const byId = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tag = v => {
    const bad=['P1','Offline','Failure','High','At risk','Noncompliant','Yes (escalate)'];
    const warn=['P2','Attention','Medium','Unknown','Investigating'];
    const good=['Healthy','Success','Compliant','Resolved'];
    return '<span class="tag '+(bad.includes(v)?'bad':warn.includes(v)?'warn':good.includes(v)?'good':'neutral')+'">'+esc(v)+'</span>';
};
const metric = (label,num,note) => '<div class="metric"><span>'+esc(label)+'</span><strong>'+esc(num)+'</strong><small>'+esc(note)+'</small></div>';
const kv = values => '<dl class="kv">'+Object.entries(values).map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl>';
const timeline = rows => '<ol class="timeline">'+rows.map(r=>'<li><small>'+esc(r[0])+'</small>'+esc(r[1])+'</li>').join('')+'</ol>';
const options = (id, values) => {
    byId(id).innerHTML=values.map(v=>'<option value="'+esc(v)+'">'+esc(v)+'</option>').join('');
};
const table = (headers,rows) => '<div class="table-wrap"><table><thead><tr>'+headers.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table></div>';
const cells = arr => arr.map(v=>'<td>'+v+'</td>').join('');
const choose = (id,label) => '<button type="button" class="linkbtn" data-select="'+esc(id)+'">'+esc(label)+'</button>';
const find = (rows,id) => rows.find(r=>r.id===id);
const count = (rows,key,val) => rows.filter(r=>r[key]===val).length;
let selected, selectedFinding, activity, proposal;
function reset(){
    selected=baseline.findings[0]?.subject;selectedFinding=baseline.findings[0]?.id;
    activity=[];proposal=null;byId('finding-search').value='';byId('inventory-search').value='';byId('audit-search').value='';
    options('client',['All clients',...new Set(baseline.findings.map(f=>f.client))]);
    options('severity',['All severities','High','Medium','Unknown']);
    options('sort',['Severity','Client','Record']);
    options('workflow-user',baseline.users.map(u=>u.id));
    options('operation',['Onboarding','Offboarding','Permission review']);
    invalidate();byId('feedback').textContent='All changes are temporary, simulated audit entries.';
    render();
}
function render(){
    const m=baseline.metrics;
    byId('metrics').innerHTML=metric('Compliant endpoints',m.compliant+' / '+m.devices,m.unknownDevices+' unknown')+metric('Identities at risk',m.atRisk+' / '+m.users,'Detected by Java')+metric('Policy findings',m.findings,m.high+' high severity')+metric('High severity',m.high,'Review and escalate');
    const c=byId('client').value,s=byId('severity').value,sort=byId('sort').value,rank={High:0,Medium:1,Unknown:2};
    const q=byId('finding-search').value.trim().toLowerCase();
    const list=baseline.findings.filter(f=>(c==='All clients'||f.client===c)&&(s==='All severities'||f.severity===s)&&(!q||[f.subject,f.issue,f.client,f.severity].join(' ').toLowerCase().includes(q))).sort((a,b)=>sort==='Severity'?rank[a.severity]-rank[b.severity]||a.id.localeCompare(b.id):sort==='Client'?a.client.localeCompare(b.client)||a.id.localeCompare(b.id):a.subject.localeCompare(b.subject)||a.id.localeCompare(b.id));
    byId('matches').textContent=list.length+' of '+baseline.findings.length+' findings';
    byId('finding-table').innerHTML=table(['Record / finding','Client','Severity'],list.map(f=>'<tr'+(f.id===selectedFinding?' class="selected"':'')+'>'+cells([choose(f.id,f.subject)+'<div>'+esc(f.issue)+'</div>',esc(f.client),tag(f.severity)])+'</tr>'));
    const u=find(baseline.users,selected),d=find(baseline.devices,selected);
    const f=find(baseline.findings,selectedFinding);
    const record=u||d;
    byId('detail').innerHTML=record?'<p>'+tag(record.assessment)+(f?' '+tag(f.severity):'')+'</p><h3>'+esc(record.id+(f?' · '+f.issue:''))+'</h3>'+kv(u?{'Client':u.client,'Role':u.role,'Account state':u.state,'MFA':u.mfa,'Permission':u.permission}: {'Client':d.client,'Owner':d.owner,'Encryption':d.encryption,'Updates':d.updates,'Evidence':d.evidence})+(f?'<div class="callout">'+esc(f.action)+'</div>':'<p class="muted">Select a finding to propose a remediation.</p>'):'<p>No evidence selected.</p>';
    byId('remediate').disabled=!f;byId('escalate').disabled=!f;
    const iq=byId('inventory-search').value.trim().toLowerCase();
    const inventoryMatch=r=>!iq||Object.values(r).join(' ').toLowerCase().includes(iq);
    byId('devices').innerHTML=baseline.devices.filter(inventoryMatch).map(d=>'<article class="device"><div class="device-top"><h3>'+choose(d.id,d.id)+'</h3>'+tag(d.assessment)+'</div><p>'+esc(d.client)+' · '+esc(d.owner)+'</p><p>Encryption: '+esc(d.encryption)+' · Updates: '+esc(d.updates)+'</p><p>Evidence: '+esc(d.evidence)+'</p></article>').join('');
    byId('users').innerHTML=table(['User','Client','Role','State','MFA','Permission','Assessment'],baseline.users.filter(inventoryMatch).map(u=>'<tr>'+cells([choose(u.id,u.id),esc(u.client),esc(u.role),esc(u.state),esc(u.mfa),esc(u.permission),tag(u.assessment)])+'</tr>'));
    byId('timeline').innerHTML=timeline([...baseline.audit.map(a=>['PowerShell fixture • '+a.time+' • '+a.id,a.user+' — '+a.action+': '+a.before+' → '+a.after+' ('+a.result+')']),...activity].filter(r=>r.join(' ').toLowerCase().includes(byId('audit-search').value.trim().toLowerCase())));
    byId('warnings').textContent='Java validation: '+baseline.warnings.length+' rejected or invalid record warnings. '+baseline.warnings.join('; ');
    if(typeof syncWorkspace==='function')syncWorkspace(list);
}
function invalidate(){proposal=null;byId('proposal').textContent='Select a user and an operation, then preview.';byId('commit').disabled=true;if(typeof renderWizard==='function')renderWizard(null);}
function preview(){
    const u=find(baseline.users,byId('workflow-user').value),op=byId('operation').value;if(!u)return;
    const after=op==='Offboarding'?'Disabled; None':op==='Onboarding'?'Active; '+(u.role==='Support'?'Support':'Standard')+'; verify MFA':u.state+'; '+(u.state==='Disabled'?'None':u.role==='Support'?'Support':'Standard');
    proposal=u.id+' — '+op+': '+u.state+'; '+u.permission+' → '+after+'. Requires authorized approval; no account changes.';
    byId('proposal').textContent=proposal;byId('commit').disabled=false;if(typeof renderWizard==='function')renderWizard({user:u,after,op});
}
function addAudit(message){activity.push(['Browser demo • step '+(activity.length+1),message]);render();}
for(const id of ['finding-table','users','devices'])byId(id).addEventListener('click',e=>{const b=e.target.closest('[data-select]');if(!b)return;const f=find(baseline.findings,b.dataset.select);selectedFinding=f?.id;selected=f?.subject||b.dataset.select;render();byId('feedback').textContent='Evidence selected: '+selected; if(f)byId('remediate').focus();else byId('detail').scrollIntoView({block:'nearest'});});
for(const id of ['finding-search','inventory-search','audit-search'])byId(id).addEventListener('input',render);
for(const id of ['client','severity','sort'])byId(id).addEventListener('change',render);
byId('remediate').addEventListener('click',()=>{const f=find(baseline.findings,selectedFinding);if(f){addAudit(f.subject+' remediation proposal: '+f.action);byId('feedback').textContent='Remediation proposal logged; baseline evidence unchanged.';}});
byId('escalate').addEventListener('click',()=>{const f=find(baseline.findings,selectedFinding);if(f){addAudit(f.subject+' escalation: '+f.issue+' → authorized security or IT lead.');byId('feedback').textContent='Escalation logged; baseline evidence unchanged.';}});
for(const id of ['operation','workflow-user'])byId(id).addEventListener('change',invalidate);
byId('preview').addEventListener('click',preview);byId('commit').addEventListener('click',()=>{if(proposal){addAudit(proposal);invalidate();byId('proposal').textContent='Dry-run audit recorded; inventory unchanged.';}});
byId('reset').addEventListener('click',reset);reset();
