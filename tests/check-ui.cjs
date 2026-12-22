// Dependency-free test harness for JS rendering and event handlers.
// This stubs DOM operations; it does NOT test a real browser or CSS layout.
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const name=path.basename(root);
const html=fs.readFileSync(path.join(root,'docs/index.html'),'utf8');
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
const dom={};
for(const id of ids){
    const obj={value:'',textContent:'',disabled:false,handlers:{},focus(){},scrollIntoView(){},addEventListener(event,fn){this.handlers[event]=fn;}};
    Object.defineProperty(obj,'innerHTML',{get(){return this.content||'';},set(v){this.content=v;if(v.startsWith('<option'))this.value=v.match(/value="([^"]*)"/)[1];}});
    dom[id]=obj;
}
const context=vm.createContext({window:{},document:{getElementById:id=>{assert.ok(dom[id],'unknown DOM id '+id);return dom[id];}},console});
for(const file of ['data.js','app.js'])vm.runInContext(fs.readFileSync(path.join(root,'docs',file),'utf8'),context,{filename:file});
const data=context.window.LAB_DATA;
function check(value,label){assert.ok(value,label);console.log('PASS '+label);}
function click(id){dom[id].handlers.click();}
function select(id,v){dom[id].value=v;dom[id].handlers.change();}
function pick(id,v){dom[id].handlers.click({target:{closest:()=>({dataset:{select:v}})}});}
function rows(id){return (dom[id].innerHTML.match(/<tr(?:\s|>)/g)||[]).length-1;}
function has(id,s){return dom[id].innerHTML.includes(s);}
function metrics(){return [...dom.metrics.innerHTML.matchAll(/<strong>(.*?)<\/strong>/g)].map(x=>x[1]).join('|');}
if(data.tickets){
    check(rows('tickets')===data.metrics.tickets && metrics()==='6|2|2|1','Java counts rendered');
    check((dom.devices.innerHTML.match(/<article/g)||[]).length===6 && rows('deployments')===3,'health and deployments rendered');
    select('client','Aster Works');select('priority','P1');check(rows('tickets')===1 && has('tickets','SD-101'),'combined filters');
    pick('tickets','SD-101');click('review');check(has('timeline','Diagnostic review documented'),'diagnostic timeline');
    select('client','All clients');select('priority','P3');pick('tickets','SD-105');click('escalate');
    check(has('timeline','Escalation requested')&&metrics()==='6|2|3|1','escalation updates timeline and count');
    check(has('deployments','Failure'),'failed deployment rendered');
    click('reset');check(rows('tickets')===7 && metrics()==='6|2|2|1','reset restores baseline');
}else{
    check(rows('finding-table')===data.metrics.findings && metrics()==='4 / 6|3 / 7|7|4','Java counts rendered');
    check(rows('users')===7 && (dom.devices.innerHTML.match(/<article/g)||[]).length===6,'inventory rendered');
    select('severity','High');check(rows('finding-table')===4,'severity filter');
    select('client','Aster Works');check(rows('finding-table')===1,'combined filter');
    pick('finding-table',data.findings.find(f=>f.issue==='Excess privilege').id);
    check(has('detail','Excess privilege'),'excess privilege detail');
    click('remediate');check(has('timeline','remediation proposal'),'remediation audit');
    click('escalate');check(has('timeline','authorized security or IT lead'),'escalation audit');
    click('reset');select('sort','Record');
    const records=[...dom['finding-table'].innerHTML.matchAll(/data-select="[^"]+">([^<]+)/g)].map(m=>m[1]);
    check(records.join('|')===[...records].sort().join('|'),'record sort');
    select('workflow-user','U-07');select('operation','Offboarding');click('preview');
    check(dom.proposal.textContent.includes('Disabled; None')&&!dom.commit.disabled,'offboarding dry-run preview');
    click('commit');check(has('timeline','U-07') && data.users.find(u=>u.id==='U-07').permission==='Standard','audit leaves baseline inventory unchanged');
    click('reset');check((dom.timeline.innerHTML.match(/<li>/g)||[]).length===3,'reset restores original audit');
}
const assets=[...html.matchAll(/(?:href|src)="([^"#]+)"/g)].map(m=>m[1]).filter(a=>a!=='https://github.com/mvahora2023/'+name.toLowerCase());
check(assets.every(a=>!a.includes(':')&&fs.existsSync(path.join(root,'docs',a))),'relative local assets exist; no remote dependencies');
