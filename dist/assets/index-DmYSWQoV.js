(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))r(i);new MutationObserver(i=>{for(const n of i)if(n.type==="childList")for(const s of n.addedNodes)s.tagName==="LINK"&&s.rel==="modulepreload"&&r(s)}).observe(document,{childList:!0,subtree:!0});function a(i){const n={};return i.integrity&&(n.integrity=i.integrity),i.referrerPolicy&&(n.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?n.credentials="include":i.crossOrigin==="anonymous"?n.credentials="omit":n.credentials="same-origin",n}function r(i){if(i.ep)return;i.ep=!0;const n=a(i);fetch(i.href,n)}})();function B(){try{typeof globalThis<"u"&&globalThis.lucide&&typeof globalThis.lucide.createIcons=="function"&&globalThis.lucide.createIcons()}catch(e){console.warn("Lucide icons initialization warning:",e)}}const X=new Set(["fcfs","sjf","srtf","priority","priority-preemptive","round-robin","hrn"]);function pe(e){const t=new TextEncoder().encode(e);let a="";return t.forEach(r=>{a+=String.fromCharCode(r)}),btoa(a).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}function ce(e){const t=e.replace(/-/g,"+").replace(/_/g,"/")+"===".slice((e.length+3)%4),a=atob(t),r=Uint8Array.from(a,i=>i.charCodeAt(0));return new TextDecoder().decode(r)}const U={STORAGE_KEY:"cpu_scheduling_workspace_v1",saveWorkspace(e){try{const t=typeof globalThis<"u"?globalThis.localStorage:null;if(!t||!e)return!1;const a={selectedAlgorithm:X.has(e.selectedAlgorithm)?e.selectedAlgorithm:"fcfs",timeQuantum:Number(e.timeQuantum)||2,priorityOrder:e.priorityOrder==="desc"?"desc":"asc",processes:Array.isArray(e.processes)?e.processes:[]};return t.setItem(this.STORAGE_KEY,JSON.stringify(a)),!0}catch{return!1}},loadWorkspace(){try{const e=typeof globalThis<"u"?globalThis.localStorage:null;if(!e)return null;const t=e.getItem(this.STORAGE_KEY);if(!t)return null;const a=JSON.parse(t);return!a||!Array.isArray(a.processes)||a.processes.length===0?null:{selectedAlgorithm:X.has(a.selectedAlgorithm)?a.selectedAlgorithm:"fcfs",timeQuantum:Math.max(1,parseInt(a.timeQuantum,10)||2),priorityOrder:a.priorityOrder==="desc"?"desc":"asc",processes:a.processes.map((r,i)=>({pid:String(r.pid||`P${i+1}`).trim().toUpperCase(),arrivalTime:r.arrivalTime??0,burstTime:r.burstTime??1,priority:r.priority??i+1}))}}catch{return null}},encodeShareHash(e){const t={a:X.has(e.selectedAlgorithm)?e.selectedAlgorithm:"fcfs",q:Math.max(1,parseInt(e.timeQuantum,10)||2),o:e.priorityOrder==="desc"?"desc":"asc",p:(e.processes||[]).map(a=>[String(a.pid||"").trim().toUpperCase(),Number(a.arrivalTime)||0,Math.max(1,Number(a.burstTime)||1),Math.max(1,Number(a.priority)||1)])};return`#sim=${pe(JSON.stringify(t))}`},decodeShareHash(e){try{if(!e||!String(e).startsWith("#sim="))return null;const t=String(e).slice(5).trim();if(!t)return null;const a=JSON.parse(ce(t));return!a||!Array.isArray(a.p)||a.p.length===0?null:{selectedAlgorithm:X.has(a.a)?a.a:"fcfs",timeQuantum:Math.max(1,parseInt(a.q,10)||2),priorityOrder:a.o==="desc"?"desc":"asc",processes:a.p.slice(0,50).map((r,i)=>({pid:String(r[0]||`P${i+1}`).trim().toUpperCase(),arrivalTime:Math.max(0,parseInt(r[1],10)||0),burstTime:Math.max(1,parseInt(r[2],10)||1),priority:Math.max(1,parseInt(r[3],10)||1)}))}}catch{return null}}},le={validateProcesses(e,t="fcfs",a=2){const r=[];if(!Array.isArray(e)||e.length===0)return r.push("Minimal harus ada 1 proses untuk menjalankan simulasi."),{isValid:!1,errors:r};e.length>50&&r.push("Jumlah proses maksimal yang direkomendasikan adalah 50 proses.");const i=new Set,n=new Set;if(e.forEach((s,m)=>{const l=m+1,f=String(s.pid||"").trim();if(!f)r.push(`Baris #${l}: Process ID (PID) tidak boleh kosong.`);else{const d=f.toLowerCase();i.has(d)?n.add(f):i.add(d)}const u=Number(s.arrivalTime);isNaN(u)||s.arrivalTime===""||s.arrivalTime===null||s.arrivalTime===void 0?r.push(`Baris #${l} (${f||"Tanpa PID"}): Arrival Time harus diisi angka.`):Number.isInteger(u)?u<0&&r.push(`Baris #${l} (${f||"Tanpa PID"}): Arrival Time tidak boleh bernilai negatif (>= 0).`):r.push(`Baris #${l} (${f||"Tanpa PID"}): Arrival Time harus berupa bilangan bulat.`);const p=Number(s.burstTime);if(isNaN(p)||s.burstTime===""||s.burstTime===null||s.burstTime===void 0?r.push(`Baris #${l} (${f||"Tanpa PID"}): Burst Time harus diisi angka.`):Number.isInteger(p)?p<=0&&r.push(`Baris #${l} (${f||"Tanpa PID"}): Burst Time harus berupa bilangan positif (> 0).`):r.push(`Baris #${l} (${f||"Tanpa PID"}): Burst Time harus berupa bilangan bulat.`),t==="priority"||t==="priority-preemptive"){const d=Number(s.priority);isNaN(d)||s.priority===""||s.priority===null||s.priority===void 0?r.push(`Baris #${l} (${f||"Tanpa PID"}): Priority harus diisi angka pada Priority Scheduling.`):Number.isInteger(d)?d<1&&r.push(`Baris #${l} (${f||"Tanpa PID"}): Priority minimal bernilai 1 (angka lebih kecil = prioritas lebih tinggi).`):r.push(`Baris #${l} (${f||"Tanpa PID"}): Priority harus berupa bilangan bulat.`)}}),n.size>0){const s=Array.from(n).join(", ");r.push(`Terdapat Process ID duplikat: ${s}. Setiap proses harus memiliki PID yang unik.`)}if(t==="round-robin"){const s=Number(a);isNaN(s)||a===""||a===null||a===void 0?r.push("Time Quantum harus diisi angka untuk algoritma Round Robin."):Number.isInteger(s)?s<=0&&r.push("Time Quantum harus berupa bilangan bulat positif (> 0)."):r.push("Time Quantum harus berupa bilangan bulat.")}return{isValid:r.length===0,errors:r}}},S={calculateTAT:(e,t)=>Number(e)-Number(t),calculateWT:(e,t)=>Number(e)-Number(t),calculateRT:(e,t)=>Number(e)-Number(t),calculateAverage:e=>{if(!e||e.length===0)return 0;const t=e.reduce((a,r)=>a+Number(r),0);return parseFloat((t/e.length).toFixed(2))},calculateSystemMetrics:(e=[],t=0,a=0)=>{const r=Number(a)||0;let i=0,n=0,s=0,m=null,l=!1;for(const p of e){const d=Number(p.duration??p.end-p.start)||0;if(p.isIdle||p.pid==="IDLE"){n+=d,m!==null&&(l=!0);continue}i+=d,m!==null&&(p.pid!==m||l)&&s++,m=p.pid,l=!1}const f=r>0?parseFloat((i/r*100).toFixed(2)):0,u=r>0?parseFloat((t/r).toFixed(4)):0;return{totalBusyTime:i,totalIdleTime:n,cpuUtilization:f,throughput:u,contextSwitches:s}}};function me(e){const t=e.map((u,p)=>({pid:String(u.pid).trim().toUpperCase(),arrivalTime:Number(u.arrivalTime),burstTime:Number(u.burstTime),priority:u.priority!==void 0&&u.priority!==""?Number(u.priority):null,originalIndex:p}));t.sort((u,p)=>u.arrivalTime!==p.arrivalTime?u.arrivalTime-p.arrivalTime:u.originalIndex-p.originalIndex);let a=0;const r=[],i=[],n=[];t.forEach(u=>{if(a<u.arrivalTime){const y=a,c=u.arrivalTime,$=c-y;r.push({pid:"IDLE",start:y,end:c,duration:$,isIdle:!0}),n.push({stepNumber:n.length+1,time:y,type:"IDLE",pid:"IDLE",title:"CPU IDLE (Menganggur)",description:`CPU menganggur dari t=${y} hingga t=${c} karena belum ada proses yang tiba di Ready Queue. Proses ${u.pid} baru tiba pada t=${u.arrivalTime}.`,start:y,end:c}),a=c}const p=a,d=p+u.burstTime,o=p,b=d,h=S.calculateTAT(b,u.arrivalTime),g=S.calculateWT(h,u.burstTime),v=S.calculateRT(o,u.arrivalTime);a=d,r.push({pid:u.pid,start:p,end:d,duration:u.burstTime,isIdle:!1}),i.push({pid:u.pid,arrivalTime:u.arrivalTime,burstTime:u.burstTime,priority:u.priority,firstStartTime:o,completionTime:b,turnaroundTime:h,waitingTime:g,responseTime:v,originalIndex:u.originalIndex}),n.push({stepNumber:n.length+1,time:p,type:"EXECUTE",pid:u.pid,title:`Eksekusi Proses ${u.pid}`,description:`Proses ${u.pid} (AT=${u.arrivalTime}, BT=${u.burstTime}) mulai dieksekusi pada t=${p} dan selesai pada t=${d}.`,start:p,end:d,ct:b,tat:h,wt:g,rt:v})}),i.sort((u,p)=>u.originalIndex-p.originalIndex);const s=S.calculateAverage(i.map(u=>u.waitingTime)),m=S.calculateAverage(i.map(u=>u.turnaroundTime)),l=S.calculateAverage(i.map(u=>u.responseTime)),f=S.calculateSystemMetrics(r,i.length,a);return{algorithm:"fcfs",algorithmName:"FCFS (FIFO)",ganttChart:r,processResults:i,averageWaitingTime:s,averageTurnaroundTime:m,averageResponseTime:l,systemMetrics:f,steps:n,totalExecutionTime:a}}function be(e){const t=e.map((d,o)=>({pid:String(d.pid).trim().toUpperCase(),arrivalTime:Number(d.arrivalTime),burstTime:Number(d.burstTime),priority:d.priority!==void 0&&d.priority!==""?Number(d.priority):null,originalIndex:o,isCompleted:!1})),a=t.length;let r=0,i=0;const n=[],s=[],m=[];for(;r<a;){const d=t.filter(T=>!T.isCompleted&&T.arrivalTime<=i);if(d.length===0){const T=t.filter(C=>!C.isCompleted),w=Math.min(...T.map(C=>C.arrivalTime)),P=i,A=w,R=A-P;n.push({pid:"IDLE",start:P,end:A,duration:R,isIdle:!0}),m.push({stepNumber:m.length+1,time:P,type:"IDLE",pid:"IDLE",title:"CPU IDLE (Menganggur)",description:`CPU menganggur dari t=${P} hingga t=${A} karena antrean siap (Ready Queue) kosong. Proses berikutnya baru tiba pada t=${w}.`,start:P,end:A}),i=w;continue}d.sort((T,w)=>T.burstTime!==w.burstTime?T.burstTime-w.burstTime:T.arrivalTime!==w.arrivalTime?T.arrivalTime-w.arrivalTime:T.originalIndex-w.originalIndex);const o=d[0],b=i,h=b+o.burstTime,g=b,v=h,y=S.calculateTAT(v,o.arrivalTime),c=S.calculateWT(y,o.burstTime),$=S.calculateRT(g,o.arrivalTime);i=h,o.isCompleted=!0,r++,n.push({pid:o.pid,start:b,end:h,duration:o.burstTime,isIdle:!1}),s.push({pid:o.pid,arrivalTime:o.arrivalTime,burstTime:o.burstTime,priority:o.priority,firstStartTime:g,completionTime:v,turnaroundTime:y,waitingTime:c,responseTime:$,originalIndex:o.originalIndex});const k=d.map(T=>`${T.pid}(BT=${T.burstTime}, AT=${T.arrivalTime})`).join(", ");let x=`Dipilih proses ${o.pid} karena memiliki Burst Time terkecil (${o.burstTime}) di antara antrean siap [${k}].`;d.length>1&&d[1].burstTime===o.burstTime&&(x+=" Karena ada nilai BT yang sama, prioritas diberikan kepada Arrival Time terawal / urutan input."),m.push({stepNumber:m.length+1,time:b,type:"EXECUTE",pid:o.pid,title:`Eksekusi Proses ${o.pid}`,description:`Pada t=${b}, antrean siap: [${k}]. ${x} Proses berjalan tanpa interupsi hingga t=${h}.`,start:b,end:h,ct:v,tat:y,wt:c,rt:$})}s.sort((d,o)=>d.originalIndex-o.originalIndex);const l=S.calculateAverage(s.map(d=>d.waitingTime)),f=S.calculateAverage(s.map(d=>d.turnaroundTime)),u=S.calculateAverage(s.map(d=>d.responseTime)),p=S.calculateSystemMetrics(n,s.length,i);return{algorithm:"sjf",algorithmName:"SJF Non-Preemptive",ganttChart:n,processResults:s,averageWaitingTime:l,averageTurnaroundTime:f,averageResponseTime:u,systemMetrics:p,steps:m,totalExecutionTime:i}}function oe(e,t){const{algorithm:a,algorithmName:r,getScore:i,formatCandidate:n,criterionLabel:s}=t,m=e.map((x,T)=>({pid:String(x.pid).trim().toUpperCase(),arrivalTime:Number(x.arrivalTime),burstTime:Number(x.burstTime),remainingTime:Number(x.burstTime),priority:x.priority!==void 0&&x.priority!==""?Number(x.priority):1,originalIndex:T,firstStartTime:null,completionTime:null,isCompleted:!1})),l=x=>[...x].sort((T,w)=>{const P=i(T)-i(w);return P!==0?P:T.arrivalTime!==w.arrivalTime?T.arrivalTime-w.arrivalTime:T.originalIndex-w.originalIndex}),f=m.length;let u=0,p=0,d=null,o=0;const b=[],h=[],g=(x,T,w,P={})=>{if(!x||w<=T)return;const A=w-T,R=b[b.length-1];R&&!R.isIdle&&R.pid===x.pid&&R.end===T?(R.end=w,R.duration+=A):b.push({pid:x.pid,start:T,end:w,duration:A,isIdle:!1});const C=l(m.filter(E=>!E.isCompleted&&E!==x&&E.arrivalTime<=w));h.push({stepNumber:h.length+1,time:T,type:P.isPreempted?"PREEMPT":"EXECUTE",pid:x.pid,title:P.title,description:P.description,start:T,end:w,readyQueuePids:C.map(E=>E.pid),...P.metrics||{}})};for(;u<f;){if(!d){const C=m.filter(I=>!I.isCompleted&&I.arrivalTime<=p);if(C.length===0){const I=m.filter(ee=>!ee.isCompleted),q=Math.min(...I.map(ee=>ee.arrivalTime)),O=p,_=q;b.push({pid:"IDLE",start:O,end:_,duration:_-O,isIdle:!0}),h.push({stepNumber:h.length+1,time:O,type:"IDLE",pid:"IDLE",title:"CPU IDLE (Menganggur)",description:`CPU menganggur dari t=${O} hingga t=${_} karena Ready Queue kosong. Proses berikutnya baru tiba pada t=${q}.`,start:O,end:_,readyQueuePids:[]}),p=q;continue}d=l(C)[0],o=p,d.firstStartTime===null&&(d.firstStartTime=p)}const x=m.filter(C=>!C.isCompleted&&C.arrivalTime>p).map(C=>C.arrivalTime),T=x.length>0?Math.min(...x):1/0,w=p+d.remainingTime,P=Math.min(w,T),A=P-p;if(d.remainingTime-=A,p=P,d.remainingTime===0){d.isCompleted=!0,d.completionTime=p,u++;const C=S.calculateTAT(d.completionTime,d.arrivalTime),E=S.calculateWT(C,d.burstTime),I=S.calculateRT(d.firstStartTime,d.arrivalTime);g(d,o,p,{isPreempted:!1,title:`Eksekusi ${d.pid} Selesai (t=${o}–${p})`,description:`Proses ${d.pid} berjalan pada t=${o} hingga t=${p} dan selesai tuntas (${s}).`,metrics:{ct:d.completionTime,tat:C,wt:E,rt:I}}),d=null;continue}const R=l(m.filter(C=>!C.isCompleted&&C!==d&&C.arrivalTime<=p));if(R.length>0){const C=R[0];if(i(C)<i(d)){const E=[d,...R].map(n).join(", ");g(d,o,p,{isPreempted:!0,title:`Preemption: ${C.pid} menyela ${d.pid} (t=${p})`,description:`Pada t=${p}, ${C.pid} (${n(C)}) memiliki ${s} lebih unggul daripada ${d.pid} (${n(d)}). Antrean siap: [${E}]. ${d.pid} dijeda dengan sisa BT=${d.remainingTime}.`}),d=C,o=p,d.firstStartTime===null&&(d.firstStartTime=p)}}}const v=m.map(x=>{const T=x.completionTime,w=S.calculateTAT(T,x.arrivalTime),P=S.calculateWT(w,x.burstTime),A=S.calculateRT(x.firstStartTime,x.arrivalTime);return{pid:x.pid,arrivalTime:x.arrivalTime,burstTime:x.burstTime,priority:x.priority,firstStartTime:x.firstStartTime,completionTime:T,turnaroundTime:w,waitingTime:P,responseTime:A,originalIndex:x.originalIndex}});v.sort((x,T)=>x.originalIndex-T.originalIndex);const y=S.calculateAverage(v.map(x=>x.waitingTime)),c=S.calculateAverage(v.map(x=>x.turnaroundTime)),$=S.calculateAverage(v.map(x=>x.responseTime)),k=S.calculateSystemMetrics(b,v.length,p);return{algorithm:a,algorithmName:r,ganttChart:b,processResults:v,averageWaitingTime:y,averageTurnaroundTime:c,averageResponseTime:$,systemMetrics:k,steps:h,totalExecutionTime:p}}function ge(e){return oe(e,{algorithm:"srtf",algorithmName:"SJF Preemptive (SRTF)",getScore:t=>t.remainingTime,formatCandidate:t=>`${t.pid}(Sisa BT=${t.remainingTime})`,criterionLabel:"Sisa Burst Time terkecil"})}function xe(e,t={}){const a=t.priorityOrder==="desc"?"desc":"asc",r=e.map((b,h)=>({pid:String(b.pid).trim().toUpperCase(),arrivalTime:Number(b.arrivalTime),burstTime:Number(b.burstTime),priority:b.priority!==void 0&&b.priority!==""?Number(b.priority):1,originalIndex:h,isCompleted:!1})),i=r.length;let n=0,s=0;const m=[],l=[],f=[];for(;n<i;){const b=r.filter(P=>!P.isCompleted&&P.arrivalTime<=s);if(b.length===0){const P=r.filter(I=>!I.isCompleted),A=Math.min(...P.map(I=>I.arrivalTime)),R=s,C=A,E=C-R;m.push({pid:"IDLE",start:R,end:C,duration:E,isIdle:!0}),f.push({stepNumber:f.length+1,time:R,type:"IDLE",pid:"IDLE",title:"CPU IDLE (Menganggur)",description:`CPU menganggur dari t=${R} hingga t=${C} karena antrean siap (Ready Queue) kosong. Proses berikutnya baru tiba pada t=${A}.`,start:R,end:C}),s=A;continue}b.sort((P,A)=>P.priority!==A.priority?a==="desc"?A.priority-P.priority:P.priority-A.priority:P.arrivalTime!==A.arrivalTime?P.arrivalTime-A.arrivalTime:P.originalIndex-A.originalIndex);const h=b[0],g=s,v=g+h.burstTime,y=g,c=v,$=S.calculateTAT(c,h.arrivalTime),k=S.calculateWT($,h.burstTime),x=S.calculateRT(y,h.arrivalTime);s=v,h.isCompleted=!0,n++,m.push({pid:h.pid,start:g,end:v,duration:h.burstTime,isIdle:!1}),l.push({pid:h.pid,arrivalTime:h.arrivalTime,burstTime:h.burstTime,priority:h.priority,firstStartTime:y,completionTime:c,turnaroundTime:$,waitingTime:k,responseTime:x,originalIndex:h.originalIndex});const T=b.map(P=>`${P.pid}(Priority=${P.priority}, AT=${P.arrivalTime})`).join(", ");let w=`Dipilih proses ${h.pid} karena memiliki tingkat prioritas tertinggi (Priority=${h.priority}) di antara antrean siap [${T}].`;b.length>1&&b[1].priority===h.priority&&(w+=" Karena ada nilai Priority yang sama, prioritas diberikan kepada Arrival Time terawal / urutan input."),f.push({stepNumber:f.length+1,time:g,type:"EXECUTE",pid:h.pid,title:`Eksekusi Proses ${h.pid} (Priority ${h.priority})`,description:`Pada t=${g}, antrean siap: [${T}]. ${w} Proses dieksekusi tanpa interupsi hingga t=${v}.`,start:g,end:v,ct:c,tat:$,wt:k,rt:x})}l.sort((b,h)=>b.originalIndex-h.originalIndex);const u=S.calculateAverage(l.map(b=>b.waitingTime)),p=S.calculateAverage(l.map(b=>b.turnaroundTime)),d=S.calculateAverage(l.map(b=>b.responseTime)),o=S.calculateSystemMetrics(m,l.length,s);return{algorithm:"priority",algorithmName:a==="desc"?"Priority Scheduling Non-Preemptive (Besar=Tinggi)":"Priority Scheduling Non-Preemptive",priorityOrder:a,ganttChart:m,processResults:l,averageWaitingTime:u,averageTurnaroundTime:p,averageResponseTime:d,systemMetrics:o,steps:f,totalExecutionTime:s}}function he(e,t={}){const a=t.priorityOrder==="desc"?"desc":"asc",r=oe(e,{algorithm:"priority-preemptive",algorithmName:a==="desc"?"Priority Scheduling Preemptive (Besar=Tinggi)":"Priority Scheduling Preemptive",getScore:i=>a==="desc"?-i.priority:i.priority,formatCandidate:i=>`${i.pid}(Priority=${i.priority}, Sisa=${i.remainingTime})`,criterionLabel:a==="desc"?"Prioritas tertinggi (angka terbesar)":"Prioritas tertinggi (angka terkecil)"});return r.priorityOrder=a,r}function fe(e,t=2){const a=Math.max(1,parseInt(t,10)||2),r=e.map((g,v)=>({pid:String(g.pid).trim().toUpperCase(),arrivalTime:Number(g.arrivalTime),burstTime:Number(g.burstTime),remainingTime:Number(g.burstTime),priority:g.priority!==void 0&&g.priority!==""?Number(g.priority):null,originalIndex:v,firstStartTime:null,completionTime:null,inQueue:!1,isCompleted:!1})),i=r.length;let n=0,s=0;const m=[],l=[],f=[],u=r.filter(g=>g.arrivalTime<=s&&!g.inQueue&&!g.isCompleted);for(u.sort((g,v)=>g.arrivalTime-v.arrivalTime||g.originalIndex-v.originalIndex),u.forEach(g=>{m.push(g),g.inQueue=!0});n<i;){if(m.length===0){const w=r.filter(I=>!I.isCompleted),P=Math.min(...w.map(I=>I.arrivalTime)),A=s,R=P,C=R-A;l.push({pid:"IDLE",start:A,end:R,duration:C,isIdle:!0}),f.push({stepNumber:f.length+1,time:A,type:"IDLE",pid:"IDLE",title:"CPU IDLE (Menganggur)",description:`CPU menganggur dari t=${A} hingga t=${R} karena antrean siap kosong. Proses berikutnya baru tiba pada t=${P}.`,start:A,end:R,readyQueueState:"Kosong"}),s=P;const E=r.filter(I=>I.arrivalTime<=s&&!I.inQueue&&!I.isCompleted);E.sort((I,q)=>I.arrivalTime-q.arrivalTime||I.originalIndex-q.originalIndex),E.forEach(I=>{m.push(I),I.inQueue=!0});continue}const g=m.shift(),v=m.map(w=>w.pid);g.firstStartTime===null&&(g.firstStartTime=s);const y=Math.min(a,g.remainingTime),c=s,$=c+y;l.push({pid:g.pid,start:c,end:$,duration:y,isIdle:!1}),g.remainingTime-=y,s=$;const k=r.filter(w=>w.arrivalTime<=s&&!w.inQueue&&!w.isCompleted&&w!==g);k.sort((w,P)=>w.arrivalTime-P.arrivalTime||w.originalIndex-P.originalIndex),k.forEach(w=>{m.push(w),w.inQueue=!0});let x="";g.remainingTime===0?(g.isCompleted=!0,g.completionTime=s,g.inQueue=!1,n++,x=`Proses ${g.pid} selesai tuntas pada t=${$}.`):(m.push(g),x=`Proses ${g.pid} memiliki sisa BT=${g.remainingTime}, dikembalikan ke ekor Ready Queue.`);const T=m.length>0?m.map(w=>`${w.pid}(sisa ${w.remainingTime})`).join(" -> "):"Kosong";f.push({stepNumber:f.length+1,time:c,type:"EXECUTE",pid:g.pid,title:`Time Slice: Proses ${g.pid} (t=${c} - ${$})`,description:`Proses ${g.pid} dieksekusi selama ${y} unit waktu (Time Quantum q=${a}). ${x} Antrean siap berikutnya: [${T}].`,start:c,end:$,readyQueueState:T,readyQueuePids:v,readyQueueAfterPids:m.map(w=>w.pid)})}const p=r.map(g=>{const v=g.completionTime,y=S.calculateTAT(v,g.arrivalTime),c=S.calculateWT(y,g.burstTime),$=S.calculateRT(g.firstStartTime,g.arrivalTime);return{pid:g.pid,arrivalTime:g.arrivalTime,burstTime:g.burstTime,priority:g.priority,firstStartTime:g.firstStartTime,completionTime:v,turnaroundTime:y,waitingTime:c,responseTime:$,originalIndex:g.originalIndex}});p.sort((g,v)=>g.originalIndex-v.originalIndex);const d=S.calculateAverage(p.map(g=>g.waitingTime)),o=S.calculateAverage(p.map(g=>g.turnaroundTime)),b=S.calculateAverage(p.map(g=>g.responseTime)),h=S.calculateSystemMetrics(l,p.length,s);return{algorithm:"round-robin",algorithmName:`Round Robin (Time Quantum = ${a})`,timeQuantum:a,ganttChart:l,processResults:p,averageWaitingTime:d,averageTurnaroundTime:o,averageResponseTime:b,systemMetrics:h,steps:f,totalExecutionTime:s}}function ve(e){const t=e.map((d,o)=>({pid:String(d.pid).trim().toUpperCase(),arrivalTime:Number(d.arrivalTime),burstTime:Number(d.burstTime),priority:d.priority!==void 0&&d.priority!==""?Number(d.priority):null,originalIndex:o,isCompleted:!1})),a=t.length;let r=0,i=0;const n=[],s=[],m=[];for(;r<a;){const d=t.filter(P=>!P.isCompleted&&P.arrivalTime<=i);if(d.length===0){const P=t.filter(I=>!I.isCompleted),A=Math.min(...P.map(I=>I.arrivalTime)),R=i,C=A,E=C-R;n.push({pid:"IDLE",start:R,end:C,duration:E,isIdle:!0}),m.push({stepNumber:m.length+1,time:R,type:"IDLE",pid:"IDLE",title:"CPU IDLE (Menganggur)",description:`CPU menganggur dari t=${R} hingga t=${C} karena antrean siap (Ready Queue) kosong. Proses berikutnya baru tiba pada t=${A}.`,start:R,end:C,readyQueueRatios:[]}),i=A;continue}const o=d.map(P=>{const A=i-P.arrivalTime,R=(A+P.burstTime)/P.burstTime;return{...P,currentWT:A,responseRatio:R}});o.sort((P,A)=>Math.abs(A.responseRatio-P.responseRatio)>1e-9?A.responseRatio-P.responseRatio:P.arrivalTime!==A.arrivalTime?P.arrivalTime-A.arrivalTime:P.originalIndex-A.originalIndex);const b=o[0],h=t.find(P=>P.originalIndex===b.originalIndex),g=i,v=g+b.burstTime,y=g,c=v,$=S.calculateTAT(c,b.arrivalTime),k=S.calculateWT($,b.burstTime),x=S.calculateRT(y,b.arrivalTime);i=v,h.isCompleted=!0,r++,n.push({pid:b.pid,start:g,end:v,duration:b.burstTime,isIdle:!1}),s.push({pid:b.pid,arrivalTime:b.arrivalTime,burstTime:b.burstTime,priority:b.priority,firstStartTime:y,completionTime:c,turnaroundTime:$,waitingTime:k,responseTime:x,originalIndex:b.originalIndex});const T=o.map(P=>`${P.pid}: (WT=${P.currentWT} + BT=${P.burstTime}) / ${P.burstTime} = RR ${P.responseRatio.toFixed(2)}`).join(" | ");let w=`Dipilih proses ${b.pid} karena memiliki Response Ratio tertinggi (RR = ${b.responseRatio.toFixed(2)}).`;o.length>1&&Math.abs(o[1].responseRatio-b.responseRatio)<=1e-9&&(w+=" Karena ada nilai RR yang sama, tie-breaker menggunakan Arrival Time terawal / urutan input."),m.push({stepNumber:m.length+1,time:g,type:"EXECUTE",pid:b.pid,title:`Eksekusi Proses ${b.pid} (RR = ${b.responseRatio.toFixed(2)})`,description:`Pada t=${g}, antrean siap memiliki nilai Response Ratio: [${T}]. ${w} Proses dieksekusi tanpa interupsi hingga t=${v}.`,start:g,end:v,ct:c,tat:$,wt:k,rt:x,responseRatio:parseFloat(b.responseRatio.toFixed(2))})}s.sort((d,o)=>d.originalIndex-o.originalIndex);const l=S.calculateAverage(s.map(d=>d.waitingTime)),f=S.calculateAverage(s.map(d=>d.turnaroundTime)),u=S.calculateAverage(s.map(d=>d.responseTime)),p=S.calculateSystemMetrics(n,s.length,i);return{algorithm:"hrn",algorithmName:"Highest Response Ratio Next (HRN)",ganttChart:n,processResults:s,averageWaitingTime:l,averageTurnaroundTime:f,averageResponseTime:u,systemMetrics:p,steps:m,totalExecutionTime:i}}const V=[{key:"fcfs",name:"FCFS (FIFO)",shortName:"FCFS",type:"Non-Preemptive",special:"Urutan Kedatangan",requiresPriority:!1,requiresQuantum:!1,run:e=>me(e)},{key:"sjf",name:"SJF Non-Preemptive",shortName:"SJF (NP)",type:"Non-Preemptive",special:"Burst Time Terkecil",requiresPriority:!1,requiresQuantum:!1,run:e=>be(e)},{key:"srtf",name:"SJF Preemptive (SRTF)",shortName:"SRTF",type:"Preemptive",special:"Sisa Burst Time Terkecil",requiresPriority:!1,requiresQuantum:!1,run:e=>ge(e)},{key:"priority",name:"Priority Scheduling (NP)",shortName:"Priority (NP)",type:"Non-Preemptive",special:"Prioritas Statis",requiresPriority:!0,requiresQuantum:!1,run:(e,t,a)=>xe(e,a)},{key:"priority-preemptive",name:"Priority Scheduling (P)",shortName:"Priority (P)",type:"Preemptive",special:"Preempt Saat Prioritas Lebih Tinggi",requiresPriority:!0,requiresQuantum:!1,run:(e,t,a)=>he(e,a)},{key:"round-robin",name:"Round Robin",shortName:"RR",type:"Preemptive",special:"Time Quantum Sirkular",requiresPriority:!1,requiresQuantum:!0,run:(e,t=2)=>fe(e,t)},{key:"hrn",name:"HRN (Highest Response Ratio)",shortName:"HRN",type:"Non-Preemptive",special:"Dynamic Aging (Response Ratio)",requiresPriority:!1,requiresQuantum:!1,run:e=>ve(e)}];function K(e){return V.find(t=>t.key===e)||V[0]}function Z(e,t,a=2,r={}){const i=V.find(n=>n.key===e);if(!i)throw new Error(`Algoritma tidak dikenal: ${e}`);return i.run(t,a,r)}const ie=[{id:"default-prd",label:"Contoh Dasar (3 Proses)",recommendedAlgo:"fcfs",timeQuantum:2,processes:[{pid:"P1",arrivalTime:0,burstTime:5,priority:2},{pid:"P2",arrivalTime:1,burstTime:3,priority:1},{pid:"P3",arrivalTime:2,burstTime:4,priority:3}]},{id:"convoy-effect",label:"Convoy Effect (FCFS vs SJF)",recommendedAlgo:"fcfs",timeQuantum:2,processes:[{pid:"P1",arrivalTime:0,burstTime:12,priority:3},{pid:"P2",arrivalTime:1,burstTime:2,priority:2},{pid:"P3",arrivalTime:2,burstTime:1,priority:1},{pid:"P4",arrivalTime:3,burstTime:2,priority:4}]},{id:"cpu-idle-gap",label:"Celah CPU IDLE (AT Terpisah)",recommendedAlgo:"fcfs",timeQuantum:2,processes:[{pid:"P1",arrivalTime:2,burstTime:3,priority:2},{pid:"P2",arrivalTime:7,burstTime:4,priority:1},{pid:"P3",arrivalTime:8,burstTime:2,priority:3}]},{id:"srtf-preemption",label:"Preemption SRTF Klasik",recommendedAlgo:"srtf",timeQuantum:2,processes:[{pid:"P1",arrivalTime:0,burstTime:8,priority:3},{pid:"P2",arrivalTime:1,burstTime:4,priority:2},{pid:"P3",arrivalTime:2,burstTime:9,priority:4},{pid:"P4",arrivalTime:3,burstTime:5,priority:1}]},{id:"priority-preempt",label:"Interupsi Priority Tinggi",recommendedAlgo:"priority-preemptive",timeQuantum:2,processes:[{pid:"P1",arrivalTime:0,burstTime:6,priority:4},{pid:"P2",arrivalTime:2,burstTime:3,priority:1},{pid:"P3",arrivalTime:4,burstTime:4,priority:2},{pid:"P4",arrivalTime:5,burstTime:2,priority:3}]},{id:"round-robin-fair",label:"Round Robin (q=2)",recommendedAlgo:"round-robin",timeQuantum:2,processes:[{pid:"P1",arrivalTime:0,burstTime:5,priority:2},{pid:"P2",arrivalTime:1,burstTime:4,priority:1},{pid:"P3",arrivalTime:2,burstTime:6,priority:3},{pid:"P4",arrivalTime:4,burstTime:2,priority:2}]}];function Te(e=4){const t=Math.min(Math.max(Number(e)||4,2),8),a=[];let r=0;for(let i=0;i<t;i++)i>0&&(r+=Math.floor(Math.random()*3)),a.push({pid:`P${i+1}`,arrivalTime:r,burstTime:1+Math.floor(Math.random()*8),priority:1+Math.floor(Math.random()*5)});return a}const F={getTemplateCSV(e=!1){return e?`pid,arrival,burst,priority
P1,0,5,2
P2,1,3,1
P3,2,4,3
`:`pid,arrival,burst
P1,0,5
P2,1,3
P3,2,4
`},processesToCSV(e=[],t=!0){const a=t?"pid,arrival,burst,priority":"pid,arrival,burst",r=e.map(i=>{const n=`${String(i.pid||"").trim()},${i.arrivalTime},${i.burstTime}`;return t?`${n},${i.priority??1}`:n});return[a,...r].join(`
`)+`
`},resultsToCSV(e){if(!e||!Array.isArray(e.processResults))return"";const t=e.processResults.some(i=>i.priority!==null&&i.priority!==void 0),a=t?"PID,Arrival,Burst,Priority,FirstStart,Completion,Turnaround,Waiting,Response":"PID,Arrival,Burst,FirstStart,Completion,Turnaround,Waiting,Response",r=e.processResults.map(i=>t?`${i.pid},${i.arrivalTime},${i.burstTime},${i.priority??""},${i.firstStartTime},${i.completionTime},${i.turnaroundTime},${i.waitingTime},${i.responseTime}`:`${i.pid},${i.arrivalTime},${i.burstTime},${i.firstStartTime},${i.completionTime},${i.turnaroundTime},${i.waitingTime},${i.responseTime}`);return r.push(""),r.push(`Algoritma,${e.algorithmName}`),r.push(`Average Waiting Time,${e.averageWaitingTime}`),r.push(`Average Turnaround Time,${e.averageTurnaroundTime}`),r.push(`Average Response Time,${e.averageResponseTime}`),e.systemMetrics&&(r.push(`CPU Utilization (%),${e.systemMetrics.cpuUtilization}`),r.push(`Throughput,${e.systemMetrics.throughput}`),r.push(`Context Switches,${e.systemMetrics.contextSwitches}`)),[a,...r].join(`
`)+`
`},parseProcessCSV(e,t=!1){if(!e||!String(e).trim())return{ok:!1,error:"Teks CSV kosong. Tempel data CSV atau pilih file terlebih dahulu."};const a=String(e).replace(/\r\n/g,`
`).replace(/\r/g,`
`).split(`
`).map(b=>b.trim()).filter(b=>b.length>0);if(a.length<2)return{ok:!1,error:"CSV harus memiliki baris header dan minimal 1 baris data proses."};const r=a[0].includes(";")&&!a[0].includes(",")?";":",",i=a[0].split(r).map(b=>b.trim().toLowerCase()),n=i.includes("pid"),s=i.indexOf("arrival"),m=i.indexOf("burst"),l=i.indexOf("pid"),f=i.indexOf("priority");if(s===-1||m===-1)return{ok:!1,error:"Header tidak valid. Kolom wajib: arrival,burst (opsional: pid, priority)."};if(t&&f===-1)return{ok:!1,error:'Algoritma Priority membutuhkan kolom "priority" pada header CSV.'};const u=i.length,p=[],d=new Set,o=50;if(a.length-1>o)return{ok:!1,error:`Maksimal ${o} baris proses yang diizinkan per impor (ditemukan ${a.length-1}).`};for(let b=1;b<a.length;b++){const h=a[b].split(r).map($=>$.trim());if(h.length!==u)return{ok:!1,error:`Baris ${b+1}: jumlah kolom tidak cocok (ditemukan ${h.length}, diharapkan ${u}). Data lama dipertahankan.`};const g=n?h[l].toUpperCase():`P${b}`;if(!g)return{ok:!1,error:`Baris ${b+1}: PID tidak boleh kosong. Data lama dipertahankan.`};if(d.has(g.toLowerCase()))return{ok:!1,error:`Baris ${b+1}: PID "${g}" duplikat. Data lama dipertahankan.`};d.add(g.toLowerCase());const v=Number(h[s]),y=Number(h[m]);if(h[s]===""||!Number.isInteger(v)||v<0)return{ok:!1,error:`Baris ${b+1}: arrival harus bilangan bulat >= 0. Data lama dipertahankan.`};if(h[m]===""||!Number.isInteger(y)||y<=0)return{ok:!1,error:`Baris ${b+1}: burst harus bilangan bulat > 0. Data lama dipertahankan.`};let c=b;if(f!==-1){const $=Number(h[f]);if(h[f]===""||!Number.isInteger($)||$<1)return{ok:!1,error:`Baris ${b+1}: priority harus bilangan bulat >= 1. Data lama dipertahankan.`};c=$}p.push({pid:g,arrivalTime:v,burstTime:y,priority:c})}return{ok:!0,processes:p}},buildAIPrompt(e="CPU Scheduling",t=!1){const a=this.getTemplateCSV(t).trim();return`Ubah data proses yang saya berikan menjadi tabel CSV untuk CPU Scheduling Simulator.
Algoritma yang dipilih: ${e}.
Gunakan kolom persis: ${t?"pid,arrival,burst,priority":"pid,arrival,burst"}
- pid: nama proses unik (misal P1, P2, P3)
- arrival: waktu kedatangan (bilangan bulat >= 0)
- burst: lama eksekusi CPU (bilangan bulat > 0)${t?`
- priority: bilangan bulat >= 1 (angka lebih kecil = prioritas lebih tinggi)`:`
Jangan sertakan kolom priority karena algoritma ini tidak menggunakan prioritas.`}
Contoh format:
${a}

Keluarkan hanya teks CSV murni tanpa penjelasan dan tanpa blok markdown.`},downloadCSV(e,t){const a=new Blob([t],{type:"text/csv;charset=utf-8;"}),r=URL.createObjectURL(a),i=document.createElement("a");i.href=r,i.download=e,document.body.appendChild(i),i.click(),document.body.removeChild(i),URL.revokeObjectURL(r)}},M={colorMap:{P1:"#3B82F6",P2:"#10B981",P3:"#F59E0B",P4:"#EC4899",P5:"#8B5CF6",P6:"#06B6D4",P7:"#F97316",P8:"#14B8A6"},getColor(e){if(e==="IDLE")return"#475569";if(this.colorMap[e])return this.colorMap[e];const t=Object.values(this.colorMap);let a=0;for(let r=0;r<e.length;r++)a=e.charCodeAt(r)+((a<<5)-a);return t[Math.abs(a)%t.length]},computeTrackLayout(e=[],t=0){const a=Math.max(1,Number(t)||1),r=Math.max(22,Math.min(54,Math.floor(620/a))),i=e.map(s=>{const m=Number(s.duration??s.end-s.start)||1,l=Math.max(Math.round(m*r),38);return{...s,duration:m,widthPx:l}}),n=i.reduce((s,m)=>s+m.widthPx,0);return{items:i,totalWidthPx:n,pxPerUnit:r}},renderTimelineTrack(e=[],t=0,a={}){const{items:r,totalWidthPx:i}=this.computeTrackLayout(e,t),n=a.activeIndex??-1,s=!!a.clickable;return`
      <div class="overflow-x-auto pb-3 pt-1">
        <div style="width: ${Math.max(i,420)}px; min-width: 100%;">
          <!-- Blok-blok Gantt Chart -->
          <div class="flex items-stretch h-14 w-full rounded-xl overflow-hidden border border-slate-700/80 bg-slate-900 shadow-inner">
            ${r.map((l,f)=>{const u=this.getColor(l.pid),d=f===n?"ring-2 ring-white ring-inset brightness-110 z-10":"",o=s?"cursor-pointer":"",b=s?`data-gantt-seg-index="${f}"`:"";return l.isIdle?`
                  <div 
                    ${b}
                    class="relative flex flex-col items-center justify-center border-r border-slate-700/60 transition-all group select-none ${d} ${o}"
                    style="width: ${l.widthPx}px; flex: 1 0 ${l.widthPx}px; background: repeating-linear-gradient(45deg, rgba(51, 65, 85, 0.4), rgba(51, 65, 85, 0.4) 8px, rgba(30, 41, 59, 0.7) 8px, rgba(30, 41, 59, 0.7) 16px);"
                    title="CPU IDLE (${l.start} - ${l.end}, durasi: ${l.duration})${s?" • Klik untuk lompat ke langkah ini":""}"
                  >
                    <span class="text-[11px] font-mono font-bold text-slate-400 tracking-wider">IDLE</span>
                    <span class="text-[10px] font-mono text-slate-500">${l.duration}u</span>
                  </div>
                `:`
                <div 
                  ${b}
                  class="relative flex flex-col items-center justify-center border-r border-slate-900/60 transition-all hover:brightness-110 group select-none text-white shadow-sm ${d} ${o}"
                  style="width: ${l.widthPx}px; flex: 1 0 ${l.widthPx}px; background: linear-gradient(180deg, ${u}DD 0%, ${u} 100%);"
                  title="Proses ${l.pid} (${l.start} - ${l.end}, durasi: ${l.duration})${s?" • Klik untuk lompat ke langkah ini":""}"
                >
                  <span class="text-xs font-bold font-mono tracking-wide drop-shadow-sm">${l.pid}</span>
                  <span class="text-[10px] opacity-85 font-mono drop-shadow-sm">${l.duration}u</span>
                </div>
              `}).join("")}
          </div>

          <!-- Titik Waktu di Bawah Blok Gantt (Time Markers) -->
          <div class="flex w-full pt-1.5 font-mono text-[11px] text-slate-400">
            ${r.map((l,f)=>{const u=f===r.length-1;return`
                <div class="flex justify-between" style="width: ${l.widthPx}px; flex: 1 0 ${l.widthPx}px;">
                  <span class="text-left -ml-1 text-slate-400 font-semibold tabular-nums">${l.start}</span>
                  ${u?`<span class="text-right -mr-1 text-emerald-400 font-bold tabular-nums">${l.end}</span>`:""}
                </div>
              `}).join("")}
          </div>
        </div>
      </div>
    `},render(e,t=[],a=0){const r=typeof e=="string"?document.getElementById(e):e;if(!r)return;if(!t||t.length===0||a<=0){this.renderPlaceholder(r);return}const i=Array.from(new Set(t.map(n=>n.pid)));r.innerHTML=`
      <!-- Header Gantt Chart -->
      <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div class="flex items-center space-x-2">
          <div class="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
            <i data-lucide="bar-chart-horizontal" class="w-4 h-4"></i>
          </div>
          <div>
            <h3 class="text-sm font-bold text-white">Visualisasi Gantt Chart</h3>
            <p class="text-[11px] text-slate-400">Total Waktu Eksekusi: <span class="font-mono text-emerald-400 font-bold tabular-nums">${a} unit</span></p>
          </div>
        </div>

        <!-- Legend -->
        <div class="flex flex-wrap items-center gap-1.5 text-[11px]">
          ${i.map(n=>`
              <span class="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300 font-mono">
                <span class="w-2 h-2 rounded-full" style="background-color: ${this.getColor(n)}"></span>
                <span>${n}</span>
              </span>
            `).join("")}
        </div>
      </div>

      <!-- Timeline Bar Wrapper (Overflow Scrollable) -->
      <div class="space-y-2 pt-2">
        ${this.renderTimelineTrack(t,a)}
        <p class="text-[11px] text-slate-500 italic">
          * Lebar setiap blok berskala proporsional terhadap durasinya; angka di bawah menunjukkan titik waktu mulai dan selesai.
        </p>
      </div>
    `,B()},renderPlaceholder(e){const t=typeof e=="string"?document.getElementById(e):e;t&&(t.innerHTML=`
      <div class="flex items-center justify-between pb-3 border-b border-slate-800">
        <h3 class="text-sm font-bold text-white flex items-center space-x-2">
          <i data-lucide="bar-chart-horizontal" class="w-4 h-4 text-emerald-400"></i>
          <span>Visualisasi Gantt Chart</span>
        </h3>
        <span class="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-mono">Belum Dijalankan</span>
      </div>
      <div class="py-10 text-center text-slate-400 text-xs space-y-2">
        <div class="w-10 h-10 rounded-xl bg-slate-800/80 mx-auto flex items-center justify-center text-slate-500 border border-slate-700">
          <i data-lucide="clock" class="w-5 h-5"></i>
        </div>
        <p class="text-slate-400 font-medium">Gantt Chart Siap Dirender</p>
        <p class="text-[11px] text-slate-500 max-w-sm mx-auto">
          Klik tombol <strong>Hitung Simulasi</strong> pada form input untuk memvisualisasikan urutan eksekusi proses dan blok CPU IDLE secara proporsional.
        </p>
      </div>
    `,B())}};function ye(e=[],t=null){if(!t||!Array.isArray(t.ganttChart)||t.ganttChart.length===0)return[];const a=e.map((o,b)=>({pid:String(o.pid).trim().toUpperCase(),arrivalTime:Number(o.arrivalTime),burstTime:Number(o.burstTime),priority:o.priority!==void 0&&o.priority!==""?Number(o.priority):null,originalIndex:b})),r=new Map(a.map(o=>[o.pid,o.burstTime])),i=new Set,n=[],s=o=>a.find(b=>b.pid===o),m=()=>{const o={};return a.forEach(b=>{o[b.pid]=r.get(b.pid)??0}),o},l=(o,b)=>{const h=t.algorithm;return[...o].sort((g,v)=>{if(h==="sjf"||h==="srtf"){const y=r.get(g.pid)??g.burstTime,c=r.get(v.pid)??v.burstTime;if(y!==c)return y-c}else if(h==="priority"||h==="priority-preemptive"){const y=g.priority??1,c=v.priority??1;if(y!==c)return t.priorityOrder==="desc"?c-y:y-c}else if(h==="hrn"){const y=(b-g.arrivalTime+g.burstTime)/g.burstTime,c=(b-v.arrivalTime+v.burstTime)/v.burstTime;if(Math.abs(c-y)>1e-9)return c-y}return g.arrivalTime!==v.arrivalTime?g.arrivalTime-v.arrivalTime:g.originalIndex-v.originalIndex})},f=(o,b,h)=>{if(h&&Array.isArray(h.readyQueuePids))return h.readyQueuePids.map(v=>s(v)).filter(Boolean).map(v=>({pid:v.pid,arrivalTime:v.arrivalTime,burstTime:v.burstTime,remainingTime:r.get(v.pid)??v.burstTime,priority:v.priority}));const g=a.filter(v=>!i.has(v.pid)&&v.pid!==b&&v.arrivalTime<=o);return l(g,o).map(v=>({pid:v.pid,arrivalTime:v.arrivalTime,burstTime:v.burstTime,remainingTime:r.get(v.pid)??v.burstTime,priority:v.priority}))},u=l(a.filter(o=>o.arrivalTime<=0),0).map(o=>({pid:o.pid,arrivalTime:o.arrivalTime,burstTime:o.burstTime,remainingTime:o.burstTime,priority:o.priority}));n.push({index:0,time:0,status:"initial",activePid:null,activeDuration:0,segmentIndex:-1,readyQueue:u,remainingTimes:m(),completedPids:[],ganttSegments:[],title:"Kondisi Awal (t = 0)",description:u.length>0?`Pada t=0, proses yang sudah tiba di Ready Queue: ${u.map(o=>o.pid).join(", ")}. Tekan Play atau Langkah Berikutnya untuk memulai.`:"Pada t=0, belum ada proses yang tiba di Ready Queue. Tekan Play atau Langkah Berikutnya untuk melihat transisi waktu."});const p=Array.isArray(t.steps)?t.steps:[],d=[];return t.ganttChart.forEach((o,b)=>{const h=p.find(c=>c.start===o.start&&c.end===o.end&&c.pid===o.pid)||p.filter(c=>c.pid===o.pid&&c.start>=o.start&&c.end<=o.end).pop()||null;if(d.push({...o}),o.isIdle||o.pid==="IDLE"){n.push({index:n.length,time:o.start,endTime:o.end,status:"idle",activePid:null,activeDuration:o.duration,segmentIndex:b,readyQueue:[],remainingTimes:m(),completedPids:Array.from(i),ganttSegments:d.map(c=>({...c})),title:(h==null?void 0:h.title)||`CPU IDLE (t=${o.start}–${o.end})`,description:(h==null?void 0:h.description)||`CPU menganggur dari t=${o.start} hingga t=${o.end} karena belum ada proses yang siap.`});return}const g=f(o.start,o.pid,h),v=r.get(o.pid)??o.duration;n.push({index:n.length,time:o.start,endTime:o.end,status:"running",activePid:o.pid,activeDuration:o.duration,activeRemainingBefore:v,activeRemainingAfter:Math.max(0,v-o.duration),segmentIndex:b,readyQueue:g,remainingTimes:m(),completedPids:Array.from(i),ganttSegments:d.map(c=>({...c})),title:(h==null?void 0:h.title)||`Eksekusi ${o.pid} (t=${o.start}–${o.end})`,description:(h==null?void 0:h.description)||`Proses ${o.pid} dieksekusi selama ${o.duration} unit waktu dari t=${o.start} hingga t=${o.end}.`});const y=Math.max(0,v-o.duration);r.set(o.pid,y),y===0&&i.add(o.pid)}),n.push({index:n.length,time:t.totalExecutionTime,endTime:t.totalExecutionTime,status:"completed",activePid:null,activeDuration:0,segmentIndex:-1,readyQueue:[],remainingTimes:m(),completedPids:a.map(o=>o.pid),ganttSegments:t.ganttChart.map(o=>({...o})),title:`Simulasi Selesai (t = ${t.totalExecutionTime})`,description:`Seluruh ${a.length} proses selesai dieksekusi. Avg WT = ${t.averageWaitingTime}u, Avg TAT = ${t.averageTurnaroundTime}u, Avg RT = ${t.averageResponseTime}u.`}),n}function te(e){return String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}const Y={generateGanttSVG(e=[],t=0,a={}){const r=a.title||"CPU Scheduling — Gantt Chart",i=typeof a.getColor=="function"?a.getColor:()=>"#3B82F6",n=Math.max(1,Number(t)||1),s=Math.max(24,Math.min(54,Math.floor(680/n))),m=e.map(y=>{const c=Number(y.duration??y.end-y.start)||1,$=Math.max(Math.round(c*s),42);return{...y,duration:c,widthPx:$}}),l=28,u=Math.max(480,m.reduce((y,c)=>y+c.widthPx,0))+l*2,p=175,d=66,o=54;let b=l;const h=[],g=[];return m.forEach((y,c)=>{const $=b,k=y.widthPx,x=i(y.pid);if(y.isIdle||y.pid==="IDLE"?h.push(`<rect x="${$}" y="${d}" width="${k}" height="${o}" fill="url(#idlePattern)" stroke="#334155" stroke-width="1"/><text x="${$+k/2}" y="${d+24}" text-anchor="middle" fill="#94A3B8" font-family="monospace" font-size="12" font-weight="700">IDLE</text><text x="${$+k/2}" y="${d+40}" text-anchor="middle" fill="#64748B" font-family="monospace" font-size="10">${y.duration}u</text>`):h.push(`<rect x="${$}" y="${d}" width="${k}" height="${o}" fill="${te(x)}" stroke="#0F172A" stroke-width="1.2"/><text x="${$+k/2}" y="${d+24}" text-anchor="middle" fill="#FFFFFF" font-family="monospace" font-size="13" font-weight="700">${te(y.pid)}</text><text x="${$+k/2}" y="${d+40}" text-anchor="middle" fill="#E2E8F0" font-family="monospace" font-size="10">${y.duration}u</text>`),g.push(`<line x1="${$}" y1="${d+o}" x2="${$}" y2="${d+o+6}" stroke="#475569" stroke-width="1"/><text x="${$}" y="${d+o+20}" text-anchor="middle" fill="#94A3B8" font-family="monospace" font-size="11" font-weight="600">${y.start}</text>`),c===m.length-1){const T=$+k;g.push(`<line x1="${T}" y1="${d+o}" x2="${T}" y2="${d+o+6}" stroke="#10B981" stroke-width="1.2"/><text x="${T}" y="${d+o+20}" text-anchor="middle" fill="#34D399" font-family="monospace" font-size="11" font-weight="700">${y.end}</text>`)}b+=k}),{svg:`<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${u}" height="${p}" viewBox="0 0 ${u} ${p}">
  <defs>
    <pattern id="idlePattern" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="10" height="10" fill="#1E293B"/>
      <line x1="0" y1="0" x2="0" y2="10" stroke="#334155" stroke-width="4"/>
    </pattern>
  </defs>
  <rect width="${u}" height="${p}" rx="14" fill="#0F172A"/>
  <text x="${l}" y="30" fill="#F8FAFC" font-family="sans-serif" font-size="15" font-weight="700">${te(r)}</text>
  <text x="${l}" y="48" fill="#94A3B8" font-family="monospace" font-size="11">Total Waktu Eksekusi: ${n} unit</text>
  <g>${h.join("")}</g>
  <g>${g.join("")}</g>
</svg>`,width:u,height:p}},downloadSVG(e,t){const a=new Blob([t],{type:"image/svg+xml;charset=utf-8"}),r=URL.createObjectURL(a),i=document.createElement("a");i.href=r,i.download=e,document.body.appendChild(i),i.click(),document.body.removeChild(i),URL.revokeObjectURL(r)},downloadPNGFromSVG(e,t,a,r){const i=new Blob([t],{type:"image/svg+xml;charset=utf-8"}),n=URL.createObjectURL(i),s=new Image;s.onload=()=>{const l=document.createElement("canvas");l.width=a*2,l.height=r*2;const f=l.getContext("2d");f.scale(2,2),f.drawImage(s,0,0,a,r),URL.revokeObjectURL(n),l.toBlob(u=>{if(!u)return;const p=URL.createObjectURL(u),d=document.createElement("a");d.href=p,d.download=e,document.body.appendChild(d),d.click(),document.body.removeChild(d),URL.revokeObjectURL(p)},"image/png")},s.src=n},downloadCanvasPNG(e,t){if(!t||typeof t.toDataURL!="function")return;const a=t.toDataURL("image/png"),r=document.createElement("a");r.href=a,r.download=e,document.body.appendChild(r),r.click(),document.body.removeChild(r)}},L={instances:new Map,destroy(e){const t=this.instances.get(e);t&&t.timerId&&(clearInterval(t.timerId),t.timerId=null),this.instances.delete(e)},render(e,t,a,r={}){var f;const i=typeof e=="string"?document.getElementById(e):e;if(!i||!a||!((f=a.ganttChart)!=null&&f.length))return;const n=i.id||"default-player";this.destroy(n);const s=ye(t,a);if(s.length===0)return;const m=r.initialStep==="start"?0:s.length-1,l={el:i,containerId:n,processes:t,result:a,snapshots:s,stepIndex:m,isPlaying:!1,speed:1,timerId:null,title:r.title||"Pemutar Simulasi & Ready Queue"};this.instances.set(n,l),i.setAttribute("tabindex","0"),i.classList.add("focus:outline-none"),i.dataset.playerKeyBound||(i.dataset.playerKeyBound="1",i.addEventListener("keydown",u=>{var o;const p=this.instances.get(n);if(!p)return;const d=(o=u.target)==null?void 0:o.tagName;d==="INPUT"||d==="TEXTAREA"||d==="SELECT"||(u.key==="ArrowRight"?(u.preventDefault(),this.stopPlayback(p),p.stepIndex<p.snapshots.length-1&&(p.stepIndex++,this.renderUI(p))):u.key==="ArrowLeft"?(u.preventDefault(),this.stopPlayback(p),p.stepIndex>0&&(p.stepIndex--,this.renderUI(p))):u.key===" "&&d!=="BUTTON"&&(u.preventDefault(),p.isPlaying?(this.stopPlayback(p),this.renderUI(p)):this.startPlayback(p)))})),this.renderUI(l)},stopPlayback(e){e.timerId&&(clearInterval(e.timerId),e.timerId=null),e.isPlaying=!1},startPlayback(e){if(!document.body.contains(e.el)){this.destroy(e.containerId);return}e.stepIndex>=e.snapshots.length-1&&(e.stepIndex=0),e.isPlaying=!0,e.timerId&&clearInterval(e.timerId);const t=Math.max(250,Math.round(1100/e.speed));e.timerId=setInterval(()=>{if(!document.body.contains(e.el)){this.destroy(e.containerId);return}e.stepIndex<e.snapshots.length-1?(e.stepIndex++,this.renderUI(e)):(this.stopPlayback(e),this.renderUI(e))},t),this.renderUI(e)},renderUI(e){const t=e.snapshots[e.stepIndex],a=e.snapshots.length-1,r=e.result.totalExecutionTime,i={initial:{label:"Awal",cls:"bg-slate-800 text-slate-300 border-slate-700"},running:{label:"Berjalan",cls:"bg-emerald-950/70 text-emerald-300 border-emerald-700/60"},idle:{label:"CPU IDLE",cls:"bg-amber-950/60 text-amber-300 border-amber-700/50"},completed:{label:"Selesai",cls:"bg-blue-950/70 text-blue-300 border-blue-700/60"}},n=i[t.status]||i.initial,s=t.activePid?M.getColor(t.activePid):"#475569",m=e.processes.map(l=>String(l.pid).trim().toUpperCase());e.el.innerHTML=`
      <!-- Header Player -->
      <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div class="flex items-center space-x-2">
          <div class="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
            <i data-lucide="play-circle" class="w-4 h-4"></i>
          </div>
          <div>
            <h3 class="text-sm font-bold text-white">${e.title}</h3>
            <p class="text-[11px] text-slate-400">
              ${e.result.algorithmName} • Total Durasi: <span class="font-mono text-emerald-400 font-bold tabular-nums">${r}u</span>
            </p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-1.5">
          <button data-player-export="svg" class="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[10px] font-semibold inline-flex items-center space-x-1" title="Unduh Gantt Chart sebagai SVG">
            <i data-lucide="image" class="w-3 h-3 text-cyan-400"></i>
            <span>SVG</span>
          </button>
          <button data-player-export="png" class="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[10px] font-semibold inline-flex items-center space-x-1" title="Unduh Gantt Chart sebagai PNG">
            <i data-lucide="download" class="w-3 h-3 text-emerald-400"></i>
            <span>PNG</span>
          </button>
          <span class="text-[10px] font-mono px-2.5 py-0.5 rounded-full border ${n.cls}">
            ${n.label}
          </span>
          <span class="text-[11px] font-mono bg-slate-900 border border-slate-700 px-2.5 py-0.5 rounded-lg text-slate-200 tabular-nums">
            t = <strong>${t.time}</strong>${t.endTime!==void 0&&t.status!=="completed"&&t.status!=="initial"?`–${t.endTime}`:""}
          </span>
        </div>
      </div>

      <!-- Kontrol Pemutaran -->
      <div class="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-900/75 border border-slate-800">
        <div class="flex items-center space-x-1.5">
          <button data-player-action="toggle" class="px-3 py-1.5 rounded-lg ${e.isPlaying?"bg-amber-600 hover:bg-amber-500":"bg-blue-600 hover:bg-blue-500"} text-white text-xs font-semibold flex items-center space-x-1.5 transition-all">
            <i data-lucide="${e.isPlaying?"pause":"play"}" class="w-3.5 h-3.5"></i>
            <span>${e.isPlaying?"Jeda":e.stepIndex>=a?"Putar Ulang":"Putar"}</span>
          </button>
          <button data-player-action="prev" ${e.stepIndex<=0?"disabled":""} class="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 disabled:opacity-35 disabled:cursor-not-allowed" title="Langkah Sebelumnya">
            <i data-lucide="skip-back" class="w-3.5 h-3.5"></i>
          </button>
          <button data-player-action="next" ${e.stepIndex>=a?"disabled":""} class="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 disabled:opacity-35 disabled:cursor-not-allowed" title="Langkah Berikutnya">
            <i data-lucide="skip-forward" class="w-3.5 h-3.5"></i>
          </button>
          <button data-player-action="reset" class="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700" title="Kembali ke Awal (t = 0)">
            <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
          </button>
        </div>

        <!-- Scrubber & Jump-to-Step -->
        <div class="flex items-center space-x-2 flex-1 min-w-[160px] max-w-xs px-1">
          <input data-player-action="scrub" type="range" min="0" max="${a}" value="${e.stepIndex}" class="w-full accent-blue-500 cursor-pointer" aria-label="Slider langkah simulasi">
          <span class="text-[11px] font-mono text-slate-400 shrink-0 tabular-nums">${e.stepIndex}/${a}</span>
        </div>

        <!-- Speed & Jump Select -->
        <div class="flex items-center space-x-1.5">
          <div class="flex items-center bg-slate-800 rounded-lg p-0.5 border border-slate-700 text-[10px] font-mono">
            ${[.5,1,2,4].map(l=>`
              <button data-player-speed="${l}" class="px-1.5 py-1 rounded ${e.speed===l?"bg-blue-600 text-white font-bold":"text-slate-400 hover:text-white"}">${l}x</button>
            `).join("")}
          </div>
          <select data-player-action="jump" aria-label="Lompat ke langkah" class="bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-[10px] text-slate-200 font-mono max-w-[130px] focus:outline-none focus:border-blue-500">
            ${e.snapshots.map(l=>`<option value="${l.index}" ${l.index===e.stepIndex?"selected":""}>#${l.index}: t=${l.time} (${l.activePid||l.status.toUpperCase()})</option>`).join("")}
          </select>
        </div>
      </div>

      <!-- CPU Core & Live Ready Queue State -->
      <div class="grid grid-cols-1 md:grid-cols-12 gap-3">
        <!-- CPU Core Slot -->
        <div class="md:col-span-4 p-3 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2">
          <div class="flex items-center justify-between text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
            <span>CPU Core Aktif</span>
            <i data-lucide="cpu" class="w-3.5 h-3.5 text-blue-400"></i>
          </div>
          ${t.activePid?`
            <div class="flex items-center justify-between p-2.5 rounded-lg border border-white/10 shadow-sm" style="background: linear-gradient(135deg, ${s}33 0%, ${s}18 100%); border-color: ${s}66;">
              <div class="flex items-center space-x-2">
                <span class="w-2.5 h-2.5 rounded-full animate-pulse" style="background-color: ${s}"></span>
                <span class="font-mono font-bold text-sm text-white">${t.activePid}</span>
              </div>
              <div class="text-right font-mono text-[10px] text-slate-200 tabular-nums">
                <div>Durasi blok: <strong>${t.activeDuration}u</strong></div>
                <div class="text-slate-400">Sisa: ${t.activeRemainingBefore}u → ${t.activeRemainingAfter}u</div>
              </div>
            </div>
          `:`
            <div class="p-2.5 rounded-lg bg-slate-800/70 border border-slate-700/60 text-xs font-mono text-slate-400 text-center">
              ${t.status==="completed"?"Semua Proses Selesai":t.status==="idle"?"CPU IDLE (Kosong)":"Menunggu Dispatch"}
            </div>
          `}
        </div>

        <!-- Live Ready Queue -->
        <div class="md:col-span-8 p-3 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2">
          <div class="flex items-center justify-between text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
            <span>Live Ready Queue (Antrean Siap pada t = ${t.time})</span>
            <span class="font-mono text-slate-300">${t.readyQueue.length} Antre</span>
          </div>
          <div class="flex flex-wrap items-center gap-2 min-h-[42px]">
            ${t.readyQueue.length>0?t.readyQueue.map((l,f)=>{const u=M.getColor(l.pid);return`
                <div class="inline-flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-[11px] font-mono">
                  <span class="text-[9px] text-slate-500">#${f+1}</span>
                  <span class="w-2 h-2 rounded-full" style="background-color: ${u}"></span>
                  <strong class="text-white">${l.pid}</strong>
                  <span class="text-slate-400">Sisa:${l.remainingTime}u</span>
                  ${l.priority!==null?`<span class="text-amber-400">P:${l.priority}</span>`:""}
                </div>
              `}).join(""):`
              <span class="text-xs text-slate-500 italic">Ready Queue kosong pada titik waktu ini.</span>
            `}
          </div>
        </div>
      </div>

      <!-- Remaining Burst Tracker Chips -->
      <div class="flex flex-wrap items-center gap-2 text-[10px] font-mono">
        <span class="text-slate-400 uppercase font-sans font-semibold mr-1">Sisa Burst:</span>
        ${m.map(l=>{const f=t.remainingTimes[l]??0,u=t.completedPids.includes(l)||f===0;return`
            <span class="px-2 py-0.5 rounded border tabular-nums ${t.activePid===l?"bg-blue-950/70 border-blue-500/60 text-blue-200 font-bold":u?"bg-emerald-950/40 border-emerald-800/40 text-emerald-400 line-through opacity-75":"bg-slate-800/80 border-slate-700 text-slate-300"}">
              ${l}: ${f}u
            </span>
          `}).join("")}
      </div>

      <!-- Gantt Chart Progresif -->
      <div class="pt-1">
        ${t.ganttSegments.length>0?M.renderTimelineTrack(t.ganttSegments,r,{activeIndex:t.segmentIndex,clickable:!0}):'<div class="h-16 rounded-xl border border-dashed border-slate-700/80 bg-slate-900/40 flex items-center justify-center text-xs text-slate-500">Gantt Chart akan terisi secara bertahap saat simulasi diputar (klik Play atau Langkah Berikutnya).</div>'}
      </div>

      <!-- Narasi Keputusan Langkah Aktif -->
      <div class="p-3 rounded-xl bg-blue-950/20 border border-blue-800/40 text-xs space-y-1">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="font-bold text-blue-300">${t.title}</span>
          <span class="text-[10px] font-mono text-slate-500">Klik blok Gantt atau gunakan tombol ← / → / Space</span>
        </div>
        <p class="text-slate-300 leading-relaxed text-[11px]">${t.description}</p>
      </div>
    `,this.attachPlayerListeners(e),B()},attachPlayerListeners(e){var a,r,i,n,s,m;const t=e.el;(a=t.querySelector('[data-player-action="toggle"]'))==null||a.addEventListener("click",()=>{e.isPlaying?(this.stopPlayback(e),this.renderUI(e)):this.startPlayback(e)}),(r=t.querySelector('[data-player-action="prev"]'))==null||r.addEventListener("click",()=>{this.stopPlayback(e),e.stepIndex>0&&(e.stepIndex--,this.renderUI(e))}),(i=t.querySelector('[data-player-action="next"]'))==null||i.addEventListener("click",()=>{this.stopPlayback(e),e.stepIndex<e.snapshots.length-1&&(e.stepIndex++,this.renderUI(e))}),(n=t.querySelector('[data-player-action="reset"]'))==null||n.addEventListener("click",()=>{this.stopPlayback(e),e.stepIndex=0,this.renderUI(e)}),(s=t.querySelector('[data-player-action="scrub"]'))==null||s.addEventListener("input",l=>{this.stopPlayback(e),e.stepIndex=Number(l.target.value)||0,this.renderUI(e)}),(m=t.querySelector('[data-player-action="jump"]'))==null||m.addEventListener("change",l=>{this.stopPlayback(e),e.stepIndex=Number(l.target.value)||0,this.renderUI(e)}),t.querySelectorAll("[data-player-speed]").forEach(l=>{l.addEventListener("click",()=>{e.speed=Number(l.getAttribute("data-player-speed"))||1,e.isPlaying?this.startPlayback(e):this.renderUI(e)})}),t.querySelectorAll("[data-gantt-seg-index]").forEach(l=>{l.addEventListener("click",()=>{const f=Number(l.getAttribute("data-gantt-seg-index"));!Number.isNaN(f)&&f+1<e.snapshots.length&&(this.stopPlayback(e),e.stepIndex=f+1,this.renderUI(e))})}),t.querySelectorAll("[data-player-export]").forEach(l=>{l.addEventListener("click",()=>{const f=l.getAttribute("data-player-export"),u=String(e.result.algorithm||"gantt").toLowerCase(),{svg:p,width:d,height:o}=Y.generateGanttSVG(e.result.ganttChart,e.result.totalExecutionTime,{title:`Gantt Chart — ${e.result.algorithmName}`,getColor:b=>M.getColor(b)});f==="svg"?Y.downloadSVG(`gantt-${u}.svg`,p):f==="png"&&Y.downloadPNGFromSVG(`gantt-${u}.png`,p,d,o)})})}},H={pidColors:["#3B82F6","#10B981","#F59E0B","#EC4899","#8B5CF6","#06B6D4","#F97316","#14B8A6"],getFormulaInfo(e,t,a){const r=e.processResults;if(t==="avg"){const s={waitingTime:{name:"Average Waiting Time (AWT)",symbol:"Avg WT",formula:"Σ WT / N",color:"text-amber-400",val:e.averageWaitingTime},turnaroundTime:{name:"Average Turnaround Time (ATAT)",symbol:"Avg TAT",formula:"Σ TAT / N",color:"text-emerald-400",val:e.averageTurnaroundTime},responseTime:{name:"Average Response Time (ART)",symbol:"Avg RT",formula:"Σ RT / N",color:"text-blue-400",val:e.averageResponseTime}}[a];if(!s)return null;const m=r.map(l=>l[a]);return{title:s.name,color:s.color,expression:`${s.symbol} = ${s.formula}`,substitution:`(${m.join(" + ")}) / ${r.length} = ${s.val}`,sources:[],highlightCol:a}}const i=r[Number(t)];return i?a==="turnaroundTime"?{title:`Turnaround Time (${i.pid})`,color:"text-emerald-400",expression:"TAT = CT − AT",substitution:`${i.completionTime} − ${i.arrivalTime} = ${i.turnaroundTime}`,sources:["completionTime","arrivalTime"]}:a==="waitingTime"?{title:`Waiting Time (${i.pid})`,color:"text-amber-400",expression:"WT = TAT − BT",substitution:`${i.turnaroundTime} − ${i.burstTime} = ${i.waitingTime}`,sources:["turnaroundTime","burstTime"]}:a==="responseTime"?{title:`Response Time (${i.pid})`,color:"text-purple-400",expression:"RT = First Start − AT",substitution:`${i.firstStartTime} − ${i.arrivalTime} = ${i.responseTime}`,sources:["arrivalTime"]}:null:null},render(e,t=null){const a=typeof e=="string"?document.getElementById(e):e;if(!a)return;if(!t||!t.processResults||t.processResults.length===0){this.renderPlaceholder(a);return}const r=t.processResults,i=r.some(s=>s.priority!==null&&s.priority!==void 0),n=t.systemMetrics||{};a.innerHTML=`
      <!-- Header Tabel Hasil -->
      <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div class="flex items-center space-x-2">
          <div class="w-7 h-7 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center border border-purple-500/20">
            <i data-lucide="calculator" class="w-4 h-4"></i>
          </div>
          <div>
            <h3 class="text-sm font-bold text-white">Tabel Hasil Perhitungan</h3>
            <p class="text-[11px] text-slate-400">Algoritma: <span class="text-purple-400 font-semibold">${t.algorithmName||"Simulasi"}</span></p>
          </div>
        </div>
        <div class="flex items-center space-x-2">
          <button id="btn-export-results-csv" type="button" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[10px] font-semibold inline-flex items-center space-x-1 transition-all" title="Unduh hasil tabel ke CSV">
            <i data-lucide="download" class="w-3 h-3 text-emerald-400"></i>
            <span>Ekspor CSV</span>
          </button>
          <span class="text-[10px] bg-purple-950 text-purple-300 border border-purple-800/50 px-2 py-0.5 rounded font-mono">
            ${r.length} Proses Selesai
          </span>
        </div>
      </div>

      <!-- Kartu Ringkasan Statistik Rata-rata -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
        <div class="p-3.5 rounded-xl bg-amber-950/20 border border-amber-800/40 space-y-1">
          <span class="text-[11px] font-semibold text-amber-400 uppercase tracking-wider block">Avg Waiting Time</span>
          <div class="flex items-baseline space-x-1.5">
            <span class="text-xl font-bold font-mono text-white tabular-nums">${t.averageWaitingTime}</span>
            <span class="text-xs text-amber-400/80 font-mono">unit</span>
          </div>
          <span class="text-[10px] text-slate-400 block font-mono">Total WT / N</span>
        </div>

        <div class="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-800/40 space-y-1">
          <span class="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider block">Avg Turnaround Time</span>
          <div class="flex items-baseline space-x-1.5">
            <span class="text-xl font-bold font-mono text-white tabular-nums">${t.averageTurnaroundTime}</span>
            <span class="text-xs text-emerald-400/80 font-mono">unit</span>
          </div>
          <span class="text-[10px] text-slate-400 block font-mono">Total TAT / N</span>
        </div>

        <div class="p-3.5 rounded-xl bg-blue-950/20 border border-blue-800/40 space-y-1">
          <span class="text-[11px] font-semibold text-blue-400 uppercase tracking-wider block">Avg Response Time</span>
          <div class="flex items-baseline space-x-1.5">
            <span class="text-xl font-bold font-mono text-white tabular-nums">${t.averageResponseTime}</span>
            <span class="text-xs text-blue-400/80 font-mono">unit</span>
          </div>
          <span class="text-[10px] text-slate-400 block font-mono">Total RT / N</span>
        </div>
      </div>

      <!-- Strip Metrik Sistem -->
      <div class="grid grid-cols-3 gap-2.5 text-[11px]">
        <div class="p-2.5 rounded-lg bg-slate-900/70 border border-slate-800 flex items-center justify-between">
          <span class="text-slate-400">CPU Utilization</span>
          <span class="font-mono font-bold text-emerald-400 tabular-nums">${n.cpuUtilization??100}%</span>
        </div>
        <div class="p-2.5 rounded-lg bg-slate-900/70 border border-slate-800 flex items-center justify-between">
          <span class="text-slate-400">Throughput</span>
          <span class="font-mono font-bold text-cyan-400 tabular-nums">${n.throughput??0}/u</span>
        </div>
        <div class="p-2.5 rounded-lg bg-slate-900/70 border border-slate-800 flex items-center justify-between">
          <span class="text-slate-400">Context Switch</span>
          <span class="font-mono font-bold text-amber-400 tabular-nums">${n.contextSwitches??0}x</span>
        </div>
      </div>

      <!-- Tabel Detail Setiap Proses (dengan Interactive Formula Inspector) -->
      <div class="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/60 mt-2">
        <table class="w-full text-left text-xs">
          <thead>
            <tr class="bg-slate-800/70 text-slate-400 font-semibold border-b border-slate-800 text-[11px]">
              <th class="py-2.5 px-3">PID</th>
              <th class="py-2.5 px-3">Arrival (AT)</th>
              <th class="py-2.5 px-3">Burst (BT)</th>
              ${i?'<th class="py-2.5 px-3 text-amber-400">Priority</th>':""}
              <th class="py-2.5 px-3 text-blue-400">Completion (CT)</th>
              <th class="py-2.5 px-3 text-emerald-400">Turnaround (TAT)</th>
              <th class="py-2.5 px-3 text-amber-400">Waiting (WT)</th>
              <th class="py-2.5 px-3 text-purple-400">Response (RT)</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/60 text-slate-200 font-mono text-[11px] tabular-nums">
            ${r.map((s,m)=>{const l=this.pidColors[m%this.pidColors.length];return`
                <tr class="hover:bg-slate-800/40 transition-colors" data-result-row="${m}">
                  <td class="py-2.5 px-3 font-bold flex items-center space-x-1.5">
                    <span class="w-2 h-2 rounded-full inline-block" style="background-color: ${l}"></span>
                    <span>${s.pid}</span>
                  </td>
                  <td class="py-2.5 px-3 text-slate-300 transition-colors" data-cell-row="${m}" data-cell-col="arrivalTime">${s.arrivalTime}</td>
                  <td class="py-2.5 px-3 text-slate-300 transition-colors" data-cell-row="${m}" data-cell-col="burstTime">${s.burstTime}</td>
                  ${i?`<td class="py-2.5 px-3 text-amber-300">${s.priority??"-"}</td>`:""}
                  <td class="py-2.5 px-3 font-semibold text-blue-400 transition-colors" data-cell-row="${m}" data-cell-col="completionTime">${s.completionTime}</td>
                  <td tabindex="0" class="inspect-cell py-2.5 px-3 font-semibold text-emerald-400 cursor-help underline decoration-dotted decoration-emerald-500/50 underline-offset-4 transition-colors focus:outline-none" data-inspect-row="${m}" data-inspect-metric="turnaroundTime" data-cell-row="${m}" data-cell-col="turnaroundTime">${s.turnaroundTime}</td>
                  <td tabindex="0" class="inspect-cell py-2.5 px-3 font-semibold text-amber-400 cursor-help underline decoration-dotted decoration-amber-500/50 underline-offset-4 transition-colors focus:outline-none" data-inspect-row="${m}" data-inspect-metric="waitingTime" data-cell-row="${m}" data-cell-col="waitingTime">${s.waitingTime}</td>
                  <td tabindex="0" class="inspect-cell py-2.5 px-3 font-semibold text-purple-400 cursor-help underline decoration-dotted decoration-purple-500/50 underline-offset-4 transition-colors focus:outline-none" data-inspect-row="${m}" data-inspect-metric="responseTime" data-cell-row="${m}" data-cell-col="responseTime">${s.responseTime}</td>
                </tr>
              `}).join("")}
          </tbody>
          <tfoot>
            <tr class="bg-slate-800/50 border-t border-slate-700 font-mono text-[11px] tabular-nums">
              <td class="py-2.5 px-3 font-sans font-bold text-slate-300" colspan="${i?5:4}">Rata-rata</td>
              <td tabindex="0" class="inspect-cell py-2.5 px-3 font-bold text-emerald-400 cursor-help underline decoration-dotted decoration-emerald-500/50 underline-offset-4 focus:outline-none" data-inspect-row="avg" data-inspect-metric="turnaroundTime">${t.averageTurnaroundTime}</td>
              <td tabindex="0" class="inspect-cell py-2.5 px-3 font-bold text-amber-400 cursor-help underline decoration-dotted decoration-amber-500/50 underline-offset-4 focus:outline-none" data-inspect-row="avg" data-inspect-metric="waitingTime">${t.averageWaitingTime}</td>
              <td tabindex="0" class="inspect-cell py-2.5 px-3 font-bold text-purple-400 cursor-help underline decoration-dotted decoration-purple-500/50 underline-offset-4 focus:outline-none" data-inspect-row="avg" data-inspect-metric="responseTime">${t.averageResponseTime}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <!-- Interactive Formula Inspector Bar -->
      <div id="formula-inspector-bar" class="p-3 rounded-xl bg-slate-900/70 border border-slate-700/80 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-all">
        <div class="flex items-center space-x-2 text-slate-400 text-[11px]">
          <i data-lucide="sigma" class="w-4 h-4 text-blue-400 shrink-0"></i>
          <span>Arahkan kursor atau klik nilai <strong class="text-emerald-400">TAT</strong>, <strong class="text-amber-400">WT</strong>, <strong class="text-purple-400">RT</strong>, atau <strong class="text-slate-200">Rata-rata</strong> untuk inspeksi substitusi rumus.</span>
        </div>
      </div>

      <!-- Keterangan Rumus Perhitungan -->
      <div class="p-3 rounded-lg bg-slate-900/40 border border-slate-800 text-[10px] text-slate-400 font-mono flex flex-wrap gap-x-4 gap-y-1">
        <span><strong class="text-blue-400">CT</strong>: Waktu Selesai</span>
        <span><strong class="text-emerald-400">TAT</strong> = CT − AT</span>
        <span><strong class="text-amber-400">WT</strong> = TAT − BT</span>
        <span><strong class="text-purple-400">RT</strong> = First Start − AT</span>
      </div>
    `,this.attachInspectorListeners(a,t),B()},attachInspectorListeners(e,t){const a=e.querySelector("#formula-inspector-bar"),r=e.querySelectorAll("[data-cell-row][data-cell-col]"),i=e.querySelectorAll(".inspect-cell"),n=()=>{r.forEach(l=>{l.classList.remove("ring-2","ring-inset","ring-blue-400","bg-blue-500/15","ring-white/40")})},s=(l,f,u)=>{n();const p=this.getFormulaInfo(t,l,f);!p||!a||(u&&u.classList.add("ring-2","ring-inset","ring-white/40","bg-blue-500/15"),l==="avg"&&p.highlightCol?e.querySelectorAll(`[data-cell-col="${p.highlightCol}"]`).forEach(d=>{d.classList.add("ring-2","ring-inset","ring-blue-400","bg-blue-500/15")}):p.sources.forEach(d=>{const o=e.querySelector(`[data-cell-row="${l}"][data-cell-col="${d}"]`);o&&o.classList.add("ring-2","ring-inset","ring-blue-400","bg-blue-500/15")}),a.innerHTML=`
        <div class="flex items-center space-x-2">
          <span class="px-2 py-0.5 rounded bg-blue-950 border border-blue-700/50 text-[10px] font-bold ${p.color}">${p.title}</span>
          <span class="font-mono text-[11px] text-slate-300">${p.expression}</span>
        </div>
        <div class="font-mono text-xs font-bold text-white bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-700 tabular-nums">
          ${p.substitution}
        </div>
      `)};i.forEach(l=>{const f=l.getAttribute("data-inspect-row"),u=l.getAttribute("data-inspect-metric");l.addEventListener("mouseenter",()=>s(f,u,l)),l.addEventListener("focus",()=>s(f,u,l)),l.addEventListener("click",()=>s(f,u,l))});const m=e.querySelector("#btn-export-results-csv");m&&m.addEventListener("click",()=>{const l=String(t.algorithm||"simulasi").toLowerCase();F.downloadCSV(`hasil-${l}.csv`,F.resultsToCSV(t))})},renderPlaceholder(e){const t=typeof e=="string"?document.getElementById(e):e;t&&(t.innerHTML=`
      <div class="flex items-center justify-between pb-3 border-b border-slate-800">
        <h3 class="text-sm font-bold text-white flex items-center space-x-2">
          <i data-lucide="calculator" class="w-4 h-4 text-purple-400"></i>
          <span>Tabel Hasil & Metrik Rata-rata</span>
        </h3>
        <span class="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-mono">Belum Dijalankan</span>
      </div>
      <div class="py-10 text-center text-slate-400 text-xs space-y-2">
        <div class="w-10 h-10 rounded-xl bg-slate-800/80 mx-auto flex items-center justify-center text-slate-500 border border-slate-700">
          <i data-lucide="table" class="w-5 h-5"></i>
        </div>
        <p class="text-slate-400 font-medium">Tabel Hasil Perhitungan Siap</p>
        <p class="text-[11px] text-slate-500 max-w-sm mx-auto">
          Hasil Completion Time (CT), Turnaround Time (TAT), Waiting Time (WT), dan Response Time (RT) akan dihitung otomatis saat simulasi dijalankan.
        </p>
      </div>
    `,B())}},z={render(e,t=[],a="FCFS (FIFO)"){const r=typeof e=="string"?document.getElementById(e):e;if(r){if(!t||t.length===0){this.renderPlaceholder(r);return}r.innerHTML=`
      <!-- Header Step-by-Step -->
      <div class="flex items-center justify-between pb-3 border-b border-slate-800">
        <div class="flex items-center space-x-2">
          <div class="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20">
            <i data-lucide="help-circle" class="w-4 h-4"></i>
          </div>
          <div>
            <h3 class="text-sm font-bold text-white">Penjelasan Langkah-Langkah Perhitungan</h3>
            <p class="text-[11px] text-slate-400">Log Pengambilan Keputusan CPU • <span class="text-amber-400 font-semibold">${a}</span></p>
          </div>
        </div>
        <span class="text-[10px] bg-slate-800 text-slate-300 border border-slate-700 px-2 py-0.5 rounded font-mono">
          ${t.length} Langkah
        </span>
      </div>

      <!-- Timeline Langkah-langkah -->
      <div class="space-y-3 pt-2">
        ${t.map((i,n)=>{const s=i.type==="IDLE";return`
            <div class="p-3.5 rounded-xl border ${s?"bg-slate-900/80 border-slate-700/80":"bg-slate-900/60 border-slate-800"} space-y-2">
              <div class="flex items-center justify-between">
                <div class="flex items-center space-x-2">
                  <span class="w-5 h-5 rounded-full ${s?"bg-slate-700 text-slate-300":"bg-blue-600/20 text-blue-400 border border-blue-500/30"} flex items-center justify-center text-[10px] font-mono font-bold">
                    ${n+1}
                  </span>
                  <span class="text-xs font-bold text-white">${i.title}</span>
                </div>
                <span class="text-[10px] font-mono px-2 py-0.5 rounded ${s?"bg-slate-800 text-slate-400":"bg-blue-950 text-blue-400 border border-blue-800/40"}">
                  t = ${i.time}
                </span>
              </div>

              <p class="text-xs text-slate-300 leading-relaxed pl-7">
                ${i.description}
              </p>

              ${!s&&i.ct!==void 0?`
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 pl-7 pt-1 font-mono text-[11px]">
                  <div class="bg-slate-800/60 p-1.5 rounded border border-slate-700/40">
                    <span class="text-slate-400 block text-[9px] uppercase">Waktu Selesai (CT)</span>
                    <span class="text-blue-400 font-bold">${i.ct}</span>
                  </div>
                  <div class="bg-slate-800/60 p-1.5 rounded border border-slate-700/40">
                    <span class="text-slate-400 block text-[9px] uppercase">Turnaround (TAT)</span>
                    <span class="text-emerald-400 font-bold">${i.tat}</span>
                  </div>
                  <div class="bg-slate-800/60 p-1.5 rounded border border-slate-700/40">
                    <span class="text-slate-400 block text-[9px] uppercase">Waiting Time (WT)</span>
                    <span class="text-amber-400 font-bold">${i.wt}</span>
                  </div>
                  <div class="bg-slate-800/60 p-1.5 rounded border border-slate-700/40">
                    <span class="text-slate-400 block text-[9px] uppercase">Response Time (RT)</span>
                    <span class="text-purple-400 font-bold">${i.rt}</span>
                  </div>
                </div>
              `:""}
            </div>
          `}).join("")}
      </div>
    `,B()}},renderPlaceholder(e){const t=typeof e=="string"?document.getElementById(e):e;t&&(t.innerHTML=`
      <div class="flex items-center justify-between pb-3 border-b border-slate-800">
        <h3 class="text-sm font-bold text-white flex items-center space-x-2">
          <i data-lucide="help-circle" class="w-4 h-4 text-amber-400"></i>
          <span>Penjelasan Langkah Perhitungan</span>
        </h3>
        <span class="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-mono">Belum Dijalankan</span>
      </div>
      <div class="py-6 text-center text-slate-500 text-xs">
        Log kronologis pemilihan proses di Ready Queue akan ditampilkan di sini saat simulasi dihitung.
      </div>
    `,B())}},G={sampleData:[{pid:"P1",arrivalTime:0,burstTime:5,priority:2},{pid:"P2",arrivalTime:1,burstTime:3,priority:1},{pid:"P3",arrivalTime:2,burstTime:4,priority:3}],pidColors:["#3B82F6","#10B981","#F59E0B","#EC4899","#8B5CF6","#06B6D4","#F97316","#14B8A6"],render(e,t){const a=typeof e=="string"?document.getElementById(e):e;if(!a)return;const r=K(t.selectedAlgorithm),i=r.requiresPriority,n=r.requiresQuantum,s=t.processes||[],m=r.name||"Simulasi";a.innerHTML=`
      <!-- Header Form Input -->
      <div class="flex items-center justify-between pb-3 border-b border-slate-800">
        <div class="flex items-center space-x-2">
          <div class="w-7 h-7 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center border border-blue-500/20">
            <i data-lucide="list-plus" class="w-4 h-4"></i>
          </div>
          <div>
            <h3 class="text-sm font-bold text-white">Input Data Proses</h3>
            <p class="text-[11px] text-slate-400">Mode: <span class="text-blue-400 font-semibold">${m}</span></p>
          </div>
        </div>
        <div class="flex items-center space-x-1.5">
          <button id="btn-share-sim" type="button" class="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-blue-300 border border-slate-700 text-[10px] font-semibold inline-flex items-center space-x-1 transition-all" title="Salin tautan simulasi untuk dibagikan">
            <i data-lucide="share-2" class="w-3 h-3"></i>
            <span>Bagikan</span>
          </button>
          <span class="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full border border-slate-700 font-mono">
            ${s.length} Proses
          </span>
        </div>
      </div>

      <!-- Field Kondisional: Time Quantum (Hanya untuk Round Robin) -->
      <div id="quantum-field-wrapper" class="${n?"block":"hidden"} p-3.5 rounded-xl bg-blue-950/30 border border-blue-800/40 space-y-2">
        <div class="flex items-center justify-between">
          <label for="input-time-quantum" class="text-xs font-semibold text-blue-300 flex items-center space-x-1.5">
            <i data-lucide="clock" class="w-3.5 h-3.5 text-blue-400"></i>
            <span>Time Quantum (q)</span>
          </label>
          <span class="text-[10px] text-blue-400/80 bg-blue-900/40 px-2 py-0.5 rounded">Wajib > 0</span>
        </div>
        <div class="flex items-center space-x-2">
          <input 
            type="number" 
            id="input-time-quantum" 
            min="1" 
            step="1" 
            value="${t.timeQuantum||2}" 
            class="w-full bg-slate-900/80 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            placeholder="Contoh: 2"
          >
          <span class="text-xs text-slate-400 font-mono">time unit</span>
        </div>
      </div>

      <!-- Field Kondisional: Skala Prioritas (Hanya untuk Priority NP & P) -->
      <div id="priority-scale-wrapper" class="${i?"block":"hidden"} p-3 rounded-xl bg-amber-950/25 border border-amber-700/40 space-y-2">
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-semibold text-amber-300 flex items-center space-x-1.5">
            <i data-lucide="arrow-up-down" class="w-3.5 h-3.5 text-amber-400"></i>
            <span>Konvensi Skala Prioritas</span>
          </span>
          <select id="select-priority-order" aria-label="Konvensi Skala Prioritas" class="bg-slate-900 border border-amber-700/50 rounded-lg px-2.5 py-1 text-[11px] text-amber-200 focus:outline-none focus:border-amber-400">
            <option value="asc" ${(t.priorityOrder||"asc")==="asc"?"selected":""}>Angka Kecil = Tinggi (1 &gt; 3)</option>
            <option value="desc" ${t.priorityOrder==="desc"?"selected":""}>Angka Besar = Tinggi (3 &gt; 1)</option>
          </select>
        </div>
      </div>

      <!-- Tabel Input Proses -->
      <div class="space-y-2">
        <div class="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/50">
          <table class="w-full text-left text-xs">
            <thead>
              <tr class="bg-slate-800/60 text-slate-400 font-semibold border-b border-slate-800 text-[11px]">
                <th class="py-2.5 px-3 w-10 text-center">#</th>
                <th class="py-2.5 px-2">PID</th>
                <th class="py-2.5 px-2">Arrival (AT)</th>
                <th class="py-2.5 px-2">Burst (BT)</th>
                ${i?'<th class="py-2.5 px-2 text-amber-400">Priority</th>':""}
                <th class="py-2.5 px-2 text-center w-10">Aksi</th>
              </tr>
            </thead>
            <tbody id="process-table-body" class="divide-y divide-slate-800/60 text-slate-200">
              ${s.map((l,f)=>this.renderRow(l,f,i,s.length)).join("")}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Action Buttons (Tambah, Preset, Random, Reset, CSV) -->
      <div class="flex flex-wrap items-center gap-2 pt-1">
        <button id="btn-add-process" class="flex-1 min-w-[115px] px-3 py-2 bg-slate-800 hover:bg-slate-700 text-blue-400 hover:text-blue-300 border border-slate-700 rounded-lg text-xs font-semibold flex items-center justify-center space-x-1.5 transition-all">
          <i data-lucide="plus" class="w-3.5 h-3.5"></i>
          <span>Tambah Proses</span>
        </button>

        <button id="btn-random-process" class="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-emerald-400 hover:text-emerald-300 border border-slate-700 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all" title="Generate dataset proses acak yang valid">
          <i data-lucide="shuffle" class="w-3.5 h-3.5"></i>
          <span>Acak</span>
        </button>

        <button id="btn-toggle-csv" class="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all" title="Impor atau ekspor data proses dalam format CSV">
          <i data-lucide="file-spreadsheet" class="w-3.5 h-3.5 text-cyan-400"></i>
          <span>CSV</span>
        </button>

        <button id="btn-reset-process" class="px-3 py-2 bg-slate-800/60 hover:bg-red-950/40 text-slate-400 hover:text-red-400 border border-slate-700/80 rounded-lg text-xs font-medium flex items-center space-x-1 transition-all" title="Reset Data Proses">
          <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
          <span>Reset</span>
        </button>
      </div>

      <!-- Preset Skenario Edukatif -->
      <div class="flex items-center gap-2 pt-0.5">
        <select id="select-scenario-preset" aria-label="Pilih Preset Skenario Edukatif" class="flex-1 bg-slate-900/90 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-[11px] text-slate-200 focus:outline-none focus:border-blue-500">
          <option value="">-- Muat Preset Skenario Edukatif --</option>
          ${ie.map(l=>`<option value="${l.id}">${l.label}</option>`).join("")}
        </select>
        <button id="btn-load-sample" class="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 rounded-lg text-[11px] font-semibold flex items-center space-x-1 transition-all shrink-0" title="Muat Data Contoh PRD (P1, P2, P3)">
          <i data-lucide="file-text" class="w-3.5 h-3.5"></i>
          <span>Contoh</span>
        </button>
      </div>

      <!-- Panel Impor / Ekspor CSV (Collapsible) -->
      <div id="csv-panel" class="hidden p-3.5 rounded-xl bg-slate-900/90 border border-cyan-800/50 space-y-3 text-xs">
        <div class="flex items-center justify-between">
          <span class="font-bold text-cyan-300 flex items-center space-x-1.5">
            <i data-lucide="upload" class="w-3.5 h-3.5"></i>
            <span>Impor / Ekspor CSV</span>
          </span>
          <div class="flex items-center space-x-1.5">
            <button id="btn-csv-ai-prompt" type="button" class="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-300 text-[10px] font-medium border border-slate-700" title="Salin prompt AI untuk konversi tabel soal menjadi CSV">Salin Prompt AI</button>
            <button id="btn-csv-template" type="button" class="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-medium border border-slate-700">Template</button>
            <button id="btn-csv-export-input" type="button" class="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-emerald-300 text-[10px] font-medium border border-slate-700">Ekspor Data</button>
          </div>
        </div>
        <textarea id="csv-import-textarea" rows="4" class="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-[11px] font-mono text-slate-200 focus:outline-none focus:border-cyan-500" placeholder="pid,arrival,burst${i?",priority":""}&#10;P1,0,5${i?",2":""}&#10;P2,1,3${i?",1":""}"></textarea>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <label class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[11px] cursor-pointer inline-flex items-center space-x-1.5">
            <i data-lucide="folder-open" class="w-3.5 h-3.5 text-cyan-400"></i>
            <span>Pilih File .csv</span>
            <input id="csv-file-input" type="file" accept=".csv,text/csv" class="hidden">
          </label>
          <button id="btn-csv-apply" type="button" class="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-[11px] font-semibold">Terapkan CSV</button>
        </div>
      </div>

      <!-- Primary Action: Hitung Simulasi -->
      <div class="pt-2">
        <button id="btn-run-simulation" class="w-full py-2.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-600/25 flex items-center justify-center space-x-2 transition-all">
          <i data-lucide="play" class="w-4 h-4 fill-current"></i>
          <span>Hitung Simulasi (${m})</span>
        </button>
      </div>

      <!-- Stale Result Notice -->
      <div id="process-stale-notice" class="${t.isResultStale&&t.simulationResult?"":"hidden"} p-3 rounded-xl bg-amber-950/35 border border-amber-700/50 text-amber-200 text-[11px] flex items-center space-x-2">
        <i data-lucide="alert-triangle" class="w-4 h-4 text-amber-400 shrink-0"></i>
        <span>Data proses atau parameter berubah. Klik <strong>Hitung Simulasi</strong> untuk memperbarui hasil di sebelah kanan.</span>
      </div>

      <!-- Alert & Notification Container -->
      <div id="process-alert-container" class="space-y-2 empty:hidden"></div>
    `,this.attachEventListeners(a,t),B()},renderRow(e,t,a,r){const i=this.pidColors[t%this.pidColors.length],n=r>1;return`
      <tr class="hover:bg-slate-800/40 transition-colors" data-row-index="${t}">
        <td class="py-2 px-3 text-center">
          <span class="w-2 h-2 rounded-full inline-block" style="background-color: ${i}"></span>
        </td>
        <td class="py-2 px-2">
          <input 
            type="text" 
            class="input-proc-pid w-16 bg-slate-900 border border-slate-700/80 rounded px-2 py-1 text-xs text-white font-mono uppercase focus:outline-none focus:border-blue-500" 
            value="${e.pid||""}" 
            data-index="${t}"
            placeholder="P1"
          >
        </td>
        <td class="py-2 px-2">
          <input 
            type="number" 
            min="0" 
            step="1"
            class="input-proc-at w-16 bg-slate-900 border border-slate-700/80 rounded px-2 py-1 text-xs text-white font-mono focus:outline-none focus:border-blue-500" 
            value="${e.arrivalTime??0}" 
            data-index="${t}"
          >
        </td>
        <td class="py-2 px-2">
          <input 
            type="number" 
            min="1" 
            step="1"
            class="input-proc-bt w-16 bg-slate-900 border border-slate-700/80 rounded px-2 py-1 text-xs text-white font-mono focus:outline-none focus:border-blue-500" 
            value="${e.burstTime??1}" 
            data-index="${t}"
          >
        </td>
        ${a?`
          <td class="py-2 px-2">
            <input 
              type="number" 
              min="1" 
              step="1"
              class="input-proc-priority w-16 bg-slate-900 border border-amber-600/50 rounded px-2 py-1 text-xs text-amber-300 font-mono focus:outline-none focus:border-amber-400" 
              value="${e.priority??1}" 
              data-index="${t}"
            >
          </td>
        `:""}
        <td class="py-2 px-2 text-center">
          <button 
            type="button" 
            class="btn-delete-proc p-1.5 rounded text-slate-500 hover:text-red-400 hover:bg-red-950/40 transition-colors ${n?"":"opacity-30 cursor-not-allowed hover:text-slate-500 hover:bg-transparent"}" 
            data-index="${t}"
            ${n?'title="Hapus proses ini"':'disabled title="Minimal 1 proses harus tersedia"'}
          >
            <i data-lucide="trash-2" class="w-3.5 h-3.5 pointer-events-none"></i>
          </button>
        </td>
      </tr>
    `},attachEventListeners(e,t){const a=this,r=()=>{if(U.saveWorkspace(t),t.simulationResult){t.isResultStale=!0;const k=e.querySelector("#process-stale-notice");k&&k.classList.remove("hidden")}},i=e.querySelector("#input-time-quantum");i&&i.addEventListener("input",k=>{t.timeQuantum=parseInt(k.target.value,10)||0,r()});const n=e.querySelector("#select-priority-order");n&&n.addEventListener("change",k=>{t.priorityOrder=k.target.value==="desc"?"desc":"asc",r()}),e.querySelectorAll(".input-proc-pid").forEach(k=>{k.addEventListener("input",x=>{const T=parseInt(x.target.getAttribute("data-index"),10);t.processes[T]&&(t.processes[T].pid=x.target.value.trim().toUpperCase(),r())})}),e.querySelectorAll(".input-proc-at").forEach(k=>{k.addEventListener("input",x=>{const T=parseInt(x.target.getAttribute("data-index"),10);t.processes[T]&&(t.processes[T].arrivalTime=x.target.value===""?"":Number(x.target.value),r())})}),e.querySelectorAll(".input-proc-bt").forEach(k=>{k.addEventListener("input",x=>{const T=parseInt(x.target.getAttribute("data-index"),10);t.processes[T]&&(t.processes[T].burstTime=x.target.value===""?"":Number(x.target.value),r())})}),e.querySelectorAll(".input-proc-priority").forEach(k=>{k.addEventListener("input",x=>{const T=parseInt(x.target.getAttribute("data-index"),10);t.processes[T]&&(t.processes[T].priority=x.target.value===""?"":Number(x.target.value),r())})}),e.querySelectorAll(".btn-delete-proc").forEach(k=>{k.addEventListener("click",x=>{const T=parseInt(k.getAttribute("data-index"),10);t.processes.length>1?(t.processes.splice(T,1),t.simulationResult&&(t.isResultStale=!0),a.render(e,t),a.clearAlert(e)):a.showAlert(e,"error",["Minimal satu proses harus tersedia dalam simulasi."])})});const s=e.querySelector("#btn-add-process");s&&s.addEventListener("click",()=>{const k=t.processes.length+1;t.processes.push({pid:`P${k}`,arrivalTime:0,burstTime:2,priority:k}),t.simulationResult&&(t.isResultStale=!0),a.render(e,t),a.clearAlert(e)});const m=e.querySelector("#btn-load-sample");m&&m.addEventListener("click",()=>{t.processes=JSON.parse(JSON.stringify(a.sampleData)),t.timeQuantum=2,t.simulationResult&&(t.isResultStale=!0),a.render(e,t),a.showAlert(e,"success",["Data contoh berhasil dimuat (P1: AT 0, BT 5; P2: AT 1, BT 3; P3: AT 2, BT 4)."])});const l=e.querySelector("#btn-reset-process");l&&l.addEventListener("click",()=>{t.processes=[{pid:"P1",arrivalTime:0,burstTime:5,priority:1}],t.timeQuantum=2,t.simulationResult=null,t.isResultStale=!1,L.destroy("gantt-chart-container"),M.renderPlaceholder("gantt-chart-container"),H.renderPlaceholder("results-table-container"),z.renderPlaceholder("step-explanation-container"),a.render(e,t),a.showAlert(e,"info",["Data proses dan hasil perhitungan lama telah direset."])});const f=e.querySelector("#btn-run-simulation");f&&f.addEventListener("click",()=>{a.handleRunSimulation(e,t)});const u=e.querySelector("#btn-random-process");u&&u.addEventListener("click",()=>{t.processes=Te(Math.max(3,Math.min(6,t.processes.length||4))),t.simulationResult&&(t.isResultStale=!0),a.render(e,t),a.showAlert(e,"info",[`Dataset acak (${t.processes.length} proses) berhasil dibuat. Klik Hitung Simulasi untuk melihat hasilnya.`])});const p=e.querySelector("#select-scenario-preset");p&&p.addEventListener("change",k=>{const x=ie.find(T=>T.id===k.target.value);x&&(t.processes=JSON.parse(JSON.stringify(x.processes)),x.timeQuantum&&(t.timeQuantum=x.timeQuantum),t.simulationResult&&(t.isResultStale=!0),a.render(e,t),a.showAlert(e,"success",[`Preset "${x.label}" dimuat (${x.processes.length} proses). Rekomendasi: uji pada ${x.recommendedAlgo.toUpperCase()}.`]))});const d=e.querySelector("#csv-panel"),o=e.querySelector("#btn-toggle-csv");o&&d&&o.addEventListener("click",()=>{d.classList.toggle("hidden")});const b=e.querySelector("#btn-csv-template");b&&b.addEventListener("click",()=>{const k=K(t.selectedAlgorithm).requiresPriority;F.downloadCSV("processqueue-template.csv",F.getTemplateCSV(k))});const h=e.querySelector("#btn-csv-ai-prompt");h&&h.addEventListener("click",async()=>{var T;const k=K(t.selectedAlgorithm),x=F.buildAIPrompt(k.name,k.requiresPriority);try{(T=navigator==null?void 0:navigator.clipboard)!=null&&T.writeText?(await navigator.clipboard.writeText(x),h.textContent="Tersalin!",setTimeout(()=>{h.textContent="Salin Prompt AI"},1800)):a.showAlert(e,"info",[x])}catch{a.showAlert(e,"info",[x])}});const g=e.querySelector("#btn-csv-export-input");g&&g.addEventListener("click",()=>{const k=K(t.selectedAlgorithm).requiresPriority;F.downloadCSV("dataset-proses.csv",F.processesToCSV(t.processes,k))});const v=e.querySelector("#csv-import-textarea"),y=e.querySelector("#csv-file-input");y&&v&&y.addEventListener("change",k=>{var w;const x=(w=k.target.files)==null?void 0:w[0];if(!x)return;const T=new FileReader;T.onload=()=>{v.value=String(T.result||"")},T.readAsText(x)});const c=e.querySelector("#btn-csv-apply");c&&v&&c.addEventListener("click",()=>{const k=K(t.selectedAlgorithm).requiresPriority,x=F.parseProcessCSV(v.value,k);if(!x.ok){a.showAlert(e,"error",[x.error]);return}t.processes=x.processes,t.simulationResult&&(t.isResultStale=!0),U.saveWorkspace(t),a.render(e,t),a.showAlert(e,"success",[`Berhasil mengimpor ${x.processes.length} proses dari CSV.`])});const $=e.querySelector("#btn-share-sim");$&&$.addEventListener("click",async()=>{var T;const k=U.encodeShareHash(t),x=`${window.location.origin}${window.location.pathname}${k}`;window.history.replaceState(null,"",k);try{(T=navigator==null?void 0:navigator.clipboard)!=null&&T.writeText?(await navigator.clipboard.writeText(x),a.showAlert(e,"success",["Tautan skenario simulasi berhasil disalin ke clipboard!"])):a.showAlert(e,"info",[`Tautan skenario: ${x}`])}catch{a.showAlert(e,"info",[`Tautan skenario: ${x}`])}})},renderSimulationOutput(e,t,a,r){t.simulationResult=a,t.isResultStale=!1,U.saveWorkspace(t);const i=e.querySelector("#process-stale-notice");i&&i.classList.add("hidden"),L.render("gantt-chart-container",t.processes,a,{initialStep:"end",title:"Visualisasi Gantt Chart & Pemutar Simulasi"}),H.render("results-table-container",a),z.render("step-explanation-container",a.steps,a.algorithmName),this.showAlert(e,"success",r)},handleRunSimulation(e,t){const a=le.validateProcesses(t.processes,t.selectedAlgorithm,t.timeQuantum);if(!a.isValid){this.showAlert(e,"error",a.errors);return}try{const r=Z(t.selectedAlgorithm,t.processes,t.timeQuantum,{priorityOrder:t.priorityOrder||"asc"}),i=[`Simulasi ${r.algorithmName} berhasil dihitung (${r.processResults.length} proses).`,`Rata-rata: WT = ${r.averageWaitingTime}u | TAT = ${r.averageTurnaroundTime}u | RT = ${r.averageResponseTime}u`,r.systemMetrics?`Utilitas CPU: ${r.systemMetrics.cpuUtilization}% | Context Switch: ${r.systemMetrics.contextSwitches}x | Throughput: ${r.systemMetrics.throughput}/u`:"Hasil visualisasi Gantt Chart, tabel metrik, dan log langkah telah diperbarui."];this.renderSimulationOutput(e,t,r,i)}catch(r){const i=t.processes.length,n=t.selectedAlgorithm.toUpperCase();this.showAlert(e,"error",[`Gagal menjalankan simulasi [${n}] untuk ${i} proses: ${r.message}`])}},showAlert(e,t,a=[]){const r=e.querySelector("#process-alert-container");if(!r)return;if(a.length===0){r.innerHTML="";return}const i={error:{bg:"bg-red-950/40 border-red-800/60 text-red-300",icon:"alert-circle",title:"Input Tidak Valid"},success:{bg:"bg-emerald-950/40 border-emerald-800/60 text-emerald-300",icon:"check-circle-2",title:"Siap Disimulasikan"},info:{bg:"bg-blue-950/40 border-blue-800/60 text-blue-300",icon:"info",title:"Informasi"}},n=i[t]||i.info;r.innerHTML=`
      <div class="p-3 rounded-xl border ${n.bg} text-xs space-y-1.5 fade-in">
        <div class="flex items-center space-x-1.5 font-bold">
          <i data-lucide="${n.icon}" class="w-4 h-4 shrink-0"></i>
          <span>${n.title}</span>
        </div>
        <ul class="list-disc list-inside space-y-1 pl-1 text-[11px] leading-relaxed">
          ${a.map(s=>`<li>${s}</li>`).join("")}
        </ul>
      </div>
    `,B()},clearAlert(e){const t=e.querySelector("#process-alert-container");t&&(t.innerHTML="")}},ke={chartInstances:{},defaultBenchmarkData:[{pid:"P1",arrivalTime:0,burstTime:6,priority:3},{pid:"P2",arrivalTime:1,burstTime:4,priority:1},{pid:"P3",arrivalTime:2,burstTime:2,priority:2},{pid:"P4",arrivalTime:3,burstTime:5,priority:4}],runAllBenchmarks(e,t=2,a={}){const r=a.priorityOrder==="desc"?"desc":"asc";return V.map(i=>({key:i.key,name:i.requiresQuantum?`Round Robin (q=${t})`:i.name,shortName:i.shortName,type:i.type,special:i.requiresQuantum?`Time Quantum = ${t}`:i.requiresPriority?r==="desc"?"Prioritas (Besar=Tinggi)":"Prioritas (Kecil=Tinggi)":i.special,result:i.run(e,t,{priorityOrder:r})}))},analyzeQuantumSensitivity(e,t=8){var n;const a=Math.max(1,...e.map(s=>Number(s.burstTime)||1)),r=Math.min(10,Math.max(6,Math.min(t,a+1))),i=[];for(let s=1;s<=r;s++){const m=Z("round-robin",e,s);i.push({quantum:s,awt:m.averageWaitingTime,atat:m.averageTurnaroundTime,art:m.averageResponseTime,contextSwitches:((n=m.systemMetrics)==null?void 0:n.contextSwitches)??0})}return i},render(e,t,a={}){const r=typeof e=="string"?document.getElementById(e):e;if(!r)return;let i=t.processes;(!i||i.length===0)&&(i=this.defaultBenchmarkData,t.processes=JSON.parse(JSON.stringify(this.defaultBenchmarkData)));const n=t.timeQuantum??2,s=le.validateProcesses(i,"priority",n),m=Number(n);if((!Number.isInteger(m)||m<=0)&&(s.isValid=!1,s.errors.push("Time Quantum Round Robin harus berupa bilangan bulat positif (> 0).")),!s.isValid){Object.values(this.chartInstances).forEach(c=>{c&&typeof c.destroy=="function"&&c.destroy()}),this.chartInstances={},r.innerHTML=`
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <h2 class="text-xl md:text-2xl font-bold text-white">Algorithm Comparison</h2>
            <p class="text-xs text-slate-400">Validasi dataset diperlukan sebelum menjalankan benchmark</p>
          </div>
          <button id="btn-compare-edit-data" class="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all">
            <i data-lucide="edit" class="w-3.5 h-3.5"></i>
            <span>Perbaiki Data Proses</span>
          </button>
        </div>
        <div class="p-5 rounded-xl bg-red-950/40 border border-red-800/60 text-red-200 space-y-2 text-xs">
          <div class="flex items-center space-x-2 font-bold text-red-300">
            <i data-lucide="alert-circle" class="w-4 h-4"></i>
            <span>Dataset Proses Tidak Valid untuk Benchmark</span>
          </div>
          <ul class="list-disc list-inside space-y-1 text-red-200/90">
            ${s.errors.map(c=>`<li>${c}</li>`).join("")}
          </ul>
        </div>
      `,this.attachEventListeners(r,t,a),B();return}const l=Math.max(1,parseInt(n,10)||2),f=t.priorityOrder==="desc"?"desc":"asc",u=this.runAllBenchmarks(i,l,{priorityOrder:f}),p=Math.min(...u.map(c=>c.result.averageWaitingTime)),d=Math.min(...u.map(c=>c.result.averageTurnaroundTime)),o=Math.min(...u.map(c=>c.result.averageResponseTime)),b=u.filter(c=>c.result.averageWaitingTime===p).map(c=>c.name).join(", "),h=u.filter(c=>c.result.averageTurnaroundTime===d).map(c=>c.name).join(", "),g=u.filter(c=>c.result.averageResponseTime===o).map(c=>c.name).join(", "),v=this.analyzeQuantumSensitivity(i,Math.max(8,l)),y=v.reduce((c,$)=>$.awt<c.awt?$:c,v[0]);r.innerHTML=`
      <!-- Header Section -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div class="flex items-center space-x-2">
            <span class="px-2.5 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-[11px] font-semibold uppercase">
              Benchmarking Engine
            </span>
            <span class="text-xs text-slate-400">• ${u.length} Algoritma Unik</span>
          </div>
          <h2 class="text-xl md:text-2xl font-bold text-white mt-1">Algorithm Comparison</h2>
          <p class="text-xs text-slate-400">Evaluasi performa FCFS, SJF (NP), SRTF (P), Priority (NP &amp; P), Round Robin, dan HRN pada dataset proses yang identik</p>
        </div>

        <!-- Tombol Aksi Cepat -->
        <div class="flex flex-wrap items-center gap-2">
          <button id="btn-compare-edit-data" class="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all">
            <i data-lucide="edit" class="w-3.5 h-3.5 text-blue-400"></i>
            <span>Edit Data Proses</span>
          </button>
          <button id="btn-compare-re-run" class="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold flex items-center space-x-1.5 shadow-lg shadow-blue-600/25 transition-all">
            <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
            <span>Jalankan Ulang Benchmark</span>
          </button>
        </div>
      </div>

      <!-- Dataset & Parameter Banner -->
      <div class="dashboard-card p-4 bg-slate-900/60 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="space-y-1.5">
          <span class="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Dataset Aktif yang Dibandingkan:</span>
          <div class="flex flex-wrap items-center gap-2">
            ${i.map(c=>`
              <span class="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-xs font-mono text-slate-200">
                <strong class="text-blue-400">${c.pid}</strong>
                <span class="text-slate-400 text-[11px]">(AT:${c.arrivalTime}, BT:${c.burstTime}, Prio:${c.priority??1})</span>
              </span>
            `).join("")}
          </div>
        </div>

        <!-- Parameter Controls: Time Quantum (RR) & Skala Prioritas -->
        <div class="flex flex-wrap items-center gap-2 shrink-0">
          <div class="flex items-center space-x-2 bg-slate-800/80 p-2 rounded-xl border border-slate-700">
            <label for="compare-input-tq" class="text-xs font-semibold text-blue-300">Quantum (RR):</label>
            <input 
              type="number" 
              id="compare-input-tq" 
              min="1" 
              step="1" 
              value="${l}" 
              class="w-14 bg-slate-900 border border-slate-600 rounded px-2 py-1 text-xs text-white font-mono text-center focus:outline-none focus:border-blue-500"
            >
            <button id="btn-update-tq" class="px-2 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs font-medium">Update</button>
          </div>

          <div class="flex items-center space-x-2 bg-slate-800/80 p-2 rounded-xl border border-slate-700">
            <label for="compare-priority-order" class="text-xs font-semibold text-amber-300">Prioritas:</label>
            <select id="compare-priority-order" class="bg-slate-900 border border-slate-600 rounded px-2 py-1 text-xs text-amber-200 focus:outline-none focus:border-amber-400">
              <option value="asc" ${f==="asc"?"selected":""}>Kecil = Tinggi</option>
              <option value="desc" ${f==="desc"?"selected":""}>Besar = Tinggi</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Kartu Ringkasan Algoritma Terbaik (Highlight Cards) -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <!-- Best Waiting Time Card -->
        <div class="dashboard-card p-5 space-y-2.5 border-t-2 border-t-amber-500 relative overflow-hidden group">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center space-x-1.5">
              <i data-lucide="award" class="w-4 h-4"></i>
              <span>Paling Minim Waktu Tunggu</span>
            </span>
            <span class="text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded font-mono font-bold">AWT Terbaik</span>
          </div>
          <div>
            <h4 class="text-base font-extrabold text-white group-hover:text-amber-400 transition-colors">${b}</h4>
            <p class="text-xs text-slate-400">Rata-rata Waktu Tunggu: <strong class="text-amber-400 font-mono text-sm">${p}</strong> unit waktu</p>
          </div>
          <div class="text-[11px] text-slate-400 pt-1 border-t border-slate-800/80">
            Algoritma ini paling efisien dalam mengurangi waktu tunggu proses di Ready Queue.
          </div>
        </div>

        <!-- Best Turnaround Time Card -->
        <div class="dashboard-card p-5 space-y-2.5 border-t-2 border-t-emerald-500 relative overflow-hidden group">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center space-x-1.5">
              <i data-lucide="zap" class="w-4 h-4"></i>
              <span>Total Siklus Tercepat</span>
            </span>
            <span class="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-mono font-bold">ATAT Terbaik</span>
          </div>
          <div>
            <h4 class="text-base font-extrabold text-white group-hover:text-emerald-400 transition-colors">${h}</h4>
            <p class="text-xs text-slate-400">Rata-rata Turnaround Time: <strong class="text-emerald-400 font-mono text-sm">${d}</strong> unit waktu</p>
          </div>
          <div class="text-[11px] text-slate-400 pt-1 border-t border-slate-800/80">
            Algoritma ini menyelesaikan seluruh siklus proses (dari tiba hingga selesai) paling cepat.
          </div>
        </div>

        <!-- Best Response Time Card -->
        <div class="dashboard-card p-5 space-y-2.5 border-t-2 border-t-blue-500 relative overflow-hidden group">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold uppercase tracking-wider text-blue-400 flex items-center space-x-1.5">
              <i data-lucide="activity" class="w-4 h-4"></i>
              <span>Paling Cepat Merespons</span>
            </span>
            <span class="text-[10px] bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded font-mono font-bold">ART Terbaik</span>
          </div>
          <div>
            <h4 class="text-base font-extrabold text-white group-hover:text-blue-400 transition-colors">${g}</h4>
            <p class="text-xs text-slate-400">Rata-rata Response Time: <strong class="text-blue-400 font-mono text-sm">${o}</strong> unit waktu</p>
          </div>
          <div class="text-[11px] text-slate-400 pt-1 border-t border-slate-800/80">
            Algoritma ini mengalokasikan CPU pertama kali kepada proses dengan penundaan paling minimal.
          </div>
        </div>
      </div>

      <!-- Tabel Perbandingan Komprehensif -->
      <div class="dashboard-card p-5 space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-slate-800">
          <h3 class="text-sm font-bold text-white flex items-center space-x-2">
            <i data-lucide="table" class="w-4 h-4 text-blue-400"></i>
            <span>Tabel Perbandingan ${u.length} Algoritma</span>
          </h3>
          <span class="text-[10px] text-slate-400 font-mono">Dataset Identik</span>
        </div>

        <div class="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/60">
          <table class="w-full text-left text-xs">
            <thead>
              <tr class="bg-slate-800/70 text-slate-400 font-semibold border-b border-slate-800 text-[11px]">
                <th class="py-3 px-4">Algoritma</th>
                <th class="py-3 px-3">Tipe Eksekusi</th>
                <th class="py-3 px-3">Prinsip Penjadwalan</th>
                <th class="py-3 px-3 text-amber-400 text-center">Avg WT</th>
                <th class="py-3 px-3 text-emerald-400 text-center">Avg TAT</th>
                <th class="py-3 px-3 text-blue-400 text-center">Avg RT</th>
                <th class="py-3 px-3 text-cyan-400 text-center">Context Switch</th>
                <th class="py-3 px-3 text-slate-300 text-center">Total Durasi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/60 text-slate-200 text-xs">
              ${u.map(c=>{var w;const $=c.result.averageWaitingTime===p,k=c.result.averageTurnaroundTime===d,x=c.result.averageResponseTime===o,T=((w=c.result.systemMetrics)==null?void 0:w.contextSwitches)??0;return`
                  <tr class="hover:bg-slate-800/40 transition-colors">
                    <td class="py-3 px-4 font-bold text-white flex items-center space-x-2">
                      <span>${c.name}</span>
                    </td>
                    <td class="py-3 px-3">
                      <span class="badge-pill ${c.type==="Preemptive"?"bg-blue-950 text-blue-400 border border-blue-800/40":"bg-slate-800 text-slate-400 border border-slate-700/60"} text-[10px]">
                        ${c.type}
                      </span>
                    </td>
                    <td class="py-3 px-3 text-slate-400 text-[11px]">${c.special}</td>
                    <td class="py-3 px-3 font-mono text-center ${$?"text-amber-400 font-bold bg-amber-500/10 rounded-lg":"text-slate-300"}">
                      <span>${c.result.averageWaitingTime}</span>
                      ${$?'<span class="text-[9px] ml-1 bg-amber-500/20 text-amber-300 px-1 py-0.5 rounded font-sans">Terbaik</span>':""}
                    </td>
                    <td class="py-3 px-3 font-mono text-center ${k?"text-emerald-400 font-bold bg-emerald-500/10 rounded-lg":"text-slate-300"}">
                      <span>${c.result.averageTurnaroundTime}</span>
                      ${k?'<span class="text-[9px] ml-1 bg-emerald-500/20 text-emerald-300 px-1 py-0.5 rounded font-sans">Terbaik</span>':""}
                    </td>
                    <td class="py-3 px-3 font-mono text-center ${x?"text-blue-400 font-bold bg-blue-500/10 rounded-lg":"text-slate-300"}">
                      <span>${c.result.averageResponseTime}</span>
                      ${x?'<span class="text-[9px] ml-1 bg-blue-500/20 text-blue-300 px-1 py-0.5 rounded font-sans">Terbaik</span>':""}
                    </td>
                    <td class="py-3 px-3 font-mono text-center text-cyan-300">${T}x</td>
                    <td class="py-3 px-3 font-mono text-center text-slate-400">${c.result.totalExecutionTime}u</td>
                  </tr>
                `}).join("")}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Perbandingan Visual Gantt Chart 7 Algoritma -->
      <div class="dashboard-card p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div>
            <h3 class="text-sm font-bold text-white flex items-center space-x-2">
              <i data-lucide="layers" class="w-4 h-4 text-emerald-400"></i>
              <span>Perbandingan Visual Gantt Chart (${u.length} Algoritma)</span>
            </h3>
            <p class="text-[11px] text-slate-400">Bandingkan pola eksekusi, preemption, dan celah IDLE antaralgoritma secara langsung</p>
          </div>
          <span class="text-[10px] text-slate-400 font-mono">Klik algoritma untuk membuka di Simulator</span>
        </div>

        <div class="space-y-4">
          ${u.map(c=>{var k;const $=((k=c.result.systemMetrics)==null?void 0:k.contextSwitches)??0;return`
              <div class="p-3.5 rounded-xl bg-slate-900/55 border border-slate-800 space-y-2">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="flex items-center space-x-2">
                    <button data-algo="${c.key}" class="text-xs font-bold text-white hover:text-blue-400 transition-colors flex items-center space-x-1.5">
                      <span>${c.name}</span>
                      <i data-lucide="arrow-up-right" class="w-3.5 h-3.5 text-slate-400"></i>
                    </button>
                    <span class="badge-pill ${c.type==="Preemptive"?"bg-blue-950 text-blue-400 border border-blue-800/40":"bg-slate-800 text-slate-400 border border-slate-700/60"} text-[10px]">
                      ${c.type}
                    </span>
                  </div>
                  <div class="flex flex-wrap items-center gap-2 text-[10px] font-mono tabular-nums">
                    <span class="px-2 py-0.5 rounded bg-amber-950/40 border border-amber-800/40 text-amber-300">AWT: ${c.result.averageWaitingTime}u</span>
                    <span class="px-2 py-0.5 rounded bg-emerald-950/40 border border-emerald-800/40 text-emerald-300">ATAT: ${c.result.averageTurnaroundTime}u</span>
                    <span class="px-2 py-0.5 rounded bg-cyan-950/40 border border-cyan-800/40 text-cyan-300">CS: ${$}x</span>
                  </div>
                </div>
                ${M.renderTimelineTrack(c.result.ganttChart,c.result.totalExecutionTime)}
              </div>
            `}).join("")}
        </div>
      </div>

      <!-- Section Visualisasi Grafik Perbandingan -->
      <div class="space-y-6">
        <!-- Grafik Multi-Metrik Konsolidasi (Chart.js) -->
        <div class="dashboard-card p-5 space-y-4">
          <div class="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <h3 class="text-sm font-bold text-white flex items-center space-x-2">
                <i data-lucide="bar-chart-3" class="w-4 h-4 text-indigo-400"></i>
                <span>Grafik Perbandingan Metrik (AWT, ATAT, ART)</span>
              </h3>
              <p class="text-[11px] text-slate-400">Visualisasi bar chart komparatif untuk setiap algoritma penjadwalan</p>
            </div>
            <div class="flex flex-wrap items-center gap-3 text-[11px] font-mono">
              <span class="flex items-center space-x-1 text-amber-400"><span class="w-2.5 h-2.5 rounded bg-amber-500 inline-block"></span><span>Avg WT</span></span>
              <span class="flex items-center space-x-1 text-emerald-400"><span class="w-2.5 h-2.5 rounded bg-emerald-500 inline-block"></span><span>Avg TAT</span></span>
              <span class="flex items-center space-x-1 text-blue-400"><span class="w-2.5 h-2.5 rounded bg-blue-500 inline-block"></span><span>Avg RT</span></span>
              <button id="btn-export-comparison-png" type="button" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-sans text-[10px] font-semibold inline-flex items-center space-x-1">
                <i data-lucide="download" class="w-3 h-3 text-emerald-400"></i>
                <span>Ekspor Grafik PNG</span>
              </button>
            </div>
          </div>
          
          <div class="relative h-72 w-full">
            <canvas id="consolidated-comparison-chart"></canvas>
          </div>
        </div>

        <!-- 3 Grafik Spesifik Per Metrik -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
          <!-- Grafik 1: Average Waiting Time -->
          <div class="dashboard-card p-4 space-y-3 border-t-2 border-t-amber-500">
            <div class="flex items-center justify-between">
              <h4 class="text-xs font-bold text-white uppercase tracking-wider text-amber-400">Grafik Avg Waiting Time</h4>
              <span class="text-[10px] text-slate-400 font-mono">Nilai lebih kecil = Lebih baik</span>
            </div>
            <div class="relative h-44 w-full">
              <canvas id="chart-awt"></canvas>
            </div>
          </div>

          <!-- Grafik 2: Average Turnaround Time -->
          <div class="dashboard-card p-4 space-y-3 border-t-2 border-t-emerald-500">
            <div class="flex items-center justify-between">
              <h4 class="text-xs font-bold text-white uppercase tracking-wider text-emerald-400">Grafik Avg Turnaround Time</h4>
              <span class="text-[10px] text-slate-400 font-mono">Nilai lebih kecil = Lebih baik</span>
            </div>
            <div class="relative h-44 w-full">
              <canvas id="chart-atat"></canvas>
            </div>
          </div>

          <!-- Grafik 3: Average Response Time -->
          <div class="dashboard-card p-4 space-y-3 border-t-2 border-t-blue-500">
            <div class="flex items-center justify-between">
              <h4 class="text-xs font-bold text-white uppercase tracking-wider text-blue-400">Grafik Avg Response Time</h4>
              <span class="text-[10px] text-slate-400 font-mono">Nilai lebih kecil = Lebih baik</span>
            </div>
            <div class="relative h-44 w-full">
              <canvas id="chart-art"></canvas>
            </div>
          </div>
        </div>

        <!-- Analisis Sensitivitas Time Quantum Round Robin -->
        <div class="dashboard-card p-5 space-y-4 border-t-2 border-t-cyan-500">
          <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
            <div>
              <h3 class="text-sm font-bold text-white flex items-center space-x-2">
                <i data-lucide="trending-up" class="w-4 h-4 text-cyan-400"></i>
                <span>Analisis Sensitivitas Time Quantum (Round Robin)</span>
              </h3>
              <p class="text-[11px] text-slate-400">
                Menunjukkan trade-off antara Avg WT, Avg RT, dan jumlah Context Switch untuk q = 1 s.d. ${v.length}
              </p>
            </div>
            <span class="text-[11px] font-mono bg-cyan-950/60 border border-cyan-800/50 text-cyan-300 px-2.5 py-1 rounded-lg">
              AWT Terendah pada q=${y.quantum} (${y.awt}u)
            </span>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div class="lg:col-span-7 relative h-60 w-full">
              <canvas id="chart-quantum-sensitivity"></canvas>
            </div>
            <div class="lg:col-span-5 overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/60">
              <table class="w-full text-left text-[11px] font-mono tabular-nums">
                <thead>
                  <tr class="bg-slate-800/70 text-slate-400 border-b border-slate-800">
                    <th class="py-2 px-2.5">q</th>
                    <th class="py-2 px-2.5 text-amber-400">AWT</th>
                    <th class="py-2 px-2.5 text-emerald-400">ATAT</th>
                    <th class="py-2 px-2.5 text-blue-400">ART</th>
                    <th class="py-2 px-2.5 text-cyan-400">CS</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-800/60 text-slate-200">
                  ${v.map(c=>`
                    <tr class="${c.quantum===l?"bg-blue-600/15 font-bold":"hover:bg-slate-800/40"}">
                      <td class="py-1.5 px-2.5 text-white">q=${c.quantum}${c.quantum===l?" ★":""}</td>
                      <td class="py-1.5 px-2.5 text-amber-300">${c.awt}</td>
                      <td class="py-1.5 px-2.5 text-emerald-300">${c.atat}</td>
                      <td class="py-1.5 px-2.5 text-blue-300">${c.art}</td>
                      <td class="py-1.5 px-2.5 text-cyan-300">${c.contextSwitches}x</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    `,this.attachEventListeners(r,t,a),this.renderCharts(u,v),B()},renderCharts(e,t=[]){if(typeof Chart>"u"){console.warn("Library Chart.js tidak ditemukan, grafik dilewati.");return}Object.values(this.chartInstances).forEach(o=>{o&&typeof o.destroy=="function"&&o.destroy()}),this.chartInstances={};const a=e.map(o=>o.name),r=e.map(o=>o.result.averageWaitingTime),i=e.map(o=>o.result.averageTurnaroundTime),n=e.map(o=>o.result.averageResponseTime),s={responsive:!0,maintainAspectRatio:!1,plugins:{legend:{labels:{color:"#94A3B8",font:{family:"Poppins",size:11}}},tooltip:{backgroundColor:"#1E293B",titleColor:"#F8FAFC",bodyColor:"#94A3B8",borderColor:"#334155",borderWidth:1,padding:10}},scales:{x:{grid:{color:"rgba(51, 65, 85, 0.4)"},ticks:{color:"#94A3B8",font:{family:"Poppins",size:10}}},y:{beginAtZero:!0,grid:{color:"rgba(51, 65, 85, 0.4)"},ticks:{color:"#94A3B8",font:{family:"Poppins",size:10}}}}},m=document.getElementById("consolidated-comparison-chart");m&&(this.chartInstances.consolidated=new Chart(m,{type:"bar",data:{labels:a,datasets:[{label:"Avg Waiting Time (AWT)",data:r,backgroundColor:"rgba(245, 158, 11, 0.75)",borderColor:"#F59E0B",borderWidth:1.5,borderRadius:6},{label:"Avg Turnaround Time (ATAT)",data:i,backgroundColor:"rgba(16, 185, 129, 0.75)",borderColor:"#10B981",borderWidth:1.5,borderRadius:6},{label:"Avg Response Time (ART)",data:n,backgroundColor:"rgba(59, 130, 246, 0.75)",borderColor:"#3B82F6",borderWidth:1.5,borderRadius:6}]},options:s}));const l=e.map(o=>o.shortName||o.name),f=document.getElementById("chart-awt");f&&(this.chartInstances.awt=new Chart(f,{type:"bar",data:{labels:l,datasets:[{label:"AWT",data:r,backgroundColor:"#F59E0BDD",borderRadius:6}]},options:{...s,plugins:{...s.plugins,legend:{display:!1}}}}));const u=document.getElementById("chart-atat");u&&(this.chartInstances.atat=new Chart(u,{type:"bar",data:{labels:l,datasets:[{label:"ATAT",data:i,backgroundColor:"#10B981DD",borderRadius:6}]},options:{...s,plugins:{...s.plugins,legend:{display:!1}}}}));const p=document.getElementById("chart-art");p&&(this.chartInstances.art=new Chart(p,{type:"bar",data:{labels:l,datasets:[{label:"ART",data:n,backgroundColor:"#3B82F6DD",borderRadius:6}]},options:{...s,plugins:{...s.plugins,legend:{display:!1}}}}));const d=document.getElementById("chart-quantum-sensitivity");d&&t.length>0&&(this.chartInstances.quantum=new Chart(d,{type:"line",data:{labels:t.map(o=>`q=${o.quantum}`),datasets:[{label:"Avg WT",data:t.map(o=>o.awt),borderColor:"#F59E0B",backgroundColor:"rgba(245, 158, 11, 0.2)",tension:.25},{label:"Avg RT",data:t.map(o=>o.art),borderColor:"#3B82F6",backgroundColor:"rgba(59, 130, 246, 0.2)",tension:.25},{label:"Context Switches",data:t.map(o=>o.contextSwitches),borderColor:"#06B6D4",backgroundColor:"rgba(6, 182, 212, 0.2)",borderDash:[4,4],tension:.25}]},options:s}))},attachEventListeners(e,t,a={}){const r=this,i=e.querySelector("#btn-compare-edit-data");i&&i.addEventListener("click",()=>{typeof a.onEditData=="function"&&a.onEditData()});const n=e.querySelector("#btn-compare-re-run");n&&n.addEventListener("click",()=>{r.render(e,t,a)});const s=e.querySelector("#btn-update-tq"),m=e.querySelector("#compare-input-tq");s&&m&&s.addEventListener("click",()=>{const u=parseInt(m.value,10);!isNaN(u)&&u>0&&(t.timeQuantum=u,r.render(e,t,a))});const l=e.querySelector("#compare-priority-order");l&&l.addEventListener("change",u=>{t.priorityOrder=u.target.value==="desc"?"desc":"asc",r.render(e,t,a)});const f=e.querySelector("#btn-export-comparison-png");f&&f.addEventListener("click",()=>{const u=e.querySelector("#consolidated-comparison-chart");Y.downloadCanvasPNG("comparison-chart.png",u)})}};function Q(e,t,a,r,i=2){const n=Z(e,t,i);return{description:a,processes:t,timeQuantum:i,steps:r,ganttChart:n.ganttChart.map(s=>({...s,color:M.getColor(s.pid)})),totalTime:n.totalExecutionTime,results:n.processResults.map(s=>({pid:s.pid,at:s.arrivalTime,bt:s.burstTime,priority:s.priority,firstStart:s.firstStartTime,ct:s.completionTime,tat:s.turnaroundTime,tatCalc:`${s.completionTime} − ${s.arrivalTime} = ${s.turnaroundTime}`,wt:s.waitingTime,wtCalc:`${s.turnaroundTime} − ${s.burstTime} = ${s.waitingTime}`,rt:s.responseTime,rtCalc:`${s.firstStartTime} − ${s.arrivalTime} = ${s.responseTime}`})),averages:{awt:n.averageWaitingTime,awtFormula:`(${n.processResults.map(s=>s.waitingTime).join(" + ")}) / ${n.processResults.length} = ${n.averageWaitingTime}`,atat:n.averageTurnaroundTime,atatFormula:`(${n.processResults.map(s=>s.turnaroundTime).join(" + ")}) / ${n.processResults.length} = ${n.averageTurnaroundTime}`,art:n.averageResponseTime,artFormula:`(${n.processResults.map(s=>s.responseTime).join(" + ")}) / ${n.processResults.length} = ${n.averageResponseTime}`}}}const re={modules:[{id:"basics",code:"A",title:"Dasar CPU Scheduling",subtitle:"Konsep fundamental penjadwalan prosesor",badge:"Konsep Dasar",accentColor:"blue",isImplemented:!0,phaseLabel:"Tersedia",algorithmKey:"fcfs",estimatedMinutes:8,topics:["Pengertian CPU Scheduling","Tujuan & Fungsi CPU Scheduling","Process, CPU Burst, dan I/O Burst","Ready Queue & Dispatcher","Perbedaan Preemptive & Non-Preemptive"],content:{definition:"CPU Scheduling adalah mekanisme sistem operasi untuk menentukan proses mana di dalam Ready Queue yang berhak menggunakan CPU saat CPU tersedia. Tujuannya memaksimalkan utilisasi prosesor, menjaga keadilan antarproses, dan meminimalkan waktu tunggu maupun waktu respons.",howItWorks:["Setiap proses yang siap dieksekusi namun belum memperoleh CPU berada di antrean Ready Queue.","Eksekusi program umumnya terdiri dari siklus bergantian antara CPU Burst (komputasi di CPU) dan I/O Burst (menunggu perangkat I/O).","Short-term Scheduler (CPU Scheduler) memilih satu proses dari Ready Queue berdasarkan kebijakan algoritma tertentu.","Dispatcher menyerahkan kendali CPU kepada proses terpilih dengan melakukan context switch, mengubah mode ke user mode, dan melompat ke instruksi program.","Pada penjadwalan Non-Preemptive, proses memegang CPU hingga selesai atau memblokir diri; pada Preemptive, proses dapat disela oleh scheduler di tengah eksekusi."],characteristics:[{label:"Tujuan Utama",value:"CPU Utilization tinggi, Throughput maksimal, WT/TAT/RT minimal"},{label:"Komponen Kunci",value:"Ready Queue, Scheduler, dan Dispatcher (Context Switch)"},{label:"Non-Preemptive",value:"Proses berjalan sampai tuntas/menunggu I/O tanpa interupsi paksa"},{label:"Preemptive",value:"CPU dapat diambil alih jika proses lebih penting/singkat tiba atau quantum habis"}],formulas:[{name:"CPU Utilization",formula:"CPU Util = (Total Busy Time / Total Execution Time) × 100%",note:"Mengukur persentase waktu CPU benar-benar bekerja dibanding waktu total (termasuk IDLE)."},{name:"Throughput",formula:"Throughput = Jumlah Proses Selesai / Total Execution Time",note:"Jumlah rata-rata proses yang berhasil diselesaikan per satuan waktu."}],exampleCase:null,pros:["Pemahaman konsep Preemptive vs Non-Preemptive mencegah kesalahan interpretasi di semua algoritma.","Menyadari biaya context switch membantu memilih Time Quantum yang seimbang pada sistem nyata."],cons:["Terlalu sering melakukan preemption meningkatkan overhead context switch sehingga waktu efektif CPU berkurang."],commonMistakes:["Mengira proses yang belum tiba (AT > currentTime) sudah boleh dimasukkan ke Ready Queue.","Melupakan kondisi CPU IDLE ketika seluruh proses sebelumnya sudah selesai tetapi proses berikutnya belum tiba."],simulatorPreset:{algorithm:"fcfs",timeQuantum:2,processes:[{pid:"P1",arrivalTime:0,burstTime:5,priority:2},{pid:"P2",arrivalTime:1,burstTime:3,priority:1},{pid:"P3",arrivalTime:2,burstTime:4,priority:3}]}}},{id:"metrics",code:"B",title:"Parameter dan Metrik",subtitle:"Variabel waktu dan rumus evaluasi performa",badge:"Rumus & Metrik",accentColor:"emerald",isImplemented:!0,phaseLabel:"Tersedia",algorithmKey:"round-robin",estimatedMinutes:8,topics:["Arrival Time (AT) & Burst Time (BT)","Completion Time (CT)","Turnaround Time (TAT = CT - AT)","Waiting Time (WT = TAT - BT)","Response Time (RT = First Start - AT)"],content:{definition:"Untuk mengevaluasi dan membandingkan kualitas algoritma CPU Scheduling secara objektif, sistem operasi menggunakan empat metrik waktu utama per proses (CT, TAT, WT, RT) beserta nilai rata-ratanya serta metrik sistem seperti CPU Utilization dan Context Switches.",howItWorks:["Arrival Time (AT) adalah waktu saat proses pertama kali masuk ke Ready Queue.","Burst Time (BT) adalah total durasi CPU yang dibutuhkan proses hingga tuntas.","Completion Time (CT) dibaca dari batas kanan blok terakhir proses tersebut pada Gantt Chart.","Turnaround Time (TAT = CT − AT) menghitung total waktu proses sejak datang hingga selesai (menunggu + eksekusi).","Waiting Time (WT = TAT − BT) adalah akumulasi waktu proses mengantre tanpa dieksekusi CPU.","Response Time (RT = First Start − AT) mengukur jeda dari kedatangan hingga pertama kali disentuh CPU — krusial pada algoritma preemptive seperti Round Robin dan SRTF."],characteristics:[{label:"Non-Preemptive",value:"Nilai RT selalu sama dengan WT karena proses tidak pernah dijeda"},{label:"Preemptive",value:"RT bisa jauh lebih kecil dari WT (contoh pada Round Robin & SRTF)"},{label:"Verifikasi Cepat",value:"Total Burst Time + Total IDLE selalu sama dengan Makespan (CT akhir)"},{label:"Standar Evaluasi",value:"Semakin kecil Avg WT, Avg TAT, dan Avg RT, semakin responsif/efisien"}],formulas:[{name:"Turnaround Time (TAT)",formula:"TAT = CT − AT",note:"Selisih waktu selesai terhadap waktu tiba."},{name:"Waiting Time (WT)",formula:"WT = TAT − BT",note:"Selalu bernilai >= 0."},{name:"Response Time (RT)",formula:"RT = First Start − AT",note:"Jangan gunakan (CT − BT) − AT pada algoritma preemptive!"},{name:"Rata-rata Metrik",formula:"Avg = (Σ Nilai Proses) / N",note:"Dibulatkan hingga 2 angka di belakang koma."}],exampleCase:Q("round-robin",[{pid:"P1",arrivalTime:0,burstTime:5,priority:2},{pid:"P2",arrivalTime:1,burstTime:3,priority:1},{pid:"P3",arrivalTime:2,burstTime:4,priority:3}],"Perhatikan pada contoh Round Robin (q=2) berikut bahwa nilai Waiting Time dan Response Time berbeda karena proses mengalami preemption:",[{time:0,title:"t = 0: P1 Mulai (First Start P1 = 0)",readyQueue:["P1"],detail:"P1 mendapat CPU pertama kali di t=0, sehingga RT(P1) = 0 − 0 = 0."},{time:2,title:"t = 2: P2 Mulai (First Start P2 = 2)",readyQueue:["P2","P3","P1"],detail:"P2 pertama kali berjalan di t=2 (RT=1), meski nanti sempat dijeda dan baru selesai di t=9 (WT=5)."},{time:4,title:"t = 4: P3 Mulai (First Start P3 = 4)",readyQueue:["P3","P1","P2"],detail:"P3 pertama kali berjalan di t=4 (RT=2) dan selesai tuntas di t=11 (WT=5)."}],2),pros:["Memahami perbedaan WT dan RT mencegah kekeliruan fatal saat menghitung soal Round Robin dan SRTF."],cons:["Mengoptimalkan satu metrik (misal Avg WT dengan SJF) bisa mengorbankan keadilan atau Response Time proses panjang."],commonMistakes:["Menghitung Response Time dengan rumus (CT − BT) − AT pada soal Preemptive — rumus itu hanya valid untuk Non-Preemptive.","Lupa mengurangi Arrival Time saat menghitung TAT."],simulatorPreset:{algorithm:"round-robin",timeQuantum:2,processes:[{pid:"P1",arrivalTime:0,burstTime:5,priority:2},{pid:"P2",arrivalTime:1,burstTime:3,priority:1},{pid:"P3",arrivalTime:2,burstTime:4,priority:3}]}}},{id:"fcfs",code:"C",title:"FCFS / FIFO Scheduling",subtitle:"First-Come, First-Served (First-In, First-Out)",badge:"Non-Preemptive",accentColor:"blue",isImplemented:!0,phaseLabel:"Tersedia",algorithmKey:"fcfs",estimatedMinutes:10,topics:["Pengertian & Prinsip Antrean FIFO","Aturan Tie-Breaker & Penanganan CPU IDLE","Rumus CT, TAT, WT, RT","Contoh Soal Lengkap & Gantt Chart","Convoy Effect, Kelebihan, Kekurangan & Kesalahan Umum"],content:{definition:"First-Come, First-Served (FCFS), atau First-In, First-Out (FIFO), mengalokasikan CPU berdasarkan urutan waktu kedatangan di Ready Queue. Proses yang tiba lebih awal dieksekusi lebih dahulu hingga selesai tanpa interupsi.",howItWorks:["Urutkan proses berdasarkan Arrival Time (AT) dari terkecil ke terbesar. Jika AT sama, gunakan urutan input awal sebagai tie-breaker.","Jika waktu saat ini lebih kecil dari AT proses berikutnya saat Ready Queue kosong, CPU masuk kondisi IDLE hingga proses tersebut tiba.","Proses terpilih dieksekusi secara Non-Preemptive selama penuh Burst Time-nya hingga tuntas."],characteristics:[{label:"Sifat Eksekusi",value:"Non-Preemptive (berjalan hingga selesai tanpa interupsi)"},{label:"Struktur Antrean",value:"FIFO Queue (First-In, First-Out)"},{label:"Kriteria Pemilihan",value:"Arrival Time (AT) terkecil"},{label:"Risiko Starvation",value:"Tidak ada (setiap proses pasti mendapat giliran)"}],formulas:[{name:"Completion Time (CT)",formula:"CT = Waktu Mulai + BT",note:"Titik selesai proses di Gantt Chart."},{name:"Turnaround Time (TAT)",formula:"TAT = CT − AT",note:"Total waktu di dalam sistem."},{name:"Waiting Time (WT)",formula:"WT = TAT − BT",note:"Pada FCFS sama dengan Waktu Mulai − AT."},{name:"Response Time (RT)",formula:"RT = First Start − AT",note:"Pada FCFS selalu identik dengan WT."}],exampleCase:Q("fcfs",[{pid:"P1",arrivalTime:0,burstTime:5,priority:2},{pid:"P2",arrivalTime:1,burstTime:3,priority:1},{pid:"P3",arrivalTime:2,burstTime:4,priority:3}],"Diketahui 3 proses berikut dengan penjadwalan FCFS (FIFO):",[{time:0,title:"t = 0: Memilih P1",readyQueue:["P1"],detail:"Hanya P1 yang sudah tiba pada t=0, berjalan penuh selama 5u hingga t=5."},{time:5,title:"t = 5: Memilih P2",readyQueue:["P2","P3"],detail:"P2 (AT=1) tiba lebih dulu dibanding P3 (AT=2), sehingga dieksekusi t=5..8."},{time:8,title:"t = 8: Memilih P3",readyQueue:["P3"],detail:"P3 dijalankan terakhir dari t=8 hingga selesai pada t=12."}]),pros:["Sangat mudah diimplementasikan menggunakan struktur antrean FIFO.","Overhead rendah karena tidak ada context switch di tengah eksekusi.","Bebas dari starvation."],cons:["Rentan Convoy Effect: proses pendek tertahan lama di belakang proses berdurasi besar.","Average Waiting Time sering tidak optimal."],commonMistakes:["Lupa mengurutkan proses berdasarkan AT terlebih dahulu saat AT tidak berurutan di tabel soal.","Memulai dari t=0 padahal proses pertama baru tiba pada AT > 0 (melewatkan blok IDLE)."],simulatorPreset:{algorithm:"fcfs",timeQuantum:2,processes:[{pid:"P1",arrivalTime:0,burstTime:5,priority:2},{pid:"P2",arrivalTime:1,burstTime:3,priority:1},{pid:"P3",arrivalTime:2,burstTime:4,priority:3}]}}},{id:"sjf",code:"D",title:"SJF & SRTF Scheduling",subtitle:"Shortest Job First (Non-Preemptive & Preemptive/SRTF)",badge:"NP & Preemptive",accentColor:"emerald",isImplemented:!0,phaseLabel:"Tersedia",algorithmKey:"srtf",estimatedMinutes:12,topics:["Prinsip Shortest Job First (Non-Preemptive)","Shortest Remaining Time First (SRTF / Preemptive)","Aturan Tie-Breaker Saat Burst Sama","Perbandingan Hasil SJF vs SRTF","Risiko Starvation pada Proses Panjang"],content:{definition:"Shortest Job First (SJF) memilih proses dengan kebutuhan CPU tersingkat di antara proses yang sudah tiba di Ready Queue. Varian Non-Preemptive menjalankan proses hingga tuntas, sedangkan varian Preemptive (SRTF) mengevaluasi ulang setiap ada kedatangan proses baru dan menyela jika sisa waktu pendatang lebih kecil.",howItWorks:["Kumpulkan seluruh proses yang sudah tiba (AT <= currentTime) ke Ready Queue.","SJF Non-Preemptive memilih proses dengan Burst Time (BT) terkecil saat CPU bebas dan mengeksekusinya sampai selesai.","SJF Preemptive (SRTF) membandingkan sisa waktu proses berjalan dengan BT proses yang baru tiba; preemption terjadi hanya jika sisa waktu pendatang STRICTLY lebih kecil.","Jika terjadi nilai BT/sisa sama, tie-breaker menggunakan Arrival Time terkecil lalu urutan input."],characteristics:[{label:"Optimasi",value:"Menghasilkan Average Waiting Time minimum secara teoritis"},{label:"SJF (NP)",value:"Tidak menyela proses yang sedang berjalan"},{label:"SRTF (P)",value:"Dapat mempreempt proses berjalan saat proses lebih pendek tiba"},{label:"Risiko",value:"Starvation pada proses ber-BT besar jika proses pendek terus datang"}],formulas:[{name:"Kriteria SJF (NP)",formula:"min(Burst Time) untuk AT <= t",note:"Dievaluasi setiap CPU selesai mengeksekusi proses."},{name:"Kriteria SRTF (P)",formula:"min(Remaining Time) pada setiap event",note:"Preempt jika Remaining(baru) < Remaining(aktif)."}],exampleCase:Q("srtf",[{pid:"P1",arrivalTime:0,burstTime:8,priority:3},{pid:"P2",arrivalTime:1,burstTime:4,priority:2},{pid:"P3",arrivalTime:2,burstTime:9,priority:4},{pid:"P4",arrivalTime:3,burstTime:5,priority:1}],"Contoh klasik SRTF (Preemptive) — perhatikan bagaimana P2 menyela P1 pada t=1:",[{time:0,title:"t = 0: P1 Mulai",readyQueue:["P1"],detail:"Hanya P1 tersedia (BT=8). P1 berjalan dari t=0 sampai t=1 saat P2 tiba."},{time:1,title:"t = 1: P2 Menyela P1",readyQueue:["P2(4)","P1(7)"],detail:"Sisa BT P1 = 7, sedangkan P2 baru tiba dengan BT = 4 (< 7). CPU beralih ke P2 hingga selesai di t=5."},{time:5,title:"t = 5: P4 Dipilih",readyQueue:["P4(5)","P1(7)","P3(9)"],detail:"P4 memiliki sisa terkecil (5), berjalan t=5..10. Lalu P1 (7) di t=10..17, dan P3 (9) di t=17..26."}]),pros:["Average Waiting Time dan Average Turnaround Time paling rendah dibanding FCFS maupun RR.","SRTF merespons proses pendek dengan sangat cepat."],cons:["Burst Time di sistem nyata sulit diketahui secara pasti sebelum proses selesai.","Proses berdurasi panjang berisiko mengalami starvation."],commonMistakes:["Memilih proses dengan BT terpendek padahal proses tersebut belum tiba pada waktu t saat keputusan diambil.","Melakukan preemption di SRTF padahal sisa BT pendatang sama besar (seharusnya hanya jika strictly lebih kecil)."],simulatorPreset:{algorithm:"srtf",timeQuantum:2,processes:[{pid:"P1",arrivalTime:0,burstTime:8,priority:3},{pid:"P2",arrivalTime:1,burstTime:4,priority:2},{pid:"P3",arrivalTime:2,burstTime:9,priority:4},{pid:"P4",arrivalTime:3,burstTime:5,priority:1}]}}},{id:"priority",code:"E",title:"Priority Scheduling",subtitle:"Penjadwalan Prioritas (Non-Preemptive & Preemptive)",badge:"NP & Preemptive",accentColor:"amber",isImplemented:!0,phaseLabel:"Tersedia",algorithmKey:"priority-preemptive",estimatedMinutes:10,topics:["Pengertian & Konvensi Nilai Priority","Non-Preemptive vs Preemptive Priority","Contoh Perhitungan Lengkap","Masalah Starvation & Solusi Aging","Kelebihan & Kekurangan"],content:{definition:"Priority Scheduling mengalokasikan CPU kepada proses yang memiliki tingkat kepentingan tertinggi. Dalam konvensi standar aplikasi ini (dan banyak buku teks OS), angka prioritas yang lebih kecil menunjukkan prioritas yang lebih tinggi (misalnya Priority 1 > Priority 3).",howItWorks:["Setiap proses diberi nilai bilangan bulat Priority (>= 1).","Pada Priority Non-Preemptive, proses berprioritas tertinggi di Ready Queue berjalan hingga tuntas.","Pada Priority Preemptive, setiap kedatangan proses baru berprioritas lebih tinggi langsung menyela proses berjalan.","Solusi klasik terhadap starvation pada prioritas rendah adalah Aging (menaikkan prioritas proses secara bertahap seiring waktu menunggu)."],characteristics:[{label:"Konvensi Skala",value:"Angka lebih kecil = Prioritas lebih tinggi (1 paling tinggi)"},{label:"Varian",value:"Non-Preemptive & Preemptive"},{label:"Tie-Breaker",value:"Arrival Time terkecil, lalu urutan input"},{label:"Risiko Utama",value:"Starvation pada prioritas rendah (diatasi dengan Aging)"}],formulas:[{name:"Kriteria Pemilihan",formula:"min(Priority) untuk AT <= t",note:"Berlaku untuk konvensi angka kecil = prioritas tinggi."}],exampleCase:Q("priority-preemptive",[{pid:"P1",arrivalTime:0,burstTime:6,priority:4},{pid:"P2",arrivalTime:2,burstTime:3,priority:1},{pid:"P3",arrivalTime:4,burstTime:4,priority:2},{pid:"P4",arrivalTime:5,burstTime:2,priority:3}],"Contoh Priority Scheduling Preemptive (angka lebih kecil = prioritas lebih tinggi):",[{time:0,title:"t = 0: P1 Mulai (Priority 4)",readyQueue:["P1"],detail:"Hanya P1 tersedia pada t=0, berjalan sampai t=2."},{time:2,title:"t = 2: P2 (Priority 1) Menyela P1",readyQueue:["P2(P1)","P1(P4, sisa 4)"],detail:"P2 tiba dengan Priority 1 yang lebih tinggi dari P1 (Priority 4). P2 berjalan t=2..5."},{time:5,title:"t = 5: P3 (Priority 2) Dipilih",readyQueue:["P3(P2)","P4(P3)","P1(P4)"],detail:"P3 menang melawan P4 dan P1, berjalan t=5..9, disusul P4 (t=9..11) dan sisa P1 (t=11..15)."}]),pros:["Tugas kritis/mendesak langsung mendapat CPU lebih dulu (terutama mode Preemptive)."],cons:["Proses berprioritas rendah bisa mengalami starvation bila tugas berprioritas tinggi terus berdatangan."],commonMistakes:["Tertukar konvensi prioritas (menganggap angka besar = prioritas tinggi padahal soal memakai angka kecil = tinggi)."],simulatorPreset:{algorithm:"priority-preemptive",timeQuantum:2,processes:[{pid:"P1",arrivalTime:0,burstTime:6,priority:4},{pid:"P2",arrivalTime:2,burstTime:3,priority:1},{pid:"P3",arrivalTime:4,burstTime:4,priority:2},{pid:"P4",arrivalTime:5,burstTime:2,priority:3}]}}},{id:"round-robin",code:"F",title:"Round Robin Scheduling",subtitle:"Time-Sharing Preemptive dengan Time Quantum",badge:"Preemptive",accentColor:"blue",isImplemented:!0,phaseLabel:"Tersedia",algorithmKey:"round-robin",estimatedMinutes:12,topics:["Konsep Preemptive & Time Quantum","Mekanisme Ready Queue Sirkular","Pelacakan Remaining Burst Time","Aturan Kedatangan Proses Baru vs Preemption","Contoh Perhitungan & Perbedaan WT dengan RT"],content:{definition:"Round Robin (RR) adalah algoritma penjadwalan preemptive yang dirancang khusus untuk sistem time-sharing. Setiap proses di Ready Queue FIFO diberi jatah waktu maksimal sebesar Time Quantum (q); jika belum selesai, proses dikembalikan ke ekor antrean.",howItWorks:["Ambil proses terdepan dari Ready Queue FIFO dan eksekusi selama min(q, remainingTime).","Proses baru yang tiba selama rentang time slice (termasuk tepat saat slice berakhir) dimasukkan ke ekor Ready Queue TERLEBIH DAHULU.","Jika proses yang baru saja berjalan masih memiliki sisa Burst Time > 0, baru kemudian proses tersebut dikembalikan ke ekor Ready Queue.","Ulangi hingga seluruh proses memiliki sisa Burst Time = 0."],characteristics:[{label:"Sifat Eksekusi",value:"Preemptive berbasis Time Quantum (q)"},{label:"Struktur Antrean",value:"FIFO Queue Sirkular"},{label:"Kelebihan Utama",value:"Adil, bebas starvation, Response Time sangat baik"},{label:"Trade-off Quantum",value:"q terlalu kecil → banyak context switch; q sangat besar → seperti FCFS"}],formulas:[{name:"Durasi Slice",formula:"Slice = min(Time Quantum, Remaining BT)",note:"Bila sisa BT < q, CPU langsung lanjut tanpa menunggu sisa q."},{name:"Response Time",formula:"RT = First Start − AT",note:"Umumnya sangat rendah pada Round Robin."}],exampleCase:Q("round-robin",[{pid:"P1",arrivalTime:0,burstTime:5,priority:2},{pid:"P2",arrivalTime:1,burstTime:3,priority:1},{pid:"P3",arrivalTime:2,burstTime:4,priority:3}],"Simulasi Round Robin dengan Time Quantum q = 2:",[{time:0,title:"t = 0–2: Slice P1 (q=2)",readyQueue:["P2","P1(sisa 3)"],detail:"P1 jalan 2u (sisa 3). P2 tiba di t=1 dan P3 tiba di t=2 sebelum P1 dikembalikan ke ekor antrean."},{time:2,title:"t = 2–4: Slice P2 (q=2)",readyQueue:["P3","P1(sisa 3)","P2(sisa 1)"],detail:"P2 jalan 2u (sisa 1), kembali ke ekor antrean di belakang P1."},{time:4,title:"t = 4–12: Giliran Berlanjut Hingga Tuntas",readyQueue:["P1","P2","P3"],detail:"P3 (4–6), P1 (6–8), P2 selesai (8–9), P3 selesai (9–11), dan P1 selesai (11–12)."}],2),pros:["Setiap proses mendapat porsi CPU yang adil tanpa ada yang mengalami starvation.","Response Time rendah sehingga ideal untuk sistem interaktif."],cons:["Average Waiting Time umumnya lebih tinggi daripada SJF/SRTF.","Pemilihan Time Quantum terlalu kecil menghasilkan terlalu banyak context switch."],commonMistakes:["Mengembalikan proses ter-preempt ke antrean SEBELUM proses baru yang tiba pada detik sliceEnd.","Tetap membiarkan CPU menganggur sepanjang sisa quantum padahal proses sudah selesai lebih cepat (Remaining BT < q)."],simulatorPreset:{algorithm:"round-robin",timeQuantum:2,processes:[{pid:"P1",arrivalTime:0,burstTime:5,priority:2},{pid:"P2",arrivalTime:1,burstTime:3,priority:1},{pid:"P3",arrivalTime:2,burstTime:4,priority:3}]}}},{id:"hrn",code:"G",title:"HRN Scheduling",subtitle:"Highest Response Ratio Next",badge:"Non-Preemptive",accentColor:"indigo",isImplemented:!0,phaseLabel:"Tersedia",algorithmKey:"hrn",estimatedMinutes:10,topics:["Pengertian & Motivasi HRN (Dynamic Aging)","Rumus Response Ratio RR = (WT + BT) / BT","Perhitungan Ulang RR Setiap Keputusan CPU","Contoh Soal Lengkap & Gantt Chart","Kelebihan, Kekurangan & Pencegahan Starvation"],content:{definition:"Highest Response Ratio Next (HRN) adalah algoritma Non-Preemptive yang menggabungkan keunggulan FCFS dan SJF. Setiap kali CPU bebas, HRN menghitung nilai Response Ratio untuk seluruh proses di Ready Queue dan memilih nilai tertinggi, sehingga proses pendek tetap diprioritaskan namun proses panjang yang menunggu lama otomatis naik prioritasnya (dynamic aging).",howItWorks:["Saat CPU bebas pada waktu currentTime, ambil semua proses yang sudah tiba (AT <= currentTime).","Hitung Waiting Time sementara: WT = currentTime − Arrival Time.","Hitung Response Ratio: RR = (WT + BT) / BT = 1 + (WT / BT).","Pilih proses dengan RR tertinggi dan jalankan sampai tuntas (Non-Preemptive)."],characteristics:[{label:"Sifat Eksekusi",value:"Non-Preemptive dengan prioritas dinamis"},{label:"Mekanisme Anti-Starvation",value:"Dynamic Aging otomatis lewat kenaikan WT"},{label:"Kriteria Pemilihan",value:"Response Ratio (RR) tertinggi"},{label:"Keseimbangan",value:"Kompromi antara keadilan FCFS dan efisiensi SJF"}],formulas:[{name:"Response Ratio (RR)",formula:"RR = (WT + BT) / BT = 1 + (WT / BT)",note:"WT dihitung dari currentTime − AT pada saat keputusan CPU."}],exampleCase:Q("hrn",[{pid:"P1",arrivalTime:0,burstTime:8,priority:1},{pid:"P2",arrivalTime:1,burstTime:4,priority:2},{pid:"P3",arrivalTime:2,burstTime:2,priority:3},{pid:"P4",arrivalTime:3,burstTime:1,priority:4}],"Contoh perhitungan dinamis Response Ratio pada HRN:",[{time:0,title:"t = 0: P1 Mulai (BT=8)",readyQueue:["P1"],detail:"Hanya P1 tiba di t=0, dieksekusi non-preemptive hingga t=8."},{time:8,title:"t = 8: Hitung RR P2, P3, P4",readyQueue:["P4 (RR=6.00)","P3 (RR=4.00)","P2 (RR=2.75)"],detail:"Pada t=8: P2 RR=(7+4)/4=2.75; P3 RR=(6+2)/2=4.00; P4 RR=(5+1)/1=6.00. P4 dipilih (t=8..9)."},{time:9,title:"t = 9: Hitung Ulang RR P2 & P3",readyQueue:["P3 (RR=4.50)","P2 (RR=3.00)"],detail:"Pada t=9: P3 RR=(7+2)/2=4.50, P2 RR=(8+4)/4=3.00. P3 dijalankan (t=9..11), lalu P2 (t=11..15)."}]),pros:["Mencegah starvation secara alami melalui dynamic aging.","Tetap memberi keuntungan bagi proses singkat seperti SJF."],cons:["Membutuhkan perhitungan rasio berulang pada setiap keputusan dispatch.","Tetap memerlukan informasi/estimasi Burst Time di awal."],commonMistakes:["Menghitung Response Ratio hanya sekali di t=0 dan lupa menghitung ulang saat currentTime berpindah.","Memilih RR terkecil padahal seharusnya RR TERBESAR (Highest Response Ratio)."],simulatorPreset:{algorithm:"hrn",timeQuantum:2,processes:[{pid:"P1",arrivalTime:0,burstTime:8,priority:1},{pid:"P2",arrivalTime:1,burstTime:4,priority:2},{pid:"P3",arrivalTime:2,burstTime:2,priority:3},{pid:"P4",arrivalTime:3,burstTime:1,priority:4}]}}}],getAllModules(){return this.modules},getModuleById(e){return this.modules.find(t=>t.id===e)||null}},W=[{id:"q1-concept",category:"Konsep Dasar",difficulty:"Dasar",question:"Manakah pernyataan yang TEPAT mengenai perbedaan penjadwalan Preemptive dan Non-Preemptive?",options:["Non-Preemptive selalu memiliki Response Time lebih kecil dibanding Preemptive.","Preemptive dapat menghentikan sementara proses yang sedang berjalan ketika ada kondisi interupsi (seperti quantum habis atau proses lebih prioritas tiba).","Non-Preemptive mengizinkan proses disela kapan saja oleh proses baru di Ready Queue.","Preemptive tidak pernah membutuhkan context switch."],correctIndex:1,explanation:"Pada penjadwalan Preemptive (seperti Round Robin, SRTF, dan Priority Preemptive), scheduler dapat mengambil alih CPU dari proses yang sedang berjalan. Sebaliknya, Non-Preemptive membiarkan proses berjalan hingga tuntas."},{id:"q2-metrics-rt",category:"Metrik",difficulty:"Dasar",question:"Sebuah proses tiba pada AT = 2, mulai mendapat CPU pertama kali pada t = 5, sempat dijeda, dan baru selesai total pada CT = 14 (BT = 6). Berapakah Response Time (RT) proses tersebut?",options:["3","6","9","12"],correctIndex:0,explanation:"Response Time selalu dihitung dengan rumus RT = First Start − AT = 5 − 2 = 3. Jangan keliru memakai (CT − BT) − AT = 6 karena proses mengalami preemption (RT ≠ WT)."},{id:"q3-fcfs-idle",category:"FCFS",difficulty:"Dasar",question:"Dengan algoritma FCFS (FIFO): P1 (AT=2, BT=3) dan P2 (AT=4, BT=2). Berapakah Average Waiting Time kedua proses?",options:["0.5","1.0","1.5","2.5"],correctIndex:0,verifyPreset:{algorithm:"fcfs",processes:[{pid:"P1",arrivalTime:2,burstTime:3},{pid:"P2",arrivalTime:4,burstTime:2}],expectedField:"averageWaitingTime",expectedValue:.5},explanation:"CPU IDLE pada t=0..2. P1 berjalan t=2..5 (WT=0). P2 tiba pada t=4 dan menunggu sampai t=5, berjalan t=5..7 (WT=5−4=1). Average WT = (0 + 1) / 2 = 0.5."},{id:"q4-sjf-np",category:"SJF",difficulty:"Menengah",question:"Pada SJF Non-Preemptive: P1(AT=0, BT=7), P2(AT=2, BT=4), P3(AT=4, BT=1), P4(AT=5, BT=4). Urutan eksekusi yang benar pada Gantt Chart adalah...",options:["P1 → P2 → P3 → P4","P1 → P3 → P2 → P4","P3 → P2 → P4 → P1","P1 → P3 → P4 → P2"],correctIndex:1,verifyPreset:{algorithm:"sjf",processes:[{pid:"P1",arrivalTime:0,burstTime:7},{pid:"P2",arrivalTime:2,burstTime:4},{pid:"P3",arrivalTime:4,burstTime:1},{pid:"P4",arrivalTime:5,burstTime:4}],expectedOrder:["P1","P3","P2","P4"]},explanation:"Pada t=0 hanya P1 yang tiba, jadi P1 berjalan tuntas (0..7). Pada t=7, P2, P3, P4 sudah tiba; BT terkecil adalah P3 (1), diikuti tie-breaker P2 (AT=2) lalu P4 (AT=5)."},{id:"q5-srtf",category:"SRTF",difficulty:"Lanjutan",question:"Menggunakan SJF Preemptive (SRTF) pada P1(AT=0, BT=8), P2(AT=1, BT=4), P3(AT=2, BT=9), P4(AT=3, BT=5). Berapakah Waiting Time proses P1?",options:["0","5","9","17"],correctIndex:2,verifyPreset:{algorithm:"srtf",processes:[{pid:"P1",arrivalTime:0,burstTime:8},{pid:"P2",arrivalTime:1,burstTime:4},{pid:"P3",arrivalTime:2,burstTime:9},{pid:"P4",arrivalTime:3,burstTime:5}],expectedProcessPid:"P1",expectedProcessField:"waitingTime",expectedValue:9},explanation:"P1 jalan t=0..1 (sisa 7), disela P2(1..5), lalu P4(5..10), lalu P1 lanjut t=10..17 (CT=17). Maka TAT(P1)=17−0=17 dan WT(P1)=17−8=9."},{id:"q6-priority-np",category:"Priority",difficulty:"Menengah",question:"Priority Non-Preemptive (angka kecil = prioritas tinggi): P1(AT=0, BT=5, Prio=3), P2(AT=1, BT=3, Prio=1), P3(AT=2, BT=4, Prio=2). Berapakah Waiting Time P3?",options:["0","4","6","10"],correctIndex:2,verifyPreset:{algorithm:"priority",processes:[{pid:"P1",arrivalTime:0,burstTime:5,priority:3},{pid:"P2",arrivalTime:1,burstTime:3,priority:1},{pid:"P3",arrivalTime:2,burstTime:4,priority:2}],expectedProcessPid:"P3",expectedProcessField:"waitingTime",expectedValue:6},explanation:"P1 berjalan penuh t=0..5 karena sudah mulai sebelum P2/P3 tiba. Di t=5, P2 (Prio=1) dipilih (5..8), lalu P3 (Prio=2) berjalan t=8..12. WT(P3) = 8 − 2 = 6."},{id:"q7-priority-p",category:"Priority",difficulty:"Lanjutan",question:"Priority Preemptive (angka kecil = prioritas tinggi): P1(AT=0, BT=6, Prio=3) dan P2(AT=2, BT=3, Prio=1). Kapan P1 selesai dieksekusi (CT)?",options:["6","8","9","11"],correctIndex:2,verifyPreset:{algorithm:"priority-preemptive",processes:[{pid:"P1",arrivalTime:0,burstTime:6,priority:3},{pid:"P2",arrivalTime:2,burstTime:3,priority:1}],expectedProcessPid:"P1",expectedProcessField:"completionTime",expectedValue:9},explanation:"P1 berjalan t=0..2 (sisa 4), disela oleh P2 (Prio 1 < Prio 3) selama t=2..5, kemudian P1 melanjutkan sisa 4 unit pada t=5..9. Jadi CT(P1) = 9."},{id:"q8-rr-rt",category:"Round Robin",difficulty:"Menengah",question:"Round Robin (q=2) pada P1(AT=0, BT=5), P2(AT=1, BT=3), P3(AT=2, BT=4). Berapakah Average Response Time (ART)?",options:["1","2.5","5.67","9.67"],correctIndex:0,verifyPreset:{algorithm:"round-robin",timeQuantum:2,processes:[{pid:"P1",arrivalTime:0,burstTime:5},{pid:"P2",arrivalTime:1,burstTime:3},{pid:"P3",arrivalTime:2,burstTime:4}],expectedField:"averageResponseTime",expectedValue:1},explanation:"Gantt dimulai P1(0..2), P2(2..4), P3(4..6). Maka First Start: P1=0 (RT=0), P2=2 (RT=2−1=1), P3=4 (RT=4−2=2). Average RT = (0 + 1 + 2) / 3 = 1."},{id:"q9-hrn",category:"HRN",difficulty:"Menengah",question:"Pada algoritma HRN: P1(AT=0, BT=8), P2(AT=1, BT=4), P3(AT=2, BT=2), P4(AT=3, BT=1). Setelah P1 selesai di t=8, proses manakah yang dipilih berikutnya?",options:["P2","P3","P4","Semua memiliki RR sama"],correctIndex:2,verifyPreset:{algorithm:"hrn",processes:[{pid:"P1",arrivalTime:0,burstTime:8},{pid:"P2",arrivalTime:1,burstTime:4},{pid:"P3",arrivalTime:2,burstTime:2},{pid:"P4",arrivalTime:3,burstTime:1}],expectedOrder:["P1","P4","P3","P2"]},explanation:"Pada t=8: RR(P2)=(7+4)/4=2.75, RR(P3)=(6+2)/2=4.00, RR(P4)=(5+1)/1=6.00. Karena P4 memiliki Response Ratio tertinggi (6.00), P4 dipilih terlebih dahulu."},{id:"q10-phenomena",category:"Konsep Dasar",difficulty:"Dasar",question:"Fenomena di mana banyak proses pendek tertahan lama di belakang satu proses berdurasi Burst Time sangat panjang pada FCFS disebut...",options:["Starvation","Priority Inversion","Convoy Effect","Thrashing"],correctIndex:2,explanation:"Convoy Effect adalah kelemahan klasik FCFS ketika proses ber-BT besar menguasai CPU lebih awal sehingga proses-proses kecil di belakangnya harus menunggu sangat lama."}],se=[{id:"tip-ready-queue",badge:"Langkah #1",color:"blue",title:"Cek Arrival Time Sebelum Memilih Proses",summary:"Kesalahan paling sering saat ujian adalah langsung memilih BT terkecil atau Priority tertinggi dari seluruh tabel tanpa mengecek apakah proses tersebut sudah tiba.",points:["Selalu bandingkan Arrival Time (AT) dengan waktu CPU saat ini (currentTime).","Hanya proses dengan AT ≤ currentTime yang boleh masuk Ready Queue.","Jika belum ada yang tiba saat CPU bebas, wajib gambar blok CPU IDLE hingga AT terdekat berikutnya."]},{id:"tip-gantt-check",badge:"Verifikasi Cepat",color:"emerald",title:"Rumus Cek Cepat Integritas Gantt Chart",summary:"Setelah selesai menggambar Gantt Chart di kertas ujian, lakukan pengecekan 5 detik berikut:",points:["Jumlah seluruh durasi blok proses (tanpa IDLE) HARUS sama dengan Σ Burst Time pada tabel soal.","Titik akhir Gantt Chart (Makespan) HARUS sama dengan Σ Burst Time + Σ Durasi IDLE.","Completion Time (CT) proses adalah batas kanan blok TERAKHIR dari proses tersebut."]},{id:"tip-rr-order",badge:"Jebakan Round Robin",color:"amber",title:"Urutan Antrean Saat Quantum Habis vs Proses Baru Tiba",summary:"Pada Round Robin, penentuan siapa yang masuk ekor Ready Queue lebih dulu sangat menentukan urutan slice berikutnya.",points:["Jika proses baru tiba selama interval [sliceStart, sliceEnd] (termasuk tepat di t = sliceEnd), masukkan proses baru tersebut ke Ready Queue TERLEBIH DAHULU.","Baru setelah itu, jika proses yang baru selesai slice masih memiliki sisa BT > 0, masukkan ke ekor Ready Queue.","Catat sisa BT di sebelah PID pada antrean (misal P1(3)) agar tidak lupa mengurangi."]},{id:"tip-preemptive-tie",badge:"Preemptive (SRTF & Priority-P)",color:"purple",title:"Kapan Preemption Terjadi dan Kapan Tidak?",summary:"Pada SRTF dan Priority Preemptive, jangan melakukan context switch yang tidak perlu jika nilainya sama.",points:["Preemption HANYA terjadi bila pendatang baru memiliki sisa BT (atau Priority) STRICTLY lebih baik daripada proses yang sedang berjalan.","Jika nilainya sama (seri), proses yang sedang memegang CPU tetap lanjut sampai selesai atau tersela oleh kandidat lain yang lebih unggul.","Ingat: pada algoritma Preemptive, RT = First Start − AT tidak selalu sama dengan WT = TAT − BT."]},{id:"tip-hrn-recalc",badge:"Strategi HRN",color:"indigo",title:"Hitung Ulang Response Ratio Setiap Dispatch",summary:"Nilai Response Ratio pada HRN berubah seiring bertambahnya waktu tunggu (currentTime − AT).",points:["Gunakan bentuk cepat RR = 1 + (WT / BT) di mana WT = currentTime − AT saat itu.","Jangan memakai hasil RR dari langkah sebelumnya; hitung ulang setiap kali CPU selesai mengeksekusi satu proses.","Proses dengan BT kecil memiliki penyebut kecil sehingga naik cepat, namun proses lama juga terus naik agar terhindar dari starvation."]},{id:"tip-wt-sanity",badge:"Sanity Check",color:"rose",title:"Cek Logika Angka CT, TAT, WT, RT",summary:"Gunakan batasan matematis berikut untuk mendeteksi salah hitung di tabel akhir:",points:["CT harus selalu ≥ AT + BT (tidak mungkin selesai sebelum tiba + durasi kerjanya).","TAT harus selalu ≥ BT, dan WT harus selalu ≥ 0 (tidak ada waktu tunggu negatif).","Pada semua algoritma Non-Preemptive, nilai RT selalu persis sama dengan WT untuk setiap baris."]}],D={STORAGE_KEY:"cpu_scheduling_learning_progress_v1",getDefaultState(){return{completedModules:[],quizStats:{},lastVisitedModule:null,updatedAt:null}},getProgress(){try{const e=typeof globalThis<"u"?globalThis.localStorage:null;if(!e)return this.getDefaultState();const t=e.getItem(this.STORAGE_KEY);if(!t)return this.getDefaultState();const a=JSON.parse(t);return{completedModules:Array.isArray(a.completedModules)?a.completedModules:[],quizStats:a.quizStats&&typeof a.quizStats=="object"?a.quizStats:{},lastVisitedModule:a.lastVisitedModule||null,updatedAt:a.updatedAt||null}}catch(e){return console.warn("Gagal membaca progress belajar dari LocalStorage:",e),this.getDefaultState()}},saveProgress(e){try{const t=typeof globalThis<"u"?globalThis.localStorage:null;if(!t)return!1;const a={...e,updatedAt:new Date().toISOString()};return t.setItem(this.STORAGE_KEY,JSON.stringify(a)),!0}catch(t){return console.warn("Gagal menyimpan progress belajar ke LocalStorage:",t),!1}},isModuleCompleted(e){return this.getProgress().completedModules.includes(e)},markModuleCompleted(e){if(!e)return this.getProgress();const t=this.getProgress();return t.completedModules.includes(e)||t.completedModules.push(e),t.lastVisitedModule=e,this.saveProgress(t),t},toggleModuleCompleted(e){if(!e)return this.getProgress();const t=this.getProgress(),a=t.completedModules.indexOf(e);return a===-1?t.completedModules.push(e):t.completedModules.splice(a,1),t.lastVisitedModule=e,this.saveProgress(t),t},setLastVisitedModule(e){const t=this.getProgress();return t.lastVisitedModule=e,this.saveProgress(t),t},saveQuizScore(e,t,a,r){if(!e)return this.getProgress();const i=this.getProgress(),n=i.quizStats[e]||{bestScore:0,attempts:0},s=Math.max(0,Math.min(100,Math.round(t)));return i.quizStats[e]={lastScore:s,bestScore:Math.max(n.bestScore||0,s),correctCount:a,totalQuestions:r,attempts:(n.attempts||0)+1,lastAttemptAt:new Date().toISOString()},this.saveProgress(i),i},getOverallStats(e=7){const t=this.getProgress(),a=t.completedModules.length,r=e>0?Math.round(a/e*100):0,i=Object.values(t.quizStats||{}),n=i.length,s=i.length>0?Math.max(...i.map(l=>l.bestScore||0)):0,m=i.length>0?i[i.length-1].lastScore:null;return{completedCount:a,totalModules:e,percentage:r,quizzesCompleted:n,bestQuizScore:s,lastQuizScore:m,lastVisitedModule:t.lastVisitedModule}},resetProgress(){const e=this.getDefaultState();return this.saveProgress(e),e}},Pe={internalState:{subView:"dashboard",activeModuleId:"fcfs",quizAnswers:{},quizSubmitted:!1,quizFilter:"Semua",stepAlgoKey:"round-robin",stepUseAppData:!1,stepQuantum:2},render(e,t,a={}){const r=typeof e=="string"?document.getElementById(e):e;if(!r)return;const i=re.getAllModules(),n=D.getProgress(),s=D.getOverallStats(i.length);r.innerHTML=`
      ${this.renderSubNavBar()}
      <div id="learning-subview-content" class="space-y-6 fade-in">
        ${this.renderSubViewContent(i,n,s,t)}
      </div>
    `,this.attachEventListeners(r,t,a),this.internalState.subView==="step-learning"&&this.mountStepPlayer(r,t),B()},renderSubNavBar(){const e=this.internalState.subView;return`
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div class="flex items-center space-x-2.5">
          <div class="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
            <i data-lucide="graduation-cap" class="w-4 h-4"></i>
          </div>
          <div>
            <h2 class="text-base md:text-lg font-bold text-white leading-tight">Media Pembelajaran</h2>
            <p class="text-[11px] text-slate-400">Pusat Edukasi CPU Scheduling • Sistem Operasi</p>
          </div>
        </div>

        <div class="flex flex-wrap items-center bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs gap-1">
          ${[{id:"dashboard",label:"Beranda Belajar",icon:"compass"},{id:"materials",label:"Materi Dasar",icon:"book-open"},{id:"tips",label:"Tips & Trik",icon:"lightbulb"},{id:"quiz",label:"Latihan Soal",icon:"clipboard-check"},{id:"step-learning",label:"Step-by-Step",icon:"footprints"}].map(a=>{const r=e===a.id;return`
              <button 
                data-learning-subview="${a.id}" 
                class="px-3 py-1.5 rounded-lg font-medium flex items-center space-x-1.5 transition-all ${r?"bg-blue-600 text-white shadow-sm":"text-slate-400 hover:text-white hover:bg-slate-800/70"}"
              >
                <i data-lucide="${a.icon}" class="w-3.5 h-3.5"></i>
                <span>${a.label}</span>
              </button>
            `}).join("")}
        </div>
      </div>
    `},renderSubViewContent(e,t,a,r){switch(this.internalState.subView){case"materials":return this.renderMaterialsView(e,t);case"tips":return this.renderTipsView();case"quiz":return this.renderQuizView(t);case"step-learning":return this.renderStepLearningView(r);case"dashboard":default:return this.renderDashboardView(e,t,a)}},renderDashboardView(e,t,a){return`
      <!-- Hero Section -->
      <section class="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-blue-950 border border-slate-700/60 p-6 md:p-8 shadow-xl">
        <div class="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div class="max-w-2xl space-y-3">
            <div class="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-[11px] font-semibold uppercase tracking-wider">
              <i data-lucide="book-open-check" class="w-3.5 h-3.5"></i>
              <span>Kurikulum Sistem Operasi</span>
            </div>
            <h1 class="text-2xl md:text-3xl font-extrabold text-white tracking-tight leading-tight">
              Belajar <span class="gradient-text">CPU Scheduling</span> Secara Terstruktur
            </h1>
            <p class="text-xs md:text-sm text-slate-300 leading-relaxed">
              Kuasai teori dasar, rumus metrik waktu, teknik penyusunan Gantt Chart, hingga latihan soal ujian Sistem Operasi. Setiap modul terhubung langsung ke Simulator untuk eksperimen mandiri.
            </p>
            <div class="pt-2 flex flex-wrap items-center gap-3">
              <button data-open-module="fcfs" class="px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs flex items-center space-x-2 shadow-lg shadow-blue-600/25 transition-all">
                <i data-lucide="play-circle" class="w-4 h-4"></i>
                <span>${t.completedModules.includes("fcfs")?"Ulangi Modul FCFS (FIFO)":"Mulai Belajar: Modul FCFS (FIFO)"}</span>
              </button>
              <button data-learning-subview="materials" class="px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 font-medium text-xs flex items-center space-x-2 transition-all">
                <i data-lucide="layers" class="w-4 h-4"></i>
                <span>Lihat Silabus Materi (7 Modul)</span>
              </button>
            </div>
          </div>

          <!-- Kartu Progress Belajar (LocalStorage) -->
          <div class="lg:w-80 shrink-0 p-5 rounded-xl bg-slate-900/80 border border-slate-700/70 space-y-3.5">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-white flex items-center space-x-1.5">
                <i data-lucide="trending-up" class="w-4 h-4 text-emerald-400"></i>
                <span>Progress Belajar Anda</span>
              </span>
              <span class="text-xs font-mono font-bold text-blue-400">${a.percentage}%</span>
            </div>

            <!-- Progress Bar -->
            <div class="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700/60">
              <div 
                class="h-full bg-gradient-to-r from-blue-600 to-emerald-500 rounded-full transition-all duration-500"
                style="width: ${a.percentage}%"
              ></div>
            </div>

            <div class="grid grid-cols-2 gap-2.5 text-[11px]">
              <div class="p-2.5 rounded-lg bg-slate-800/70 border border-slate-700/40">
                <span class="text-slate-400 block">Materi Selesai</span>
                <span class="text-sm font-bold font-mono text-white">${a.completedCount} / ${a.totalModules}</span>
              </div>
              <div class="p-2.5 rounded-lg bg-slate-800/70 border border-slate-700/40">
                <span class="text-slate-400 block">Skor Terbaik Kuis</span>
                <span class="text-sm font-bold font-mono text-emerald-400">${a.bestQuizScore>0?a.bestQuizScore+"%":"Belum Ada"}</span>
              </div>
            </div>

            <div class="flex items-center justify-between pt-1 text-[10px] text-slate-400 border-t border-slate-800">
              <span>Tersimpan otomatis di browser</span>
              ${a.completedCount>0||a.quizzesCompleted>0?`
                <button id="btn-reset-learning-progress" class="text-red-400 hover:text-red-300 font-medium underline">Reset Progress</button>
              `:""}
            </div>
          </div>
        </div>
      </section>

      <!-- 4 Kartu Fitur Utama Media Pembelajaran -->
      <section class="space-y-3">
        <div>
          <h3 class="text-base md:text-lg font-bold text-white">Pilar Pembelajaran Interaktif</h3>
          <p class="text-xs text-slate-400">Empat komponen utama untuk memahami teori hingga mahir mengerjakan soal penjadwalan CPU</p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <!-- Kartu 1: Materi Dasar -->
          <div data-learning-subview="materials" class="dashboard-card p-5 flex flex-col justify-between space-y-4 cursor-pointer border-t-2 border-t-blue-500 group">
            <div class="space-y-2.5">
              <div class="flex items-center justify-between">
                <div class="w-9 h-9 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center border border-blue-500/20">
                  <i data-lucide="book-open" class="w-5 h-5"></i>
                </div>
                <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-950/60 text-emerald-400 border border-emerald-700/50">
                  7 Modul Aktif
                </span>
              </div>
              <h4 class="text-sm font-bold text-white group-hover:text-blue-400 transition-colors">Materi Dasar (A–G)</h4>
              <p class="text-xs text-slate-400 leading-relaxed">
                Penjelasan akademis konsep CPU Scheduling, rumus metrik, contoh soal lengkap, dan kesalahan umum.
              </p>
            </div>
            <div class="flex items-center justify-between text-xs font-semibold text-blue-400 pt-2 border-t border-slate-800">
              <span>Buka Materi Dasar</span>
              <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
            </div>
          </div>

          <!-- Kartu 2: Tips & Trik -->
          <div data-learning-subview="tips" class="dashboard-card p-5 flex flex-col justify-between space-y-4 cursor-pointer border-t-2 border-t-amber-500 group">
            <div class="space-y-2.5">
              <div class="flex items-center justify-between">
                <div class="w-9 h-9 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20">
                  <i data-lucide="lightbulb" class="w-5 h-5"></i>
                </div>
                <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-950/60 text-amber-400 border border-amber-700/50">
                  ${se.length} Strategi
                </span>
              </div>
              <h4 class="text-sm font-bold text-white group-hover:text-amber-400 transition-colors">Tips & Trik Ujian</h4>
              <p class="text-xs text-slate-400 leading-relaxed">
                Strategi menyusun Gantt Chart manual, mengatasi CPU IDLE, dan memverifikasi hitungan secara cepat.
              </p>
            </div>
            <div class="flex items-center justify-between text-xs font-semibold text-amber-400 pt-2 border-t border-slate-800">
              <span>Buka Tips &amp; Trik</span>
              <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
            </div>
          </div>

          <!-- Kartu 3: Latihan Soal -->
          <div data-learning-subview="quiz" class="dashboard-card p-5 flex flex-col justify-between space-y-4 cursor-pointer border-t-2 border-t-emerald-500 group">
            <div class="space-y-2.5">
              <div class="flex items-center justify-between">
                <div class="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                  <i data-lucide="clipboard-check" class="w-5 h-5"></i>
                </div>
                <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-950/60 text-emerald-400 border border-emerald-700/50">
                  ${W.length} Soal Aktif
                </span>
              </div>
              <h4 class="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">Latihan Soal</h4>
              <p class="text-xs text-slate-400 leading-relaxed">
                Bank soal interaktif per algoritma dan metrik dengan penilaian otomatis serta pembahasan lengkap.
              </p>
            </div>
            <div class="flex items-center justify-between text-xs font-semibold text-emerald-400 pt-2 border-t border-slate-800">
              <span>Mulai Latihan Soal</span>
              <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
            </div>
          </div>

          <!-- Kartu 4: Step-by-Step Learning -->
          <div data-learning-subview="step-learning" class="dashboard-card p-5 flex flex-col justify-between space-y-4 cursor-pointer border-t-2 border-t-purple-500 group">
            <div class="space-y-2.5">
              <div class="flex items-center justify-between">
                <div class="w-9 h-9 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center border border-purple-500/20">
                  <i data-lucide="footprints" class="w-5 h-5"></i>
                </div>
                <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-purple-950/60 text-purple-400 border border-purple-700/50">
                  7 Algoritma
                </span>
              </div>
              <h4 class="text-sm font-bold text-white group-hover:text-purple-400 transition-colors">Step-by-Step Learning</h4>
              <p class="text-xs text-slate-400 leading-relaxed">
                Simulasi bertahap tombol demi tombol untuk melihat Ready Queue, Remaining BT, dan Gantt Chart tumbuh.
              </p>
            </div>
            <div class="flex items-center justify-between text-xs font-semibold text-purple-400 pt-2 border-t border-slate-800">
              <span>Buka Pemutar Langkah</span>
              <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
            </div>
          </div>
        </div>
      </section>

      <!-- Peta Kurikulum & Navigasi Setiap Modul Materi Dasar (A - G) -->
      <section class="space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 class="text-base md:text-lg font-bold text-white">Silabus Modul Materi Dasar (A–G)</h3>
            <p class="text-xs text-slate-400">Klik modul untuk mempelajari materi dan memantau indikator penyelesaian Anda</p>
          </div>
          <span class="text-[11px] font-mono text-slate-400 bg-slate-900 px-3 py-1 rounded-lg border border-slate-800">
            ${a.completedCount} dari ${a.totalModules} Modul Selesai
          </span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          ${e.map(i=>{const n=t.completedModules.includes(i.id),s=i.isImplemented;return`
              <div 
                data-open-module="${i.id}" 
                class="dashboard-card p-5 flex flex-col justify-between space-y-4 cursor-pointer relative group ${s?"border-blue-500/30":"opacity-90"}"
              >
                <div class="space-y-3">
                  <div class="flex items-center justify-between gap-2">
                    <div class="flex items-center space-x-2">
                      <span class="w-7 h-7 rounded-lg font-mono text-xs font-bold flex items-center justify-center ${n?"bg-emerald-500/20 text-emerald-400 border border-emerald-500/40":s?"bg-blue-600/20 text-blue-400 border border-blue-500/40":"bg-slate-800 text-slate-400 border border-slate-700"}">
                        ${i.code}
                      </span>
                      <span class="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                        ${i.badge}
                      </span>
                    </div>

                    ${n?`
                      <span class="inline-flex items-center space-x-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                        <i data-lucide="check-circle-2" class="w-3 h-3"></i>
                        <span>Selesai</span>
                      </span>
                    `:s?`
                      <span class="inline-flex items-center space-x-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-400 border border-blue-500/30">
                        <i data-lucide="sparkles" class="w-3 h-3"></i>
                        <span>Tersedia</span>
                      </span>
                    `:`
                      <span class="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-800/80 text-slate-400 border border-slate-700">
                        ${i.phaseLabel}
                      </span>
                    `}
                  </div>

                  <div>
                    <h4 class="text-sm font-bold text-white group-hover:text-blue-400 transition-colors">${i.title}</h4>
                    <p class="text-[11px] text-slate-400">${i.subtitle}</p>
                  </div>

                  <ul class="space-y-1 text-[11px] text-slate-300">
                    ${i.topics.slice(0,3).map(m=>`
                      <li class="flex items-start space-x-1.5">
                        <i data-lucide="chevron-right" class="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5"></i>
                        <span class="line-clamp-1">${m}</span>
                      </li>
                    `).join("")}
                  </ul>
                </div>

                <div class="pt-3 border-t border-slate-800 flex items-center justify-between text-xs font-semibold ${s?"text-blue-400":"text-slate-400"}">
                  <span>${s?"Pelajari Modul Ini":"Lihat Rencana Topik"}</span>
                  <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
                </div>
              </div>
            `}).join("")}
        </div>
      </section>
    `},renderMaterialsView(e,t){const a=e.find(r=>r.id===this.internalState.activeModuleId)||e[2];return`
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <!-- Sidebar Daftar Modul A - G -->
        <aside class="lg:col-span-4 xl:col-span-3 dashboard-card p-4 space-y-3 lg:sticky lg:top-20">
          <div class="flex items-center justify-between pb-2.5 border-b border-slate-800">
            <span class="text-xs font-bold uppercase tracking-wider text-slate-300">Daftar Modul (A–G)</span>
            <button data-learning-subview="dashboard" class="text-[11px] text-blue-400 hover:text-blue-300 flex items-center space-x-1 font-medium">
              <i data-lucide="arrow-left" class="w-3 h-3"></i>
              <span>Beranda</span>
            </button>
          </div>

          <div class="space-y-1.5">
            ${e.map(r=>{const i=r.id===a.id,n=t.completedModules.includes(r.id);return`
                <button 
                  data-select-module="${r.id}" 
                  class="w-full text-left p-2.5 rounded-xl border transition-all flex items-center justify-between gap-2 ${i?"bg-blue-600/15 border-blue-500/50 text-white":"bg-slate-900/40 border-slate-800/80 text-slate-300 hover:bg-slate-800/70"}"
                >
                  <div class="flex items-center space-x-2.5 min-w-0">
                    <span class="w-6 h-6 rounded-md font-mono text-[11px] font-bold flex items-center justify-center shrink-0 ${i?"bg-blue-600 text-white":n?"bg-emerald-500/20 text-emerald-400":"bg-slate-800 text-slate-400"}">
                      ${r.code}
                    </span>
                    <div class="min-w-0">
                      <p class="text-xs font-semibold truncate">${r.title}</p>
                      <p class="text-[10px] ${r.isImplemented?"text-blue-400":"text-slate-500"}">
                        ${r.isImplemented?"Materi Lengkap":r.phaseLabel}
                      </p>
                    </div>
                  </div>
                  ${n?`
                    <i data-lucide="check-circle-2" class="w-4 h-4 text-emerald-400 shrink-0"></i>
                  `:""}
                </button>
              `}).join("")}
          </div>
        </aside>

        <!-- Konten Detail Modul Aktif -->
        <div class="lg:col-span-8 xl:col-span-9 space-y-6">
          ${a.isImplemented&&a.content?this.renderFullModuleContent(a,t):this.renderModuleScaffold(a)}
        </div>
      </div>
    `},renderFullModuleContent(e,t){const a=e.content,r=a.exampleCase,i=t.completedModules.includes(e.id);return`
      <!-- Header Modul -->
      <div class="dashboard-card p-6 space-y-4 border-t-2 border-t-blue-500">
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-400 text-[11px] font-mono font-bold">
                Modul ${e.code}
              </span>
              <span class="px-2.5 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300 text-[11px] font-medium">
                ${e.badge}
              </span>
              ${e.estimatedMinutes?`
                <span class="text-[11px] text-slate-400 flex items-center space-x-1">
                  <i data-lucide="clock" class="w-3 h-3"></i>
                  <span>Estimasi ${e.estimatedMinutes} menit</span>
                </span>
              `:""}
            </div>
            <h1 class="text-xl md:text-2xl font-extrabold text-white">${e.title}</h1>
            <p class="text-xs text-slate-400">${e.subtitle}</p>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <button 
              data-toggle-complete="${e.id}" 
              class="px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center space-x-1.5 border transition-all ${i?"bg-emerald-500/15 border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/25":"bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700"}"
            >
              <i data-lucide="${i?"check-circle-2":"circle"}" class="w-4 h-4"></i>
              <span>${i?"Materi Selesai":"Tandai Selesai"}</span>
            </button>

            <button 
              data-try-simulator="${e.id}" 
              class="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center space-x-1.5 shadow-lg shadow-blue-600/25 transition-all"
            >
              <i data-lucide="play" class="w-3.5 h-3.5 fill-current"></i>
              <span>Coba di Simulator</span>
            </button>
          </div>
        </div>
      </div>

      <!-- 1. Pengertian & Karakteristik -->
      <div class="dashboard-card p-6 space-y-5">
        <div class="space-y-2">
          <h3 class="text-sm font-bold text-white flex items-center space-x-2">
            <i data-lucide="info" class="w-4 h-4 text-blue-400"></i>
            <span>1. Pengertian ${e.title}</span>
          </h3>
          <p class="text-xs md:text-sm text-slate-300 leading-relaxed">${a.definition}</p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800">
          ${a.characteristics.map(n=>`
            <div class="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <span class="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">${n.label}</span>
              <span class="text-xs font-medium text-slate-200 mt-0.5 block">${n.value}</span>
            </div>
          `).join("")}
        </div>
      </div>

      <!-- 2. Cara Kerja Algoritma -->
      <div class="dashboard-card p-6 space-y-3">
        <h3 class="text-sm font-bold text-white flex items-center space-x-2">
          <i data-lucide="workflow" class="w-4 h-4 text-emerald-400"></i>
          <span>2. Cara Kerja Algoritma</span>
        </h3>
        <ol class="space-y-2.5 text-xs text-slate-300">
          ${a.howItWorks.map((n,s)=>`
            <li class="flex items-start space-x-3 p-2.5 rounded-lg bg-slate-900/40 border border-slate-800/70">
              <span class="w-5 h-5 rounded-full bg-blue-600/20 text-blue-400 border border-blue-500/30 font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                ${s+1}
              </span>
              <span class="leading-relaxed">${n}</span>
            </li>
          `).join("")}
        </ol>
      </div>

      <!-- 3. Rumus Metrik Perhitungan -->
      <div class="dashboard-card p-6 space-y-4">
        <h3 class="text-sm font-bold text-white flex items-center space-x-2">
          <i data-lucide="sigma" class="w-4 h-4 text-purple-400"></i>
          <span>3. Rumus Perhitungan Metrik</span>
        </h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          ${a.formulas.map(n=>`
            <div class="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 space-y-1.5">
              <span class="text-xs font-bold text-white block">${n.name}</span>
              <code class="block font-mono text-xs text-blue-400 bg-slate-950/70 px-2.5 py-1.5 rounded-lg border border-slate-800">${n.formula}</code>
              <p class="text-[11px] text-slate-400 leading-relaxed">${n.note}</p>
            </div>
          `).join("")}
        </div>
      </div>

      ${r?`
      <!-- 4. Contoh Soal, Langkah Penyelesaian, Gantt Chart & Tabel Hasil -->
      <div class="dashboard-card p-6 space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div>
            <h3 class="text-sm font-bold text-white flex items-center space-x-2">
              <i data-lucide="calculator" class="w-4 h-4 text-amber-400"></i>
              <span>4. Contoh Soal & Penyelesaian Lengkap</span>
            </h3>
            <p class="text-xs text-slate-400 mt-1">${r.description}</p>
          </div>
          <button 
            data-try-simulator="${e.id}" 
            class="px-3 py-1.5 rounded-lg bg-blue-600/15 hover:bg-blue-600 text-blue-400 hover:text-white border border-blue-500/30 text-xs font-semibold flex items-center space-x-1.5 transition-all"
          >
            <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
            <span>Coba di Simulator</span>
          </button>
        </div>

        <!-- Tabel Input Contoh Data Proses -->
        <div class="space-y-2">
          <h4 class="text-xs font-bold uppercase tracking-wider text-slate-300">A. Data Proses Contoh</h4>
          <div class="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/60">
            <table class="w-full text-left text-xs font-mono">
              <thead>
                <tr class="bg-slate-800/70 text-slate-400 border-b border-slate-800">
                  <th class="py-2.5 px-4">Process ID</th>
                  <th class="py-2.5 px-4">Arrival Time (AT)</th>
                  <th class="py-2.5 px-4">Burst Time (BT)</th>
                  ${r.processes.some(n=>n.priority!==void 0)?'<th class="py-2.5 px-4 text-amber-400">Priority</th>':""}
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60 text-slate-200">
                ${r.processes.map(n=>`
                  <tr>
                    <td class="py-2 px-4 font-bold text-blue-400">${n.pid}</td>
                    <td class="py-2 px-4">${n.arrivalTime}</td>
                    <td class="py-2 px-4">${n.burstTime}</td>
                    ${r.processes.some(s=>s.priority!==void 0)?`<td class="py-2 px-4 text-amber-300">${n.priority??"-"}</td>`:""}
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Langkah Penyelesaian -->
        <div class="space-y-2.5">
          <h4 class="text-xs font-bold uppercase tracking-wider text-slate-300">B. Langkah Penyelesaian</h4>
          <div class="space-y-2.5">
            ${r.steps.map((n,s)=>`
              <div class="p-3.5 rounded-xl bg-slate-900/50 border border-slate-800 space-y-1.5">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="text-xs font-bold text-white">${s+1}. ${n.title}</span>
                  <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-950 text-blue-400 border border-blue-800/40">
                    Ready Queue: ${n.readyQueue.join(" → ")}
                  </span>
                </div>
                <p class="text-xs text-slate-300 leading-relaxed">${n.detail}</p>
              </div>
            `).join("")}
          </div>
        </div>

        <!-- Gantt Chart Contoh (Menggunakan Scale Renderer Terpadu) -->
        <div class="space-y-2.5">
          <h4 class="text-xs font-bold uppercase tracking-wider text-slate-300">C. Gantt Chart Contoh</h4>
          ${M.renderTimelineTrack(r.ganttChart,r.totalTime)}
        </div>

        <!-- Tabel Hasil CT, TAT, WT, RT -->
        <div class="space-y-3">
          <h4 class="text-xs font-bold uppercase tracking-wider text-slate-300">D. Hasil Perhitungan CT, TAT, WT, dan RT</h4>
          <div class="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/60">
            <table class="w-full text-left text-xs font-mono">
              <thead>
                <tr class="bg-slate-800/70 text-slate-400 border-b border-slate-800 text-[11px]">
                  <th class="py-2.5 px-3">PID</th>
                  <th class="py-2.5 px-3">AT</th>
                  <th class="py-2.5 px-3">BT</th>
                  <th class="py-2.5 px-3 text-blue-400">CT</th>
                  <th class="py-2.5 px-3 text-emerald-400">TAT (CT − AT)</th>
                  <th class="py-2.5 px-3 text-amber-400">WT (TAT − BT)</th>
                  <th class="py-2.5 px-3 text-purple-400">RT (Start − AT)</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60 text-slate-200 text-[11px]">
                ${r.results.map(n=>`
                  <tr>
                    <td class="py-2.5 px-3 font-bold text-white">${n.pid}</td>
                    <td class="py-2.5 px-3">${n.at}</td>
                    <td class="py-2.5 px-3">${n.bt}</td>
                    <td class="py-2.5 px-3 font-bold text-blue-400">${n.ct}</td>
                    <td class="py-2.5 px-3 text-emerald-400">${n.tatCalc}</td>
                    <td class="py-2.5 px-3 text-amber-400">${n.wtCalc}</td>
                    <td class="py-2.5 px-3 text-purple-400">${n.rtCalc}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
            <div class="p-3 rounded-xl bg-amber-950/20 border border-amber-800/40">
              <span class="text-[10px] text-amber-400 uppercase block font-sans font-semibold">Average Waiting Time</span>
              <span class="text-sm font-bold text-white block mt-0.5">${r.averages.awt} unit</span>
              <span class="text-[10px] text-slate-400">${r.averages.awtFormula}</span>
            </div>
            <div class="p-3 rounded-xl bg-emerald-950/20 border border-emerald-800/40">
              <span class="text-[10px] text-emerald-400 uppercase block font-sans font-semibold">Average Turnaround Time</span>
              <span class="text-sm font-bold text-white block mt-0.5">${r.averages.atat} unit</span>
              <span class="text-[10px] text-slate-400">${r.averages.atatFormula}</span>
            </div>
            <div class="p-3 rounded-xl bg-blue-950/20 border border-blue-800/40">
              <span class="text-[10px] text-blue-400 uppercase block font-sans font-semibold">Average Response Time</span>
              <span class="text-sm font-bold text-white block mt-0.5">${r.averages.art} unit</span>
              <span class="text-[10px] text-slate-400">${r.averages.artFormula}</span>
            </div>
          </div>
        </div>
      </div>
      `:""}

      <!-- 5. Kelebihan & Kekurangan -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="dashboard-card p-5 space-y-3 border-t-2 border-t-emerald-500">
          <h3 class="text-sm font-bold text-emerald-400 flex items-center space-x-2">
            <i data-lucide="thumbs-up" class="w-4 h-4"></i>
            <span>5. Kelebihan ${e.title}</span>
          </h3>
          <ul class="space-y-2 text-xs text-slate-300">
            ${a.pros.map(n=>`
              <li class="flex items-start space-x-2">
                <i data-lucide="check" class="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5"></i>
                <span class="leading-relaxed">${n}</span>
              </li>
            `).join("")}
          </ul>
        </div>

        <div class="dashboard-card p-5 space-y-3 border-t-2 border-t-red-500">
          <h3 class="text-sm font-bold text-red-400 flex items-center space-x-2">
            <i data-lucide="thumbs-down" class="w-4 h-4"></i>
            <span>6. Kekurangan ${e.title}</span>
          </h3>
          <ul class="space-y-2 text-xs text-slate-300">
            ${a.cons.map(n=>`
              <li class="flex items-start space-x-2">
                <i data-lucide="x" class="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5"></i>
                <span class="leading-relaxed">${n}</span>
              </li>
            `).join("")}
          </ul>
        </div>
      </div>

      <!-- 6. Kesalahan Umum -->
      <div class="dashboard-card p-5 space-y-3 border-t-2 border-t-amber-500 bg-amber-950/10">
        <h3 class="text-sm font-bold text-amber-400 flex items-center space-x-2">
          <i data-lucide="alert-triangle" class="w-4 h-4"></i>
          <span>7. Kesalahan Umum yang Harus Dihindari</span>
        </h3>
        <ul class="space-y-2 text-xs text-slate-300">
          ${a.commonMistakes.map(n=>`
            <li class="flex items-start space-x-2 p-2.5 rounded-lg bg-slate-900/60 border border-amber-900/30">
              <i data-lucide="alert-circle" class="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5"></i>
              <span class="leading-relaxed">${n}</span>
            </li>
          `).join("")}
        </ul>
      </div>

      <!-- Footer Action Bar -->
      <div class="dashboard-card p-5 flex flex-col sm:flex-row items-center justify-between gap-4 bg-gradient-to-r from-slate-900 to-blue-950/50">
        <div class="text-xs text-slate-300">
          <strong class="text-white block">Siap menguji pemahaman Anda secara langsung?</strong>
          <span>Muat contoh proses ini ke Simulation Workspace dan ubah parameternya sesuka Anda.</span>
        </div>
        <div class="flex flex-wrap items-center gap-2.5 shrink-0">
          <button 
            data-toggle-complete="${e.id}" 
            class="px-4 py-2 rounded-lg text-xs font-semibold border transition-all flex items-center space-x-1.5 ${i?"bg-emerald-500/15 border-emerald-500/40 text-emerald-400":"bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700"}"
          >
            <i data-lucide="${i?"check-circle-2":"check"}" class="w-4 h-4"></i>
            <span>${i?"Sudah Selesai":"Tandai Materi Selesai"}</span>
          </button>

          <button 
            data-try-simulator="${e.id}" 
            class="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-600/25 flex items-center space-x-1.5 transition-all"
          >
            <i data-lucide="play" class="w-3.5 h-3.5 fill-current"></i>
            <span>Coba di Simulator</span>
          </button>
        </div>
      </div>
    `},renderModuleScaffold(e){return`
      <div class="dashboard-card p-6 space-y-5 border-t-2 border-t-slate-600">
        <div class="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-800">
          <div class="space-y-1">
            <div class="flex items-center space-x-2">
              <span class="px-2.5 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300 text-[11px] font-mono font-bold">
                Modul ${e.code}
              </span>
              <span class="px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[11px] font-semibold">
                Dijadwalkan pada ${e.phaseLabel}
              </span>
            </div>
            <h2 class="text-xl font-bold text-white mt-1">${e.title}</h2>
            <p class="text-xs text-slate-400">${e.subtitle}</p>
          </div>

          <button data-select-module="fcfs" class="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center space-x-1.5 transition-all">
            <i data-lucide="book-open" class="w-3.5 h-3.5"></i>
            <span>Buka Modul Tersedia: FCFS (FIFO)</span>
          </button>
        </div>

        <div class="space-y-3">
          <h3 class="text-xs font-bold uppercase tracking-wider text-slate-300">Cakupan Topik Resmi Modul ${e.code}</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            ${e.topics.map((t,a)=>`
              <div class="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center space-x-2.5 text-xs text-slate-300">
                <span class="w-5 h-5 rounded-md bg-slate-800 text-slate-400 font-mono text-[10px] font-bold flex items-center justify-center shrink-0">
                  ${a+1}
                </span>
                <span>${t}</span>
              </div>
            `).join("")}
          </div>
        </div>

        <div class="p-4 rounded-xl bg-blue-950/20 border border-blue-800/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div class="text-slate-300">
            <strong class="text-blue-400 block">Status Pengembangan Tahap 1</strong>
            <span>Materi mendalam modul ini akan diimplementasikan setelah persetujuan tahap pertama. Sementara ini, Anda dapat mempelajari <strong>Modul C: FCFS / FIFO</strong> atau mencoba simulasi langsung.</span>
          </div>
          ${e.algorithmKey?`
            <button data-algo="${e.algorithmKey}" class="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white border border-slate-600 font-semibold shrink-0 flex items-center space-x-1.5">
              <i data-lucide="sliders" class="w-3.5 h-3.5 text-blue-400"></i>
              <span>Buka di Simulator</span>
            </button>
          `:""}
        </div>
      </div>
    `},renderTipsView(){const e={blue:"border-t-blue-500 text-blue-400",emerald:"border-t-emerald-500 text-emerald-400",amber:"border-t-amber-500 text-amber-400",purple:"border-t-purple-500 text-purple-400",indigo:"border-t-indigo-500 text-indigo-400",rose:"border-t-rose-500 text-rose-400"};return`
      <div class="dashboard-card p-6 space-y-4 border-t-2 border-t-amber-500">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-lg font-bold text-white flex items-center space-x-2">
              <i data-lucide="lightbulb" class="w-5 h-5 text-amber-400"></i>
              <span>Tips &amp; Trik Pengerjaan Soal CPU Scheduling</span>
            </h3>
            <p class="text-xs text-slate-400 mt-1">Strategi cepat menyusun Gantt Chart, memverifikasi hitungan manual, dan menghindari jebakan soal ujian.</p>
          </div>
          <button data-learning-subview="quiz" class="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center space-x-1.5">
            <i data-lucide="clipboard-check" class="w-3.5 h-3.5"></i>
            <span>Uji di Latihan Soal</span>
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        ${se.map(t=>{const a=e[t.color]||e.blue,[r,i]=a.split(" ");return`
            <div class="dashboard-card p-5 space-y-3 border-t-2 ${r}">
              <div class="flex items-center justify-between">
                <span class="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-slate-800 ${i} border border-slate-700">${t.badge}</span>
              </div>
              <h4 class="text-sm font-bold text-white">${t.title}</h4>
              <p class="text-xs text-slate-400 leading-relaxed">${t.summary}</p>
              <ul class="space-y-1.5 pt-2 border-t border-slate-800 text-xs text-slate-300">
                ${t.points.map(n=>`
                  <li class="flex items-start space-x-2">
                    <i data-lucide="check-circle-2" class="w-3.5 h-3.5 ${i} shrink-0 mt-0.5"></i>
                    <span class="leading-relaxed">${n}</span>
                  </li>
                `).join("")}
              </ul>
            </div>
          `}).join("")}
      </div>
    `},renderQuizView(e){var s,m;const t=["Semua",...Array.from(new Set(W.map(l=>l.category)))],a=this.internalState.quizFilter==="Semua"?W:W.filter(l=>l.category===this.internalState.quizFilter),r=a.filter(l=>this.internalState.quizAnswers[l.id]!==void 0).length,i=this.internalState.quizSubmitted?a.filter(l=>this.internalState.quizAnswers[l.id]===l.correctIndex).length:0,n=a.length>0?Math.round(i/a.length*100):0;return`
      <div class="dashboard-card p-6 space-y-4 border-t-2 border-t-emerald-500">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 class="text-lg font-bold text-white flex items-center space-x-2">
              <i data-lucide="clipboard-check" class="w-5 h-5 text-emerald-400"></i>
              <span>Latihan Soal &amp; Evaluasi Pemahaman</span>
            </h3>
            <p class="text-xs text-slate-400 mt-1">Pilih jawaban terbaik untuk setiap soal. Skor dan pembahasan lengkap langsung muncul setelah dikoreksi.</p>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            ${t.map(l=>`
              <button data-quiz-filter="${l}" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all ${this.internalState.quizFilter===l?"bg-emerald-600 text-white border-emerald-500":"bg-slate-900 text-slate-400 border-slate-700 hover:text-white"}">${l}</button>
            `).join("")}
          </div>
        </div>

        ${this.internalState.quizSubmitted?`
          <div class="p-4 rounded-xl ${n>=70?"bg-emerald-950/40 border-emerald-700/60":"bg-amber-950/40 border-amber-700/60"} border flex flex-wrap items-center justify-between gap-3">
            <div class="space-y-0.5">
              <div class="text-sm font-bold text-white">Hasil Evaluasi: ${i} / ${a.length} Benar (${n}%)</div>
              <div class="text-xs text-slate-300">Skor terbaik keseluruhan di browser: <strong>${((m=(s=e.quizStats)==null?void 0:s.all)==null?void 0:m.bestScore)??n}%</strong></div>
            </div>
            <button id="btn-quiz-reset" class="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white border border-slate-600 text-xs font-semibold flex items-center space-x-1.5">
              <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
              <span>Ulangi Kuis</span>
            </button>
          </div>
        `:""}
      </div>

      <div class="space-y-4">
        ${a.map((l,f)=>{const u=this.internalState.quizAnswers[l.id],p=u===l.correctIndex;return`
            <div class="dashboard-card p-5 space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="text-xs font-mono font-bold text-blue-400">Soal #${f+1} • ${l.category}</span>
                <span class="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">${l.difficulty}</span>
              </div>
              <p class="text-xs md:text-sm font-medium text-white leading-relaxed">${l.question}</p>
              <div class="grid grid-cols-1 gap-2">
                ${l.options.map((d,o)=>{const b=u===o;let h="bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-600";return this.internalState.quizSubmitted?o===l.correctIndex?h="bg-emerald-950/50 border-emerald-500/70 text-emerald-200 font-semibold":b&&o!==l.correctIndex&&(h="bg-red-950/50 border-red-500/70 text-red-200"):b&&(h="bg-blue-600/20 border-blue-500 text-white font-semibold"),`
                    <button data-quiz-answer="${l.id}:${o}" ${this.internalState.quizSubmitted?"disabled":""} class="text-left p-3 rounded-xl border text-xs transition-all flex items-center space-x-2.5 ${h}">
                      <span class="w-5 h-5 rounded-full border border-current flex items-center justify-center text-[10px] font-mono shrink-0">${String.fromCharCode(65+o)}</span>
                      <span>${d}</span>
                    </button>
                  `}).join("")}
              </div>

              ${this.internalState.quizSubmitted?`
                <div class="p-3 rounded-xl ${p?"bg-emerald-950/30 border-emerald-800/50 text-emerald-200":"bg-amber-950/30 border-amber-800/50 text-amber-200"} border text-xs space-y-1">
                  <div class="font-bold">${p?"✔ Jawaban Anda Benar":`✘ Kurang Tepat — Jawaban benar: ${String.fromCharCode(65+l.correctIndex)}`}</div>
                  <p class="text-[11px] leading-relaxed text-slate-300">${l.explanation}</p>
                </div>
              `:""}
            </div>
          `}).join("")}
      </div>

      ${this.internalState.quizSubmitted?"":`
        <div class="flex items-center justify-between dashboard-card p-4">
          <span class="text-xs text-slate-400">Terjawab: <strong class="text-white font-mono">${r} / ${a.length}</strong> soal</span>
          <button id="btn-quiz-submit" class="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/20 transition-all">
            Periksa Jawaban &amp; Lihat Pembahasan
          </button>
        </div>
      `}
    `},renderStepLearningView(e){return`
      <div class="dashboard-card p-5 space-y-4 border-t-2 border-t-purple-500">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-lg font-bold text-white flex items-center space-x-2">
              <i data-lucide="footprints" class="w-5 h-5 text-purple-400"></i>
              <span>Step-by-Step Interactive Learning</span>
            </h3>
            <p class="text-xs text-slate-400">Amati pergerakan Ready Queue, sisa Burst Time, dan pembentukan Gantt Chart langkah demi langkah.</p>
          </div>

          <div class="flex flex-wrap items-center gap-2 text-xs">
            <select id="step-algo-select" aria-label="Pilih Algoritma Step-by-Step" class="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-purple-500">
              ${V.map(t=>`<option value="${t.key}" ${this.internalState.stepAlgoKey===t.key?"selected":""}>${t.name}</option>`).join("")}
            </select>

            ${this.internalState.stepAlgoKey==="round-robin"?`
              <label class="flex items-center space-x-1 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-[11px] text-slate-300">
                <span>q=</span>
                <input id="step-quantum-input" type="number" min="1" value="${this.internalState.stepQuantum}" class="w-10 bg-transparent text-white font-mono text-center focus:outline-none">
              </label>
            `:""}

            <button id="btn-step-toggle-source" class="px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all ${this.internalState.stepUseAppData?"bg-purple-600/20 border-purple-500/50 text-purple-300":"bg-slate-800 border-slate-700 text-slate-300 hover:text-white"}">
              ${this.internalState.stepUseAppData?"Dataset: Simulator Saya":"Dataset: Contoh Kurikulum"}
            </button>
          </div>
        </div>
      </div>

      <div id="learning-step-player" class="dashboard-card p-5 space-y-4"></div>
    `},mountStepPlayer(e,t){const a=e.querySelector("#learning-step-player");if(!a)return;const r=[{pid:"P1",arrivalTime:0,burstTime:5,priority:3},{pid:"P2",arrivalTime:1,burstTime:3,priority:1},{pid:"P3",arrivalTime:2,burstTime:4,priority:2},{pid:"P4",arrivalTime:4,burstTime:2,priority:4}],i=this.internalState.stepUseAppData&&Array.isArray(t==null?void 0:t.processes)&&t.processes.length>0?t.processes:r,n=Math.max(1,parseInt(this.internalState.stepQuantum,10)||2),s=Z(this.internalState.stepAlgoKey,i,n);L.render(a,i,s,{initialStep:"start",title:"Simulasi Interaktif Langkah demi Langkah"})},attachEventListeners(e,t,a={}){var n,s,m,l,f;const r=this;e.querySelectorAll("[data-learning-subview]").forEach(u=>{u.addEventListener("click",p=>{p.preventDefault();const d=u.getAttribute("data-learning-subview");d&&(L.destroy("learning-step-player"),r.internalState.subView=d,r.render(e,t,a))})}),e.querySelectorAll("[data-open-module]").forEach(u=>{u.addEventListener("click",p=>{p.preventDefault();const d=u.getAttribute("data-open-module");d&&(r.internalState.subView="materials",r.internalState.activeModuleId=d,D.setLastVisitedModule(d),r.render(e,t,a))})}),e.querySelectorAll("[data-select-module]").forEach(u=>{u.addEventListener("click",p=>{p.preventDefault();const d=u.getAttribute("data-select-module");d&&(r.internalState.activeModuleId=d,D.setLastVisitedModule(d),r.render(e,t,a))})}),e.querySelectorAll("[data-toggle-complete]").forEach(u=>{u.addEventListener("click",p=>{p.preventDefault();const d=u.getAttribute("data-toggle-complete");d&&(D.toggleModuleCompleted(d),r.render(e,t,a))})}),e.querySelectorAll("[data-try-simulator]").forEach(u=>{u.addEventListener("click",p=>{var h;p.preventDefault();const d=u.getAttribute("data-try-simulator"),o=re.getModuleById(d),b=(h=o==null?void 0:o.content)==null?void 0:h.simulatorPreset;b&&typeof a.onTrySimulator=="function"&&a.onTrySimulator(b)})});const i=e.querySelector("#btn-reset-learning-progress");i&&i.addEventListener("click",u=>{u.preventDefault(),D.resetProgress(),r.render(e,t,a)}),e.querySelectorAll("[data-quiz-filter]").forEach(u=>{u.addEventListener("click",()=>{r.internalState.quizFilter=u.getAttribute("data-quiz-filter")||"Semua",r.internalState.quizSubmitted=!1,r.render(e,t,a)})}),e.querySelectorAll("[data-quiz-answer]").forEach(u=>{u.addEventListener("click",()=>{const[p,d]=u.getAttribute("data-quiz-answer").split(":");r.internalState.quizAnswers[p]=Number(d),r.render(e,t,a)})}),(n=e.querySelector("#btn-quiz-submit"))==null||n.addEventListener("click",()=>{const u=r.internalState.quizFilter==="Semua"?W:W.filter(d=>d.category===r.internalState.quizFilter),p=u.filter(d=>r.internalState.quizAnswers[d.id]===d.correctIndex).length;r.internalState.quizSubmitted=!0,D.recordQuizScore("all",p,u.length),r.render(e,t,a)}),(s=e.querySelector("#btn-quiz-reset"))==null||s.addEventListener("click",()=>{r.internalState.quizAnswers={},r.internalState.quizSubmitted=!1,r.render(e,t,a)}),(m=e.querySelector("#step-algo-select"))==null||m.addEventListener("change",u=>{r.internalState.stepAlgoKey=u.target.value,r.mountStepPlayer(e,t),(r.internalState.stepAlgoKey==="round-robin"||!e.querySelector("#step-quantum-input"))&&r.render(e,t,a)}),(l=e.querySelector("#step-quantum-input"))==null||l.addEventListener("change",u=>{r.internalState.stepQuantum=Math.max(1,parseInt(u.target.value,10)||2),r.mountStepPlayer(e,t)}),(f=e.querySelector("#btn-step-toggle-source"))==null||f.addEventListener("click",()=>{r.internalState.stepUseAppData=!r.internalState.stepUseAppData,r.render(e,t,a)})}},j={currentView:"dashboard",selectedAlgorithm:"fcfs",timeQuantum:2,priorityOrder:"asc",processes:[{pid:"P1",arrivalTime:0,burstTime:5,priority:2},{pid:"P2",arrivalTime:1,burstTime:3,priority:1},{pid:"P3",arrivalTime:2,burstTime:4,priority:3}],simulationResult:null,isResultStale:!1};function N(e){if(!e)return;j.currentView=e;const t=document.querySelectorAll(".view-panel");let a=!1;t.forEach(n=>{n.id===`view-${e}`?(n.classList.remove("hidden"),n.classList.add("fade-in"),a=!0):(n.classList.add("hidden"),n.classList.remove("fade-in"))}),a||console.warn(`View dengan ID 'view-${e}' tidak ditemukan.`),document.querySelectorAll(".nav-link").forEach(n=>{n.getAttribute("data-view")===e?n.classList.add("active"):n.classList.remove("active")});const i=document.getElementById("breadcrumb-current");if(i){const n={dashboard:"Dashboard Pembelajaran",simulation:"Simulation Workspace",comparison:"Algorithm Comparison",learning:"Media Pembelajaran"};i.textContent=n[e]||"Dashboard"}if(e!=="simulation"){const n=L.instances.get("gantt-chart-container");n&&L.stopPlayback(n)}if(e!=="learning"){const n=L.instances.get("learning-step-player");n&&L.stopPlayback(n)}e==="simulation"&&G.render("process-input-container",j),e==="comparison"&&ke.render("view-comparison",j,{onEditData:()=>N("simulation")}),e==="learning"&&Pe.render("view-learning",j,{onTrySimulator:n=>de(n)}),ae(),window.scrollTo({top:0,behavior:"smooth"}),B()}function J(e){if(!e)return;if(j.selectedAlgorithm=e,U.saveWorkspace(j),document.querySelectorAll(".algo-tab").forEach(a=>{a.getAttribute("data-algo-tab")===e?(a.classList.add("active","bg-blue-600","text-white"),a.classList.remove("text-slate-400")):(a.classList.remove("active","bg-blue-600","text-white"),a.classList.add("text-slate-400"))}),G.render("process-input-container",j),j.simulationResult&&j.simulationResult.algorithm===e){const a=j.simulationResult;L.render("gantt-chart-container",j.processes,a,{initialStep:"end",title:"Visualisasi Gantt Chart & Pemutar Simulasi"}),H.render("results-table-container",a),z.render("step-explanation-container",a.steps,a.algorithmName)}else L.destroy("gantt-chart-container"),M.renderPlaceholder("gantt-chart-container"),H.renderPlaceholder("results-table-container"),z.renderPlaceholder("step-explanation-container")}function de(e){if(!e||!Array.isArray(e.processes))return;j.processes=JSON.parse(JSON.stringify(e.processes)),e.timeQuantum!==void 0&&e.timeQuantum!==null&&(j.timeQuantum=Number(e.timeQuantum)||2),j.simulationResult=null;const t=e.algorithm||"fcfs";J(t),N("simulation");const a=document.getElementById("process-input-container");e.autoRun!==!1&&a&&G.handleRunSimulation(a,j)}function ue(){const e=document.getElementById("sidebar"),t=document.getElementById("sidebar-overlay");e==null||e.classList.remove("-translate-x-full"),t==null||t.classList.remove("hidden")}function ae(){const e=document.getElementById("sidebar"),t=document.getElementById("sidebar-overlay");e==null||e.classList.add("-translate-x-full"),t==null||t.classList.add("hidden")}function we(){document.addEventListener("click",e=>{const t=e.target.closest("[data-view]");if(t){e.preventDefault();const i=t.getAttribute("data-view");i&&N(i);return}const a=e.target.closest("[data-algo]");if(a){e.preventDefault();const i=a.getAttribute("data-algo");i&&(J(i),N("simulation"));return}const r=e.target.closest("[data-algo-tab]");if(r){e.preventDefault();const i=r.getAttribute("data-algo-tab");i&&J(i);return}if(e.target.closest("#mobile-menu-btn")){e.preventDefault(),ue();return}if(e.target.closest("#sidebar-close-btn")||e.target.closest("#sidebar-overlay")){e.preventDefault(),ae();return}if(e.target.closest("#hero-start-btn")||e.target.closest(".nav-switch-to-sim")){e.preventDefault(),N("simulation");return}if(e.target.closest("#hero-compare-btn")){e.preventDefault(),N("comparison");return}})}function ne(){we();const e=typeof window<"u"?U.decodeShareHash(window.location.hash):null,t=e||U.loadWorkspace();if(t&&(j.selectedAlgorithm=t.selectedAlgorithm,j.timeQuantum=t.timeQuantum,j.priorityOrder=t.priorityOrder,j.processes=t.processes),J(j.selectedAlgorithm),G.render("process-input-container",j),M.renderPlaceholder("gantt-chart-container"),H.renderPlaceholder("results-table-container"),z.renderPlaceholder("step-explanation-container"),e){N("simulation");const a=document.getElementById("process-input-container");a&&G.handleRunSimulation(a,j)}B()}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",ne):ne();typeof window<"u"&&(window.CPUSimulator={AppState:j,switchView:N,selectAlgorithm:J,loadExampleIntoSimulator:de,openMobileSidebar:ue,closeMobileSidebar:ae});
