// Executes delivered JS against a minimal DOM stand-in; not visual/browser testing.
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'), html=fs.readFileSync(path.join(root,'docs/index.html'),'utf8'), dom={};
for(const m of html.matchAll(/\bid="([^"]+)"/g)){
 const e={value:'',textContent:'',hidden:false,disabled:false,handlers:{},attr:{},focus(){},scrollIntoView(){},setAttribute(k,v){this.attr[k]=v;},removeAttribute(k){delete this.attr[k];},addEventListener(k,f){(this.handlers[k]??=[]).push(f);}};
 Object.defineProperty(e,'innerHTML',{get(){return this.content||''},set(v){this.content=v;if(v.startsWith('<option'))this.value=v.match(/value="([^"]*)"/)[1]}});
 dom[m[1]]=e;
}
const classes=new Set();const context=vm.createContext({window:{},document:{getElementById:id=>{assert.ok(dom[id],id);return dom[id]},querySelectorAll:()=>[],body:{classList:{toggle(c){if(classes.has(c)){classes.delete(c);return false}classes.add(c);return true}}}},console});
for(const file of ['data.js','app.js','workspace.js'])vm.runInContext(fs.readFileSync(path.join(root,'docs',file),'utf8'),context,{filename:file});
const data=context.window.LAB_DATA;
const fire=(id,event='click',target={})=>{for(const f of dom[id].handlers[event]||[])f({target});};
const value=(id,v,event='change')=>{dom[id].value=v;fire(id,event);};
const pick=(id,v)=>fire(id,'click',{closest:()=>({dataset:{select:v}})});
const check=(v,label)=>{assert.ok(v,label);console.log('PASS '+label)};
const has=(id,s)=>dom[id].innerHTML.includes(s)||dom[id].textContent.includes(s);
const rows=id=>(dom[id].innerHTML.match(/<tr(?:\s|>)/g)||[]).length-1;
if(data.tickets){
 value('ticket-search','spooler','input');check(rows('tickets')===1&&has('tickets','SD-102'),'ticket text search');
 value('ticket-search','','input');value('ticket-status','Resolved');check(rows('tickets')===1&&has('tickets','SD-107'),'status filter');
 fire('reset');pick('tickets','SD-101');
 fire('checklist','change',{dataset:{check:'0'},checked:true});fire('review');
 check(has('timeline','Checklist: 1/4')&&has('activity-log','SD-101'),'checklist evidence logged');
 fire('escalate');check(has('detail','Escalated')&&has('activity-log','Escalation requested'),'simulated escalated lifecycle');
 fire('resolve');check(has('detail','Resolved')&&has('metrics','<strong>5</strong>')&&dom.resolve.disabled,'resolved lifecycle and metric');
 pick('devices','WS-01');check(has('endpoint-profile','Offline')&&has('endpoint-profile','45 GB'),'endpoint profile');
 value('deploy-device','WS-06');fire('deploy-preview');check(!dom['deploy-run'].disabled&&has('deploy-result','Insufficient'),'deployment preview');
 fire('deploy-run');check(has('deploy-result','Failure')&&has('activity-log','Deployment simulation'),'failed dry-run audit');
 value('deploy-device','WS-05');fire('deploy-preview');fire('deploy-run');check(has('deploy-result','Success'),'successful dry-run');
 fire('reset');check(rows('tickets')===7&&has('activity-log','No session activity')&&!has('checklist',' checked'),'reset clears extension state');
 fire('start-demo');check(!dom.guided.hidden&&has('guide-step','1 / 3'),'guided demo starts');
 fire('guide-next');fire('guide-next');check(has('timeline','Escalation requested')&&has('guide-step','3 / 3'),'guided actions execute');
 fire('guide-next');check(dom.guided.hidden,'guided completion exits');
 fire('reset');check(data.tickets.find(t=>t.id==='SD-101').status==='Open'&&data.deployments.length===3,'fixture remains unchanged');
}else{
 check(has('compliance-chart','67%')&&has('compliance-chart','1 unknown'),'compliance chart from fixture');
 fire('table-view');check(!dom['finding-table'].hidden&&dom['investigation-cards'].hidden,'table view switch');fire('cards-view');check(dom['finding-table'].hidden&&!dom['investigation-cards'].hidden,'cards view switch');
 const buttons=dom['severity-chart'].innerHTML;check(buttons.includes('Unknown')&&buttons.includes('High'),'severity chart');
 fire('severity-chart','click',{closest:()=>({dataset:{severity:'High'}})});check(rows('finding-table')===4,'interactive severity chart filter');
 value('severity','All severities');value('finding-search','MFA','input');check(rows('finding-table')===2&&has('investigation-cards','MFA disabled'),'finding search and cards');
 value('finding-search','','input');pick('investigation-cards',data.findings[0].id);check(has('permission-compare','Admin')&&has('permission-compare','Standard'),'permission comparison');
 value('inventory-search','U-03','input');check(rows('users')===1&&has('devices','EP-03'),'identity and device search');
 value('workflow-user','U-07');value('operation','Offboarding');fire('preview');check(has('wizard-compare','Disabled; None')&&has('wizard-stage','STEP 2'),'wizard before-after preview');
 fire('commit');value('audit-search','U-07','input');check(has('timeline','Offboarding')&&has('timeline','U-07')&&!has('timeline','U-01'),'audit search');
 fire('reset');check(has('wizard-stage','STEP 1')&&rows('users')===7&&data.users.find(u=>u.id==='U-07').permission==='Standard','reset and immutable inventory');
 fire('start-demo');check(!dom.guided.hidden&&has('guide-step','1 / 4'),'guided demo starts');
 fire('guide-next');fire('guide-next');check(has('wizard-compare','Standard')&&!dom.commit.disabled,'guided permission preview');
 fire('guide-next');check(has('timeline','Permission review')&&has('timeline','U-02')&&has('guide-step','4 / 4'),'guided audit workflow');
 fire('guide-next');check(dom.guided.hidden,'guided completion exits');
}
fire('theme');check(dom.theme.attr['aria-pressed']===(data.tickets?'true':'false'),'theme toggle');
fire('theme');check(dom.theme.attr['aria-pressed']===(data.tickets?'false':'true'),'theme restored');
