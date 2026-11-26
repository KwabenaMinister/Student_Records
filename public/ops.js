// Shared by the browser and the server so both apply changes identically.
export const TYPES=["Class Test","Quiz","Exam","Project Work","Assignment"];
export const DEFW={"Class Test":20,"Quiz":10,"Exam":50,"Project Work":20,"Assignment":0};
const clean=s=>String(s??"").replace(/\s+/g," ").trim().slice(0,80);
const byName=(a,b)=>a.name.localeCompare(b.name)||a.id.localeCompare(b.id);
export function newClass(o){return{name:clean(o.name),subject:clean(o.subject)||"General",weights:{...DEFW},students:[],assess:[]}}
export function applyOp(c,o){
  if(!c||!o)return false;
  switch(o.type){
    case"renameClass":{const n=clean(o.name);if(!n)return false;c.name=n;c.subject=clean(o.subject)||c.subject;return true}
    case"addStudents":{
      for(const s of(Array.isArray(o.list)?o.list:[]).slice(0,300)){const n=clean(s&&s.name),id=String(s&&s.id||"").slice(0,20);
        if(!n||!id||c.students.length>=500||c.students.some(x=>x.id===id))continue;c.students.push({id,name:n})}
      c.students.sort(byName);return true}
    case"renameStudent":{const s=c.students.find(x=>x.id===o.id),n=clean(o.name);if(!s||!n)return false;s.name=n;c.students.sort(byName);return true}
    case"removeStudent":c.students=c.students.filter(s=>s.id!==o.id);c.assess.forEach(a=>{if(a.sc)delete a.sc[o.id]});return true;
    case"addAssess":{const a=o.a||{},id=String(a.id||"").slice(0,20);if(!id||!TYPES.includes(a.type)||!(+a.max>0)||+a.max>1000)return false;
      if(c.assess.some(x=>x.id===id))return true;if(c.assess.length>=100)return false;
      c.assess.push({id,type:a.type,title:clean(a.title)||a.type,max:+a.max,sc:{}});return true}
    case"delAssess":c.assess=c.assess.filter(a=>a.id!==o.id);return true;
    case"setScore":{const a=c.assess.find(x=>x.id===o.aid);if(!a||!c.students.some(s=>s.id===o.sid))return false;a.sc=a.sc||{};
      if(o.v===null){delete a.sc[o.sid];return true}const v=Number(o.v);if(!Number.isFinite(v)||v<0||v>a.max)return false;a.sc[o.sid]=v;return true}
    case"setWeight":{if(!TYPES.includes(o.t))return false;c.weights[o.t]=Math.min(100,Math.max(0,Number(o.w)||0));return true}
  }
  return false;
}

// Rebuilds a clean class from untrusted data (used when restoring a backup).
export function sanitizeClass(d){
  if(!d||typeof d!=="object")return null;
  const c=newClass(d);if(!c.name)return null;
  for(const t of TYPES)if(d.weights&&Number.isFinite(Number(d.weights[t])))c.weights[t]=Math.min(100,Math.max(0,Number(d.weights[t])));
  const ids=new Set();
  for(const s of(Array.isArray(d.students)?d.students:[]).slice(0,500)){const n=clean(s&&s.name),id=String(s&&s.id||"").slice(0,20);if(n&&id&&!ids.has(id)){ids.add(id);c.students.push({id,name:n})}}
  c.students.sort(byName);
  const aids=new Set();
  for(const a of(Array.isArray(d.assess)?d.assess:[]).slice(0,100)){const id=String(a&&a.id||"").slice(0,20),max=Number(a&&a.max);
    if(!id||aids.has(id)||!TYPES.includes(a.type)||!(max>0&&max<=1000))continue;aids.add(id);
    const sc={};for(const[k,v]of Object.entries(a.sc||{})){const x=Number(v);if(ids.has(k)&&v!==null&&v!==""&&Number.isFinite(x)&&x>=0&&x<=max)sc[k]=x}
    c.assess.push({id,type:a.type,title:clean(a.title)||a.type,max,sc})}
  return c;
}
