(()=>{'use strict';const KEY='mathezeitLessonPlansV1',uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,9),duration=n=>Math.max(1,Math.min(180,Math.round(Number(n)||5))),str=(v,n=200)=>String(v??'').slice(0,n),validId=id=>typeof id==='string'&&/^(?:[egib]:[\w-]+|[a-z][a-z0-9_-]*|custom)$/.test(id);
function step(e={}){return {id:uid(),material:validId(e.material||e.id)?(e.material||e.id):'custom',title:str(e.title||'Neue Phase'),minutes:duration(e.minutes??5),phase:str(e.phase,80),social:str(e.social,80),notes:str(e.notes,4000),instruction:str(e.instruction,2000)}}
function lesson(title='Meine Stunde'){return {id:uid(),title,subject:'',grade:'',goal:'',steps:[]}}
function clean(x){if(!x||!Array.isArray(x.lessons))return null;const lessons=x.lessons.slice(0,200).filter(l=>l&&typeof l.id==='string'&&Array.isArray(l.steps)).map(l=>({...lesson(str(l.title)||'Meine Stunde'),id:l.id,subject:str(l.subject),grade:str(l.grade),goal:str(l.goal,4000),steps:l.steps.slice(0,200).map(p=>({...step(p),id:typeof p.id==='string'?p.id:uid()}))}));if(!lessons.length)return null;return {active:lessons.some(l=>l.id===x.active)?x.active:lessons[0].id,lessons}}
function load(){try{const x=clean(JSON.parse(window.mzPlanCloud?window.mzPlanCloud.read('lessons',KEY):localStorage.getItem(KEY)));if(x)return x}catch{}const l=lesson();return {active:l.id,lessons:[l]}}
function save(x){try{const raw=JSON.stringify(x);if(window.mzPlanCloud)return window.mzPlanCloud.write('lessons',KEY,raw);localStorage.setItem(KEY,raw);return true}catch{return false}}
function current(x){return x.lessons.find(l=>l.id===x.active)||x.lessons[0]}
function add(e){const x=load(),l=current(x);l.steps.push(step(e));return {ok:save(x),count:l.steps.length,title:l.title}}
function move(l,i,j){if(i<0||j<0||i>=l.steps.length||j>=l.steps.length)return false;l.steps.splice(j,0,l.steps.splice(i,1)[0]);return true}
window.mzLessonStore={load,save,current,add,move,lesson,step,clean,duration,key:KEY};
})();