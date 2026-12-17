(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const r of document.querySelectorAll('link[rel="modulepreload"]'))i(r);new MutationObserver(r=>{for(const s of r)if(s.type==="childList")for(const n of s.addedNodes)n.tagName==="LINK"&&n.rel==="modulepreload"&&i(n)}).observe(document,{childList:!0,subtree:!0});function a(r){const s={};return r.integrity&&(s.integrity=r.integrity),r.referrerPolicy&&(s.referrerPolicy=r.referrerPolicy),r.crossOrigin==="use-credentials"?s.credentials="include":r.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function i(r){if(r.ep)return;r.ep=!0;const s=a(r);fetch(r.href,s)}})();function E(){try{typeof globalThis<"u"&&globalThis.lucide&&typeof globalThis.lucide.createIcons=="function"&&globalThis.lucide.createIcons()}catch(e){console.warn("Lucide icons initialization warning:",e)}}const S={calculateTAT:(e,t)=>Number(e)-Number(t),calculateWT:(e,t)=>Number(e)-Number(t),calculateRT:(e,t)=>Number(e)-Number(t),calculateAverage:e=>{if(!e||e.length===0)return 0;const t=e.reduce((a,i)=>a+Number(i),0);return parseFloat((t/e.length).toFixed(2))},calculateSystemMetrics:(e=[],t=0,a=0)=>{const i=Number(a)||0;let r=0,s=0,n=0,m=null,u=!1;for(const p of e){const d=Number(p.duration??p.end-p.start)||0;if(p.isIdle||p.pid==="IDLE"){s+=d,m!==null&&(u=!0);continue}r+=d,m!==null&&(p.pid!==m||u)&&n++,m=p.pid,u=!1}const b=i>0?parseFloat((r/i*100).toFixed(2)):0,l=i>0?parseFloat((t/i).toFixed(4)):0;return{totalBusyTime:r,totalIdleTime:s,cpuUtilization:b,throughput:l,contextSwitches:n}}};function ce(e){const t=e.map((l,p)=>({pid:String(l.pid).trim().toUpperCase(),arrivalTime:Number(l.arrivalTime),burstTime:Number(l.burstTime),priority:l.priority!==void 0&&l.priority!==""?Number(l.priority):null,originalIndex:p}));t.sort((l,p)=>l.arrivalTime!==p.arrivalTime?l.arrivalTime-p.arrivalTime:l.originalIndex-p.originalIndex);let a=0;const i=[],r=[],s=[];t.forEach(l=>{if(a<l.arrivalTime){const v=a,x=l.arrivalTime,k=x-v;i.push({pid:"IDLE",start:v,end:x,duration:k,isIdle:!0}),s.push({stepNumber:s.length+1,time:v,type:"IDLE",pid:"IDLE",title:"CPU IDLE (Menganggur)",description:`CPU menganggur dari t=${v} hingga t=${x} karena belum ada proses yang tiba di Ready Queue. Proses ${l.pid} baru tiba pada t=${l.arrivalTime}.`,start:v,end:x}),a=x}const p=a,d=p+l.burstTime,g=p,o=d,T=S.calculateTAT(o,l.arrivalTime),c=S.calculateWT(T,l.burstTime),P=S.calculateRT(g,l.arrivalTime);a=d,i.push({pid:l.pid,start:p,end:d,duration:l.burstTime,isIdle:!1}),r.push({pid:l.pid,arrivalTime:l.arrivalTime,burstTime:l.burstTime,priority:l.priority,firstStartTime:g,completionTime:o,turnaroundTime:T,waitingTime:c,responseTime:P,originalIndex:l.originalIndex}),s.push({stepNumber:s.length+1,time:p,type:"EXECUTE",pid:l.pid,title:`Eksekusi Proses ${l.pid}`,description:`Proses ${l.pid} (AT=${l.arrivalTime}, BT=${l.burstTime}) mulai dieksekusi pada t=${p} dan selesai pada t=${d}.`,start:p,end:d,ct:o,tat:T,wt:c,rt:P})}),r.sort((l,p)=>l.originalIndex-p.originalIndex);const n=S.calculateAverage(r.map(l=>l.waitingTime)),m=S.calculateAverage(r.map(l=>l.turnaroundTime)),u=S.calculateAverage(r.map(l=>l.responseTime)),b=S.calculateSystemMetrics(i,r.length,a);return{algorithm:"fcfs",algorithmName:"FCFS (FIFO)",ganttChart:i,processResults:r,averageWaitingTime:n,averageTurnaroundTime:m,averageResponseTime:u,systemMetrics:b,steps:s,totalExecutionTime:a}}function me(e){const t=e.map((d,g)=>({pid:String(d.pid).trim().toUpperCase(),arrivalTime:Number(d.arrivalTime),burstTime:Number(d.burstTime),priority:d.priority!==void 0&&d.priority!==""?Number(d.priority):null,originalIndex:g,isCompleted:!1})),a=t.length;let i=0,r=0;const s=[],n=[],m=[];for(;i<a;){const d=t.filter(f=>!f.isCompleted&&f.arrivalTime<=r);if(d.length===0){const f=t.filter(A=>!A.isCompleted),y=Math.min(...f.map(A=>A.arrivalTime)),w=r,$=y,C=$-w;s.push({pid:"IDLE",start:w,end:$,duration:C,isIdle:!0}),m.push({stepNumber:m.length+1,time:w,type:"IDLE",pid:"IDLE",title:"CPU IDLE (Menganggur)",description:`CPU menganggur dari t=${w} hingga t=${$} karena antrean siap (Ready Queue) kosong. Proses berikutnya baru tiba pada t=${y}.`,start:w,end:$}),r=y;continue}d.sort((f,y)=>f.burstTime!==y.burstTime?f.burstTime-y.burstTime:f.arrivalTime!==y.arrivalTime?f.arrivalTime-y.arrivalTime:f.originalIndex-y.originalIndex);const g=d[0],o=r,T=o+g.burstTime,c=o,P=T,v=S.calculateTAT(P,g.arrivalTime),x=S.calculateWT(v,g.burstTime),k=S.calculateRT(c,g.arrivalTime);r=T,g.isCompleted=!0,i++,s.push({pid:g.pid,start:o,end:T,duration:g.burstTime,isIdle:!1}),n.push({pid:g.pid,arrivalTime:g.arrivalTime,burstTime:g.burstTime,priority:g.priority,firstStartTime:c,completionTime:P,turnaroundTime:v,waitingTime:x,responseTime:k,originalIndex:g.originalIndex});const R=d.map(f=>`${f.pid}(BT=${f.burstTime}, AT=${f.arrivalTime})`).join(", ");let h=`Dipilih proses ${g.pid} karena memiliki Burst Time terkecil (${g.burstTime}) di antara antrean siap [${R}].`;d.length>1&&d[1].burstTime===g.burstTime&&(h+=" Karena ada nilai BT yang sama, prioritas diberikan kepada Arrival Time terawal / urutan input."),m.push({stepNumber:m.length+1,time:o,type:"EXECUTE",pid:g.pid,title:`Eksekusi Proses ${g.pid}`,description:`Pada t=${o}, antrean siap: [${R}]. ${h} Proses berjalan tanpa interupsi hingga t=${T}.`,start:o,end:T,ct:P,tat:v,wt:x,rt:k})}n.sort((d,g)=>d.originalIndex-g.originalIndex);const u=S.calculateAverage(n.map(d=>d.waitingTime)),b=S.calculateAverage(n.map(d=>d.turnaroundTime)),l=S.calculateAverage(n.map(d=>d.responseTime)),p=S.calculateSystemMetrics(s,n.length,r);return{algorithm:"sjf",algorithmName:"SJF Non-Preemptive",ganttChart:s,processResults:n,averageWaitingTime:u,averageTurnaroundTime:b,averageResponseTime:l,systemMetrics:p,steps:m,totalExecutionTime:r}}function de(e,t){const{algorithm:a,algorithmName:i,getScore:r,formatCandidate:s,criterionLabel:n}=t,m=e.map((h,f)=>({pid:String(h.pid).trim().toUpperCase(),arrivalTime:Number(h.arrivalTime),burstTime:Number(h.burstTime),remainingTime:Number(h.burstTime),priority:h.priority!==void 0&&h.priority!==""?Number(h.priority):1,originalIndex:f,firstStartTime:null,completionTime:null,isCompleted:!1})),u=h=>[...h].sort((f,y)=>{const w=r(f)-r(y);return w!==0?w:f.arrivalTime!==y.arrivalTime?f.arrivalTime-y.arrivalTime:f.originalIndex-y.originalIndex}),b=m.length;let l=0,p=0,d=null,g=0;const o=[],T=[],c=(h,f,y,w={})=>{if(!h||y<=f)return;const $=y-f,C=o[o.length-1];C&&!C.isIdle&&C.pid===h.pid&&C.end===f?(C.end=y,C.duration+=$):o.push({pid:h.pid,start:f,end:y,duration:$,isIdle:!1});const A=u(m.filter(B=>!B.isCompleted&&B!==h&&B.arrivalTime<=y));T.push({stepNumber:T.length+1,time:f,type:w.isPreempted?"PREEMPT":"EXECUTE",pid:h.pid,title:w.title,description:w.description,start:f,end:y,readyQueuePids:A.map(B=>B.pid),...w.metrics||{}})};for(;l<b;){if(!d){const A=m.filter(I=>!I.isCompleted&&I.arrivalTime<=p);if(A.length===0){const I=m.filter(ee=>!ee.isCompleted),U=Math.min(...I.map(ee=>ee.arrivalTime)),O=p,J=U;o.push({pid:"IDLE",start:O,end:J,duration:J-O,isIdle:!0}),T.push({stepNumber:T.length+1,time:O,type:"IDLE",pid:"IDLE",title:"CPU IDLE (Menganggur)",description:`CPU menganggur dari t=${O} hingga t=${J} karena Ready Queue kosong. Proses berikutnya baru tiba pada t=${U}.`,start:O,end:J,readyQueuePids:[]}),p=U;continue}d=u(A)[0],g=p,d.firstStartTime===null&&(d.firstStartTime=p)}const h=m.filter(A=>!A.isCompleted&&A.arrivalTime>p).map(A=>A.arrivalTime),f=h.length>0?Math.min(...h):1/0,y=p+d.remainingTime,w=Math.min(y,f),$=w-p;if(d.remainingTime-=$,p=w,d.remainingTime===0){d.isCompleted=!0,d.completionTime=p,l++;const A=S.calculateTAT(d.completionTime,d.arrivalTime),B=S.calculateWT(A,d.burstTime),I=S.calculateRT(d.firstStartTime,d.arrivalTime);c(d,g,p,{isPreempted:!1,title:`Eksekusi ${d.pid} Selesai (t=${g}–${p})`,description:`Proses ${d.pid} berjalan pada t=${g} hingga t=${p} dan selesai tuntas (${n}).`,metrics:{ct:d.completionTime,tat:A,wt:B,rt:I}}),d=null;continue}const C=u(m.filter(A=>!A.isCompleted&&A!==d&&A.arrivalTime<=p));if(C.length>0){const A=C[0];if(r(A)<r(d)){const B=[d,...C].map(s).join(", ");c(d,g,p,{isPreempted:!0,title:`Preemption: ${A.pid} menyela ${d.pid} (t=${p})`,description:`Pada t=${p}, ${A.pid} (${s(A)}) memiliki ${n} lebih unggul daripada ${d.pid} (${s(d)}). Antrean siap: [${B}]. ${d.pid} dijeda dengan sisa BT=${d.remainingTime}.`}),d=A,g=p,d.firstStartTime===null&&(d.firstStartTime=p)}}}const P=m.map(h=>{const f=h.completionTime,y=S.calculateTAT(f,h.arrivalTime),w=S.calculateWT(y,h.burstTime),$=S.calculateRT(h.firstStartTime,h.arrivalTime);return{pid:h.pid,arrivalTime:h.arrivalTime,burstTime:h.burstTime,priority:h.priority,firstStartTime:h.firstStartTime,completionTime:f,turnaroundTime:y,waitingTime:w,responseTime:$,originalIndex:h.originalIndex}});P.sort((h,f)=>h.originalIndex-f.originalIndex);const v=S.calculateAverage(P.map(h=>h.waitingTime)),x=S.calculateAverage(P.map(h=>h.turnaroundTime)),k=S.calculateAverage(P.map(h=>h.responseTime)),R=S.calculateSystemMetrics(o,P.length,p);return{algorithm:a,algorithmName:i,ganttChart:o,processResults:P,averageWaitingTime:v,averageTurnaroundTime:x,averageResponseTime:k,systemMetrics:R,steps:T,totalExecutionTime:p}}function be(e){return de(e,{algorithm:"srtf",algorithmName:"SJF Preemptive (SRTF)",getScore:t=>t.remainingTime,formatCandidate:t=>`${t.pid}(Sisa BT=${t.remainingTime})`,criterionLabel:"Sisa Burst Time terkecil"})}function ge(e,t={}){const a=t.priorityOrder==="desc"?"desc":"asc",i=e.map((o,T)=>({pid:String(o.pid).trim().toUpperCase(),arrivalTime:Number(o.arrivalTime),burstTime:Number(o.burstTime),priority:o.priority!==void 0&&o.priority!==""?Number(o.priority):1,originalIndex:T,isCompleted:!1})),r=i.length;let s=0,n=0;const m=[],u=[],b=[];for(;s<r;){const o=i.filter(w=>!w.isCompleted&&w.arrivalTime<=n);if(o.length===0){const w=i.filter(I=>!I.isCompleted),$=Math.min(...w.map(I=>I.arrivalTime)),C=n,A=$,B=A-C;m.push({pid:"IDLE",start:C,end:A,duration:B,isIdle:!0}),b.push({stepNumber:b.length+1,time:C,type:"IDLE",pid:"IDLE",title:"CPU IDLE (Menganggur)",description:`CPU menganggur dari t=${C} hingga t=${A} karena antrean siap (Ready Queue) kosong. Proses berikutnya baru tiba pada t=${$}.`,start:C,end:A}),n=$;continue}o.sort((w,$)=>w.priority!==$.priority?a==="desc"?$.priority-w.priority:w.priority-$.priority:w.arrivalTime!==$.arrivalTime?w.arrivalTime-$.arrivalTime:w.originalIndex-$.originalIndex);const T=o[0],c=n,P=c+T.burstTime,v=c,x=P,k=S.calculateTAT(x,T.arrivalTime),R=S.calculateWT(k,T.burstTime),h=S.calculateRT(v,T.arrivalTime);n=P,T.isCompleted=!0,s++,m.push({pid:T.pid,start:c,end:P,duration:T.burstTime,isIdle:!1}),u.push({pid:T.pid,arrivalTime:T.arrivalTime,burstTime:T.burstTime,priority:T.priority,firstStartTime:v,completionTime:x,turnaroundTime:k,waitingTime:R,responseTime:h,originalIndex:T.originalIndex});const f=o.map(w=>`${w.pid}(Priority=${w.priority}, AT=${w.arrivalTime})`).join(", ");let y=`Dipilih proses ${T.pid} karena memiliki tingkat prioritas tertinggi (Priority=${T.priority}) di antara antrean siap [${f}].`;o.length>1&&o[1].priority===T.priority&&(y+=" Karena ada nilai Priority yang sama, prioritas diberikan kepada Arrival Time terawal / urutan input."),b.push({stepNumber:b.length+1,time:c,type:"EXECUTE",pid:T.pid,title:`Eksekusi Proses ${T.pid} (Priority ${T.priority})`,description:`Pada t=${c}, antrean siap: [${f}]. ${y} Proses dieksekusi tanpa interupsi hingga t=${P}.`,start:c,end:P,ct:x,tat:k,wt:R,rt:h})}u.sort((o,T)=>o.originalIndex-T.originalIndex);const l=S.calculateAverage(u.map(o=>o.waitingTime)),p=S.calculateAverage(u.map(o=>o.turnaroundTime)),d=S.calculateAverage(u.map(o=>o.responseTime)),g=S.calculateSystemMetrics(m,u.length,n);return{algorithm:"priority",algorithmName:a==="desc"?"Priority Scheduling Non-Preemptive (Besar=Tinggi)":"Priority Scheduling Non-Preemptive",priorityOrder:a,ganttChart:m,processResults:u,averageWaitingTime:l,averageTurnaroundTime:p,averageResponseTime:d,systemMetrics:g,steps:b,totalExecutionTime:n}}function xe(e,t={}){const a=t.priorityOrder==="desc"?"desc":"asc",i=de(e,{algorithm:"priority-preemptive",algorithmName:a==="desc"?"Priority Scheduling Preemptive (Besar=Tinggi)":"Priority Scheduling Preemptive",getScore:r=>a==="desc"?-r.priority:r.priority,formatCandidate:r=>`${r.pid}(Priority=${r.priority}, Sisa=${r.remainingTime})`,criterionLabel:a==="desc"?"Prioritas tertinggi (angka terbesar)":"Prioritas tertinggi (angka terkecil)"});return i.priorityOrder=a,i}function he(e,t=2){const a=Math.max(1,parseInt(t,10)||2),i=e.map((c,P)=>({pid:String(c.pid).trim().toUpperCase(),arrivalTime:Number(c.arrivalTime),burstTime:Number(c.burstTime),remainingTime:Number(c.burstTime),priority:c.priority!==void 0&&c.priority!==""?Number(c.priority):null,originalIndex:P,firstStartTime:null,completionTime:null,inQueue:!1,isCompleted:!1})),r=i.length;let s=0,n=0;const m=[],u=[],b=[],l=i.filter(c=>c.arrivalTime<=n&&!c.inQueue&&!c.isCompleted);for(l.sort((c,P)=>c.arrivalTime-P.arrivalTime||c.originalIndex-P.originalIndex),l.forEach(c=>{m.push(c),c.inQueue=!0});s<r;){if(m.length===0){const y=i.filter(I=>!I.isCompleted),w=Math.min(...y.map(I=>I.arrivalTime)),$=n,C=w,A=C-$;u.push({pid:"IDLE",start:$,end:C,duration:A,isIdle:!0}),b.push({stepNumber:b.length+1,time:$,type:"IDLE",pid:"IDLE",title:"CPU IDLE (Menganggur)",description:`CPU menganggur dari t=${$} hingga t=${C} karena antrean siap kosong. Proses berikutnya baru tiba pada t=${w}.`,start:$,end:C,readyQueueState:"Kosong"}),n=w;const B=i.filter(I=>I.arrivalTime<=n&&!I.inQueue&&!I.isCompleted);B.sort((I,U)=>I.arrivalTime-U.arrivalTime||I.originalIndex-U.originalIndex),B.forEach(I=>{m.push(I),I.inQueue=!0});continue}const c=m.shift(),P=m.map(y=>y.pid);c.firstStartTime===null&&(c.firstStartTime=n);const v=Math.min(a,c.remainingTime),x=n,k=x+v;u.push({pid:c.pid,start:x,end:k,duration:v,isIdle:!1}),c.remainingTime-=v,n=k;const R=i.filter(y=>y.arrivalTime<=n&&!y.inQueue&&!y.isCompleted&&y!==c);R.sort((y,w)=>y.arrivalTime-w.arrivalTime||y.originalIndex-w.originalIndex),R.forEach(y=>{m.push(y),y.inQueue=!0});let h="";c.remainingTime===0?(c.isCompleted=!0,c.completionTime=n,c.inQueue=!1,s++,h=`Proses ${c.pid} selesai tuntas pada t=${k}.`):(m.push(c),h=`Proses ${c.pid} memiliki sisa BT=${c.remainingTime}, dikembalikan ke ekor Ready Queue.`);const f=m.length>0?m.map(y=>`${y.pid}(sisa ${y.remainingTime})`).join(" -> "):"Kosong";b.push({stepNumber:b.length+1,time:x,type:"EXECUTE",pid:c.pid,title:`Time Slice: Proses ${c.pid} (t=${x} - ${k})`,description:`Proses ${c.pid} dieksekusi selama ${v} unit waktu (Time Quantum q=${a}). ${h} Antrean siap berikutnya: [${f}].`,start:x,end:k,readyQueueState:f,readyQueuePids:P,readyQueueAfterPids:m.map(y=>y.pid)})}const p=i.map(c=>{const P=c.completionTime,v=S.calculateTAT(P,c.arrivalTime),x=S.calculateWT(v,c.burstTime),k=S.calculateRT(c.firstStartTime,c.arrivalTime);return{pid:c.pid,arrivalTime:c.arrivalTime,burstTime:c.burstTime,priority:c.priority,firstStartTime:c.firstStartTime,completionTime:P,turnaroundTime:v,waitingTime:x,responseTime:k,originalIndex:c.originalIndex}});p.sort((c,P)=>c.originalIndex-P.originalIndex);const d=S.calculateAverage(p.map(c=>c.waitingTime)),g=S.calculateAverage(p.map(c=>c.turnaroundTime)),o=S.calculateAverage(p.map(c=>c.responseTime)),T=S.calculateSystemMetrics(u,p.length,n);return{algorithm:"round-robin",algorithmName:`Round Robin (Time Quantum = ${a})`,timeQuantum:a,ganttChart:u,processResults:p,averageWaitingTime:d,averageTurnaroundTime:g,averageResponseTime:o,systemMetrics:T,steps:b,totalExecutionTime:n}}function fe(e){const t=e.map((d,g)=>({pid:String(d.pid).trim().toUpperCase(),arrivalTime:Number(d.arrivalTime),burstTime:Number(d.burstTime),priority:d.priority!==void 0&&d.priority!==""?Number(d.priority):null,originalIndex:g,isCompleted:!1})),a=t.length;let i=0,r=0;const s=[],n=[],m=[];for(;i<a;){const d=t.filter(w=>!w.isCompleted&&w.arrivalTime<=r);if(d.length===0){const w=t.filter(I=>!I.isCompleted),$=Math.min(...w.map(I=>I.arrivalTime)),C=r,A=$,B=A-C;s.push({pid:"IDLE",start:C,end:A,duration:B,isIdle:!0}),m.push({stepNumber:m.length+1,time:C,type:"IDLE",pid:"IDLE",title:"CPU IDLE (Menganggur)",description:`CPU menganggur dari t=${C} hingga t=${A} karena antrean siap (Ready Queue) kosong. Proses berikutnya baru tiba pada t=${$}.`,start:C,end:A,readyQueueRatios:[]}),r=$;continue}const g=d.map(w=>{const $=r-w.arrivalTime,C=($+w.burstTime)/w.burstTime;return{...w,currentWT:$,responseRatio:C}});g.sort((w,$)=>Math.abs($.responseRatio-w.responseRatio)>1e-9?$.responseRatio-w.responseRatio:w.arrivalTime!==$.arrivalTime?w.arrivalTime-$.arrivalTime:w.originalIndex-$.originalIndex);const o=g[0],T=t.find(w=>w.originalIndex===o.originalIndex),c=r,P=c+o.burstTime,v=c,x=P,k=S.calculateTAT(x,o.arrivalTime),R=S.calculateWT(k,o.burstTime),h=S.calculateRT(v,o.arrivalTime);r=P,T.isCompleted=!0,i++,s.push({pid:o.pid,start:c,end:P,duration:o.burstTime,isIdle:!1}),n.push({pid:o.pid,arrivalTime:o.arrivalTime,burstTime:o.burstTime,priority:o.priority,firstStartTime:v,completionTime:x,turnaroundTime:k,waitingTime:R,responseTime:h,originalIndex:o.originalIndex});const f=g.map(w=>`${w.pid}: (WT=${w.currentWT} + BT=${w.burstTime}) / ${w.burstTime} = RR ${w.responseRatio.toFixed(2)}`).join(" | ");let y=`Dipilih proses ${o.pid} karena memiliki Response Ratio tertinggi (RR = ${o.responseRatio.toFixed(2)}).`;g.length>1&&Math.abs(g[1].responseRatio-o.responseRatio)<=1e-9&&(y+=" Karena ada nilai RR yang sama, tie-breaker menggunakan Arrival Time terawal / urutan input."),m.push({stepNumber:m.length+1,time:c,type:"EXECUTE",pid:o.pid,title:`Eksekusi Proses ${o.pid} (RR = ${o.responseRatio.toFixed(2)})`,description:`Pada t=${c}, antrean siap memiliki nilai Response Ratio: [${f}]. ${y} Proses dieksekusi tanpa interupsi hingga t=${P}.`,start:c,end:P,ct:x,tat:k,wt:R,rt:h,responseRatio:parseFloat(o.responseRatio.toFixed(2))})}n.sort((d,g)=>d.originalIndex-g.originalIndex);const u=S.calculateAverage(n.map(d=>d.waitingTime)),b=S.calculateAverage(n.map(d=>d.turnaroundTime)),l=S.calculateAverage(n.map(d=>d.responseTime)),p=S.calculateSystemMetrics(s,n.length,r);return{algorithm:"hrn",algorithmName:"Highest Response Ratio Next (HRN)",ganttChart:s,processResults:n,averageWaitingTime:u,averageTurnaroundTime:b,averageResponseTime:l,systemMetrics:p,steps:m,totalExecutionTime:r}}const K=[{key:"fcfs",name:"FCFS (FIFO)",shortName:"FCFS",type:"Non-Preemptive",special:"Urutan Kedatangan",requiresPriority:!1,requiresQuantum:!1,moduleId:"fcfs",summary:"Menjalankan proses sesuai urutan Arrival Time (AT) di antrean FIFO. Sekali berjalan, proses dieksekusi hingga selesai tanpa sela.",pros:["Sederhana & bebas starvation","Overhead context switch minimal"],cons:["Rentan Convoy Effect akibat proses panjang","Average Waiting Time sering tinggi"],run:e=>ce(e)},{key:"sjf",name:"SJF Non-Preemptive",shortName:"SJF (NP)",type:"Non-Preemptive",special:"Burst Time Terkecil",requiresPriority:!1,requiresQuantum:!1,moduleId:"sjf",summary:"Memilih proses siap dengan Burst Time (BT) terkecil saat CPU bebas dan mengeksekusinya hingga tuntas tanpa interupsi.",pros:["AWT minimum di kelas Non-Preemptive","Proses pendek cepat selesai"],cons:["Risiko starvation pada proses ber-BT besar","Membutuhkan estimasi BT di awal"],run:e=>me(e)},{key:"srtf",name:"SJF Preemptive (SRTF)",shortName:"SRTF",type:"Preemptive",special:"Sisa Burst Time Terkecil",requiresPriority:!1,requiresQuantum:!1,moduleId:"sjf",summary:"Mengevaluasi ulang antrean setiap ada kedatangan proses baru; proses berjalan disela jika pendatang memiliki sisa waktu strictly lebih kecil.",pros:["Average Waiting Time paling optimal secara teoritis","Sangat responsif untuk pekerjaan singkat"],cons:["Context switch lebih sering dibanding SJF NP","Proses panjang berisiko starvation"],run:e=>be(e)},{key:"priority",name:"Priority Scheduling (NP)",shortName:"Priority (NP)",type:"Non-Preemptive",special:"Prioritas Statis",requiresPriority:!0,requiresQuantum:!1,moduleId:"priority",summary:"Memilih proses siap dengan prioritas tertinggi dan mengeksekusinya tanpa sela hingga tuntas.",pros:["Tugas kritis dapat diprioritaskan","Aturan pemilihan jelas dan sederhana"],cons:["Prioritas rendah berisiko starvation tanpa aging","Tugas panjang berprioritas tinggi menahan antrean"],run:(e,t,a)=>ge(e,a)},{key:"priority-preemptive",name:"Priority Scheduling (P)",shortName:"Priority (P)",type:"Preemptive",special:"Preempt Saat Prioritas Lebih Tinggi",requiresPriority:!0,requiresQuantum:!1,moduleId:"priority",summary:"Proses berprioritas lebih tinggi yang baru tiba langsung mengambil alih CPU dari proses berjalan.",pros:["Respons instan untuk proses mendesak/kritis","Cocok untuk beban kerja dengan SLA tegas"],cons:["Preemption berulang menambah overhead","Starvation tanpa mekanisme aging"],run:(e,t,a)=>xe(e,a)},{key:"round-robin",name:"Round Robin",shortName:"RR",type:"Preemptive",special:"Time Quantum Sirkular",requiresPriority:!1,requiresQuantum:!0,moduleId:"round-robin",summary:"Setiap proses mendapat jatah CPU maksimal sebesar Time Quantum (q) secara bergilir dalam antrean FIFO sirkular.",pros:["Adil untuk semua proses & bebas starvation","Response Time sangat baik untuk sistem interaktif"],cons:["Quantum terlalu kecil memperbanyak context switch","Quantum terlalu besar berperilaku seperti FCFS"],run:(e,t=2)=>he(e,t)},{key:"hrn",name:"HRN (Highest Response Ratio)",shortName:"HRN",type:"Non-Preemptive",special:"Dynamic Aging (Response Ratio)",requiresPriority:!1,requiresQuantum:!1,moduleId:"hrn",summary:"Menghitung ulang Response Ratio RR = (WT + BT) / BT setiap dispatch, menyeimbangkan pekerjaan singkat dan proses yang menunggu lama.",pros:["Mencegah starvation melalui dynamic aging","Kompromi seimbang antara FCFS dan SJF"],cons:["Perlu hitung ulang RR di setiap pergantian proses","Tetap memerlukan estimasi Burst Time"],run:e=>fe(e)}];function W(e){return K.find(t=>t.key===e)||K[0]}function Z(e,t,a=2,i={}){const r=K.find(s=>s.key===e);if(!r)throw new Error(`Algoritma tidak dikenal: ${e}`);return r.run(t,a,i)}const _=new Set(["fcfs","sjf","srtf","priority","priority-preemptive","round-robin","hrn"]);function Te(e){const t=new TextEncoder().encode(e);let a="";return t.forEach(i=>{a+=String.fromCharCode(i)}),btoa(a).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}function ve(e){const t=e.replace(/-/g,"+").replace(/_/g,"/")+"===".slice((e.length+3)%4),a=atob(t),i=Uint8Array.from(a,r=>r.charCodeAt(0));return new TextDecoder().decode(i)}const M={STORAGE_KEY:"cpu_scheduling_workspace_v1",saveWorkspace(e){try{const t=typeof globalThis<"u"?globalThis.localStorage:null;if(!t||!e)return!1;const a={selectedAlgorithm:_.has(e.selectedAlgorithm)?e.selectedAlgorithm:"fcfs",timeQuantum:Number(e.timeQuantum)||2,priorityOrder:e.priorityOrder==="desc"?"desc":"asc",processes:Array.isArray(e.processes)?e.processes:[]};return t.setItem(this.STORAGE_KEY,JSON.stringify(a)),!0}catch{return!1}},loadWorkspace(){try{const e=typeof globalThis<"u"?globalThis.localStorage:null;if(!e)return null;const t=e.getItem(this.STORAGE_KEY);if(!t)return null;const a=JSON.parse(t);return!a||!Array.isArray(a.processes)||a.processes.length===0?null:{selectedAlgorithm:_.has(a.selectedAlgorithm)?a.selectedAlgorithm:"fcfs",timeQuantum:Math.max(1,parseInt(a.timeQuantum,10)||2),priorityOrder:a.priorityOrder==="desc"?"desc":"asc",processes:a.processes.map((i,r)=>({pid:String(i.pid||`P${r+1}`).trim().toUpperCase(),arrivalTime:i.arrivalTime??0,burstTime:i.burstTime??1,priority:i.priority??r+1}))}}catch{return null}},encodeShareHash(e){const t={a:_.has(e.selectedAlgorithm)?e.selectedAlgorithm:"fcfs",q:Math.max(1,parseInt(e.timeQuantum,10)||2),o:e.priorityOrder==="desc"?"desc":"asc",p:(e.processes||[]).map(a=>[String(a.pid||"").trim().toUpperCase(),Number(a.arrivalTime)||0,Math.max(1,Number(a.burstTime)||1),Math.max(1,Number(a.priority)||1)])};return`#sim=${Te(JSON.stringify(t))}`},decodeShareHash(e){try{if(!e||!String(e).startsWith("#sim="))return null;const t=String(e).slice(5).trim();if(!t)return null;const a=JSON.parse(ve(t));return!a||!Array.isArray(a.p)||a.p.length===0?null:{selectedAlgorithm:_.has(a.a)?a.a:"fcfs",timeQuantum:Math.max(1,parseInt(a.q,10)||2),priorityOrder:a.o==="desc"?"desc":"asc",processes:a.p.slice(0,50).map((i,r)=>({pid:String(i[0]||`P${r+1}`).trim().toUpperCase(),arrivalTime:Math.max(0,parseInt(i[1],10)||0),burstTime:Math.max(1,parseInt(i[2],10)||1),priority:Math.max(1,parseInt(i[3],10)||1)}))}}catch{return null}}},ie={validateProcesses(e,t="fcfs",a=2){const i=[];if(!Array.isArray(e)||e.length===0)return i.push("Minimal harus ada 1 proses untuk menjalankan simulasi."),{isValid:!1,errors:i};e.length>50&&i.push("Jumlah proses maksimal yang direkomendasikan adalah 50 proses.");const r=new Set,s=new Set;if(e.forEach((n,m)=>{const u=m+1,b=String(n.pid||"").trim();if(!b)i.push(`Baris #${u}: Process ID (PID) tidak boleh kosong.`);else{const d=b.toLowerCase();r.has(d)?s.add(b):r.add(d)}const l=Number(n.arrivalTime);isNaN(l)||n.arrivalTime===""||n.arrivalTime===null||n.arrivalTime===void 0?i.push(`Baris #${u} (${b||"Tanpa PID"}): Arrival Time harus diisi angka.`):Number.isInteger(l)?l<0&&i.push(`Baris #${u} (${b||"Tanpa PID"}): Arrival Time tidak boleh bernilai negatif (>= 0).`):i.push(`Baris #${u} (${b||"Tanpa PID"}): Arrival Time harus berupa bilangan bulat.`);const p=Number(n.burstTime);if(isNaN(p)||n.burstTime===""||n.burstTime===null||n.burstTime===void 0?i.push(`Baris #${u} (${b||"Tanpa PID"}): Burst Time harus diisi angka.`):Number.isInteger(p)?p<=0&&i.push(`Baris #${u} (${b||"Tanpa PID"}): Burst Time harus berupa bilangan positif (> 0).`):i.push(`Baris #${u} (${b||"Tanpa PID"}): Burst Time harus berupa bilangan bulat.`),t==="priority"||t==="priority-preemptive"){const d=Number(n.priority);isNaN(d)||n.priority===""||n.priority===null||n.priority===void 0?i.push(`Baris #${u} (${b||"Tanpa PID"}): Priority harus diisi angka pada Priority Scheduling.`):Number.isInteger(d)?d<1&&i.push(`Baris #${u} (${b||"Tanpa PID"}): Priority minimal bernilai 1 (angka lebih kecil = prioritas lebih tinggi).`):i.push(`Baris #${u} (${b||"Tanpa PID"}): Priority harus berupa bilangan bulat.`)}}),s.size>0){const n=Array.from(s).join(", ");i.push(`Terdapat Process ID duplikat: ${n}. Setiap proses harus memiliki PID yang unik.`)}if(t==="round-robin"){const n=Number(a);isNaN(n)||a===""||a===null||a===void 0?i.push("Time Quantum harus diisi angka untuk algoritma Round Robin."):Number.isInteger(n)?n<=0&&i.push("Time Quantum harus berupa bilangan bulat positif (> 0)."):i.push("Time Quantum harus berupa bilangan bulat.")}return{isValid:i.length===0,errors:i}}},se=[{id:"default-prd",label:"Contoh Dasar (3 Proses)",recommendedAlgo:"fcfs",timeQuantum:2,processes:[{pid:"P1",arrivalTime:0,burstTime:5,priority:2},{pid:"P2",arrivalTime:1,burstTime:3,priority:1},{pid:"P3",arrivalTime:2,burstTime:4,priority:3}]},{id:"convoy-effect",label:"Convoy Effect (FCFS vs SJF)",recommendedAlgo:"fcfs",timeQuantum:2,processes:[{pid:"P1",arrivalTime:0,burstTime:12,priority:3},{pid:"P2",arrivalTime:1,burstTime:2,priority:2},{pid:"P3",arrivalTime:2,burstTime:1,priority:1},{pid:"P4",arrivalTime:3,burstTime:2,priority:4}]},{id:"cpu-idle-gap",label:"Celah CPU IDLE (AT Terpisah)",recommendedAlgo:"fcfs",timeQuantum:2,processes:[{pid:"P1",arrivalTime:2,burstTime:3,priority:2},{pid:"P2",arrivalTime:7,burstTime:4,priority:1},{pid:"P3",arrivalTime:8,burstTime:2,priority:3}]},{id:"srtf-preemption",label:"Preemption SRTF Klasik",recommendedAlgo:"srtf",timeQuantum:2,processes:[{pid:"P1",arrivalTime:0,burstTime:8,priority:3},{pid:"P2",arrivalTime:1,burstTime:4,priority:2},{pid:"P3",arrivalTime:2,burstTime:9,priority:4},{pid:"P4",arrivalTime:3,burstTime:5,priority:1}]},{id:"priority-preempt",label:"Interupsi Priority Tinggi",recommendedAlgo:"priority-preemptive",timeQuantum:2,processes:[{pid:"P1",arrivalTime:0,burstTime:6,priority:4},{pid:"P2",arrivalTime:2,burstTime:3,priority:1},{pid:"P3",arrivalTime:4,burstTime:4,priority:2},{pid:"P4",arrivalTime:5,burstTime:2,priority:3}]},{id:"round-robin-fair",label:"Round Robin (q=2)",recommendedAlgo:"round-robin",timeQuantum:2,processes:[{pid:"P1",arrivalTime:0,burstTime:5,priority:2},{pid:"P2",arrivalTime:1,burstTime:4,priority:1},{pid:"P3",arrivalTime:2,burstTime:6,priority:3},{pid:"P4",arrivalTime:4,burstTime:2,priority:2}]}];function ye(e=4){const t=Math.min(Math.max(Number(e)||4,2),8),a=[];let i=0;for(let r=0;r<t;r++)r>0&&(i+=Math.floor(Math.random()*3)),a.push({pid:`P${r+1}`,arrivalTime:i,burstTime:1+Math.floor(Math.random()*8),priority:1+Math.floor(Math.random()*5)});return a}const D={getTemplateCSV(e=!1){return e?`pid,arrival,burst,priority
P1,0,5,2
P2,1,3,1
P3,2,4,3
`:`pid,arrival,burst
P1,0,5
P2,1,3
P3,2,4
`},processesToCSV(e=[],t=!0){const a=t?"pid,arrival,burst,priority":"pid,arrival,burst",i=e.map(r=>{const s=`${String(r.pid||"").trim()},${r.arrivalTime},${r.burstTime}`;return t?`${s},${r.priority??1}`:s});return[a,...i].join(`
`)+`
`},resultsToCSV(e){if(!e||!Array.isArray(e.processResults))return"";const t=e.processResults.some(r=>r.priority!==null&&r.priority!==void 0),a=t?"PID,Arrival,Burst,Priority,FirstStart,Completion,Turnaround,Waiting,Response":"PID,Arrival,Burst,FirstStart,Completion,Turnaround,Waiting,Response",i=e.processResults.map(r=>t?`${r.pid},${r.arrivalTime},${r.burstTime},${r.priority??""},${r.firstStartTime},${r.completionTime},${r.turnaroundTime},${r.waitingTime},${r.responseTime}`:`${r.pid},${r.arrivalTime},${r.burstTime},${r.firstStartTime},${r.completionTime},${r.turnaroundTime},${r.waitingTime},${r.responseTime}`);return i.push(""),i.push(`Algoritma,${e.algorithmName}`),i.push(`Average Waiting Time,${e.averageWaitingTime}`),i.push(`Average Turnaround Time,${e.averageTurnaroundTime}`),i.push(`Average Response Time,${e.averageResponseTime}`),e.systemMetrics&&(i.push(`CPU Utilization (%),${e.systemMetrics.cpuUtilization}`),i.push(`Throughput,${e.systemMetrics.throughput}`),i.push(`Context Switches,${e.systemMetrics.contextSwitches}`)),[a,...i].join(`
`)+`
`},parseProcessCSV(e,t=!1){if(!e||!String(e).trim())return{ok:!1,error:"Teks CSV kosong. Tempel data CSV atau pilih file terlebih dahulu."};const a=String(e).replace(/\r\n/g,`
`).replace(/\r/g,`
`).split(`
`).map(o=>o.trim()).filter(o=>o.length>0);if(a.length<2)return{ok:!1,error:"CSV harus memiliki baris header dan minimal 1 baris data proses."};const i=a[0].includes(";")&&!a[0].includes(",")?";":",",r=a[0].split(i).map(o=>o.trim().toLowerCase()),s=r.includes("pid"),n=r.indexOf("arrival"),m=r.indexOf("burst"),u=r.indexOf("pid"),b=r.indexOf("priority");if(n===-1||m===-1)return{ok:!1,error:"Header tidak valid. Kolom wajib: arrival,burst (opsional: pid, priority)."};if(t&&b===-1)return{ok:!1,error:'Algoritma Priority membutuhkan kolom "priority" pada header CSV.'};const l=r.length,p=[],d=new Set,g=50;if(a.length-1>g)return{ok:!1,error:`Maksimal ${g} baris proses yang diizinkan per impor (ditemukan ${a.length-1}).`};for(let o=1;o<a.length;o++){const T=a[o].split(i).map(k=>k.trim());if(T.length!==l)return{ok:!1,error:`Baris ${o+1}: jumlah kolom tidak cocok (ditemukan ${T.length}, diharapkan ${l}). Data lama dipertahankan.`};const c=s?T[u].toUpperCase():`P${o}`;if(!c)return{ok:!1,error:`Baris ${o+1}: PID tidak boleh kosong. Data lama dipertahankan.`};if(d.has(c.toLowerCase()))return{ok:!1,error:`Baris ${o+1}: PID "${c}" duplikat. Data lama dipertahankan.`};d.add(c.toLowerCase());const P=Number(T[n]),v=Number(T[m]);if(T[n]===""||!Number.isInteger(P)||P<0)return{ok:!1,error:`Baris ${o+1}: arrival harus bilangan bulat >= 0. Data lama dipertahankan.`};if(T[m]===""||!Number.isInteger(v)||v<=0)return{ok:!1,error:`Baris ${o+1}: burst harus bilangan bulat > 0. Data lama dipertahankan.`};let x=o;if(b!==-1){const k=Number(T[b]);if(T[b]===""||!Number.isInteger(k)||k<1)return{ok:!1,error:`Baris ${o+1}: priority harus bilangan bulat >= 1. Data lama dipertahankan.`};x=k}p.push({pid:c,arrivalTime:P,burstTime:v,priority:x})}return{ok:!0,processes:p}},buildAIPrompt(e="CPU Scheduling",t=!1){const a=this.getTemplateCSV(t).trim();return`Ubah data proses yang saya berikan menjadi tabel CSV untuk CPU Scheduling Simulator.
Algoritma yang dipilih: ${e}.
Gunakan kolom persis: ${t?"pid,arrival,burst,priority":"pid,arrival,burst"}
- pid: nama proses unik (misal P1, P2, P3)
- arrival: waktu kedatangan (bilangan bulat >= 0)
- burst: lama eksekusi CPU (bilangan bulat > 0)${t?`
- priority: bilangan bulat >= 1 (angka lebih kecil = prioritas lebih tinggi)`:`
Jangan sertakan kolom priority karena algoritma ini tidak menggunakan prioritas.`}
Contoh format:
${a}

Keluarkan hanya teks CSV murni tanpa penjelasan dan tanpa blok markdown.`},downloadCSV(e,t){const a=new Blob([t],{type:"text/csv;charset=utf-8;"}),i=URL.createObjectURL(a),r=document.createElement("a");r.href=i,r.download=e,document.body.appendChild(r),r.click(),document.body.removeChild(r),URL.revokeObjectURL(i)}},F={colorMap:{P1:"#3B82F6",P2:"#10B981",P3:"#F59E0B",P4:"#EC4899",P5:"#8B5CF6",P6:"#06B6D4",P7:"#F97316",P8:"#14B8A6"},getColor(e){if(e==="IDLE")return"#475569";if(this.colorMap[e])return this.colorMap[e];const t=Object.values(this.colorMap);let a=0;for(let i=0;i<e.length;i++)a=e.charCodeAt(i)+((a<<5)-a);return t[Math.abs(a)%t.length]},computeTrackLayout(e=[],t=0){const a=Math.max(1,Number(t)||1),i=Math.max(22,Math.min(54,Math.floor(620/a))),r=e.map(n=>{const m=Number(n.duration??n.end-n.start)||1,u=Math.max(Math.round(m*i),38);return{...n,duration:m,widthPx:u}}),s=r.reduce((n,m)=>n+m.widthPx,0);return{items:r,totalWidthPx:s,pxPerUnit:i}},renderTimelineTrack(e=[],t=0,a={}){const{items:i,totalWidthPx:r}=this.computeTrackLayout(e,t),s=a.activeIndex??-1,n=!!a.clickable;return`
      <div class="overflow-x-auto pb-3 pt-1">
        <div style="width: ${Math.max(r,420)}px; min-width: 100%;">
          <!-- Blok-blok Gantt Chart -->
          <div class="flex items-stretch h-14 w-full rounded-xl overflow-hidden border border-slate-700/80 bg-slate-900 shadow-inner">
            ${i.map((u,b)=>{const l=this.getColor(u.pid),d=b===s?"ring-2 ring-white ring-inset brightness-110 z-10":"",g=n?"cursor-pointer":"",o=n?`data-gantt-seg-index="${b}"`:"";return u.isIdle?`
                  <div 
                    ${o}
                    class="relative flex flex-col items-center justify-center border-r border-slate-700/60 transition-all group select-none ${d} ${g}"
                    style="width: ${u.widthPx}px; flex: 1 0 ${u.widthPx}px; background: repeating-linear-gradient(45deg, rgba(51, 65, 85, 0.4), rgba(51, 65, 85, 0.4) 8px, rgba(30, 41, 59, 0.7) 8px, rgba(30, 41, 59, 0.7) 16px);"
                    title="CPU IDLE (${u.start} - ${u.end}, durasi: ${u.duration})${n?" • Klik untuk lompat ke langkah ini":""}"
                  >
                    <span class="text-[11px] font-mono font-bold text-slate-400 tracking-wider">IDLE</span>
                    <span class="text-[10px] font-mono text-slate-500">${u.duration}u</span>
                  </div>
                `:`
                <div 
                  ${o}
                  class="relative flex flex-col items-center justify-center border-r border-slate-900/60 transition-all hover:brightness-110 group select-none text-white shadow-sm ${d} ${g}"
                  style="width: ${u.widthPx}px; flex: 1 0 ${u.widthPx}px; background: linear-gradient(180deg, ${l}DD 0%, ${l} 100%);"
                  title="Proses ${u.pid} (${u.start} - ${u.end}, durasi: ${u.duration})${n?" • Klik untuk lompat ke langkah ini":""}"
                >
                  <span class="text-xs font-bold font-mono tracking-wide drop-shadow-sm">${u.pid}</span>
                  <span class="text-[10px] opacity-85 font-mono drop-shadow-sm">${u.duration}u</span>
                </div>
              `}).join("")}
          </div>

          <!-- Titik Waktu di Bawah Blok Gantt (Time Markers) -->
          <div class="flex w-full pt-1.5 font-mono text-[11px] text-slate-400">
            ${i.map((u,b)=>{const l=b===i.length-1;return`
                <div class="flex justify-between" style="width: ${u.widthPx}px; flex: 1 0 ${u.widthPx}px;">
                  <span class="text-left -ml-1 text-slate-400 font-semibold tabular-nums">${u.start}</span>
                  ${l?`<span class="text-right -mr-1 text-emerald-400 font-bold tabular-nums">${u.end}</span>`:""}
                </div>
              `}).join("")}
          </div>
        </div>
      </div>
    `},render(e,t=[],a=0){const i=typeof e=="string"?document.getElementById(e):e;if(!i)return;if(!t||t.length===0||a<=0){this.renderPlaceholder(i);return}const r=Array.from(new Set(t.map(s=>s.pid)));i.innerHTML=`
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
          ${r.map(s=>`
              <span class="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300 font-mono">
                <span class="w-2 h-2 rounded-full" style="background-color: ${this.getColor(s)}"></span>
                <span>${s}</span>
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
    `,E()},renderPlaceholder(e){const t=typeof e=="string"?document.getElementById(e):e;t&&(t.innerHTML=`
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
    `,E())}};function ke(e=[],t=null){if(!t||!Array.isArray(t.ganttChart)||t.ganttChart.length===0)return[];const a=e.map((o,T)=>({pid:String(o.pid).trim().toUpperCase(),arrivalTime:Number(o.arrivalTime),burstTime:Number(o.burstTime),priority:o.priority!==void 0&&o.priority!==""?Number(o.priority):null,originalIndex:T})),i=new Map(a.map(o=>[o.pid,o.burstTime])),r=new Set,s=[],n=o=>a.find(T=>T.pid===o),m=()=>{const o={};return a.forEach(T=>{o[T.pid]=i.get(T.pid)??0}),o},u=(o,T)=>{const c=t.algorithm;return[...o].sort((P,v)=>{if(c==="sjf"||c==="srtf"){const x=i.get(P.pid)??P.burstTime,k=i.get(v.pid)??v.burstTime;if(x!==k)return x-k}else if(c==="priority"||c==="priority-preemptive"){const x=P.priority??1,k=v.priority??1;if(x!==k)return t.priorityOrder==="desc"?k-x:x-k}else if(c==="hrn"){const x=(T-P.arrivalTime+P.burstTime)/P.burstTime,k=(T-v.arrivalTime+v.burstTime)/v.burstTime;if(Math.abs(k-x)>1e-9)return k-x}return P.arrivalTime!==v.arrivalTime?P.arrivalTime-v.arrivalTime:P.originalIndex-v.originalIndex})},b=(o,T,c)=>{if(c&&Array.isArray(c.readyQueuePids))return c.readyQueuePids.map(v=>n(v)).filter(Boolean).map(v=>({pid:v.pid,arrivalTime:v.arrivalTime,burstTime:v.burstTime,remainingTime:i.get(v.pid)??v.burstTime,priority:v.priority}));const P=a.filter(v=>!r.has(v.pid)&&v.pid!==T&&v.arrivalTime<=o);return u(P,o).map(v=>({pid:v.pid,arrivalTime:v.arrivalTime,burstTime:v.burstTime,remainingTime:i.get(v.pid)??v.burstTime,priority:v.priority}))},l=(o,T=null)=>a.filter(c=>!r.has(c.pid)&&c.pid!==T&&c.arrivalTime>o).sort((c,P)=>c.arrivalTime-P.arrivalTime||c.originalIndex-P.originalIndex).map(c=>({pid:c.pid,arrivalTime:c.arrivalTime,burstTime:c.burstTime,priority:c.priority})),p=u(a.filter(o=>o.arrivalTime<=0),0).map(o=>({pid:o.pid,arrivalTime:o.arrivalTime,burstTime:o.burstTime,remainingTime:o.burstTime,priority:o.priority}));s.push({index:0,time:0,status:"initial",activePid:null,activeDuration:0,segmentIndex:-1,upcomingProcesses:l(0),readyQueue:p,remainingTimes:m(),completedPids:[],ganttSegments:[],title:"Kondisi Awal (t = 0)",description:p.length>0?`Pada t=0, proses yang sudah tiba di Ready Queue: ${p.map(o=>o.pid).join(", ")}. Tekan Play atau Langkah Berikutnya untuk memulai.`:"Pada t=0, belum ada proses yang tiba di Ready Queue. Tekan Play atau Langkah Berikutnya untuk melihat transisi waktu."});const d=Array.isArray(t.steps)?t.steps:[],g=[];return t.ganttChart.forEach((o,T)=>{const c=d.find(k=>k.start===o.start&&k.end===o.end&&k.pid===o.pid)||d.filter(k=>k.pid===o.pid&&k.start>=o.start&&k.end<=o.end).pop()||null;if(g.push({...o}),o.isIdle||o.pid==="IDLE"){s.push({index:s.length,time:o.start,endTime:o.end,status:"idle",activePid:null,activeDuration:o.duration,segmentIndex:T,upcomingProcesses:l(o.start),readyQueue:[],remainingTimes:m(),completedPids:Array.from(r),ganttSegments:g.map(k=>({...k})),title:(c==null?void 0:c.title)||`CPU IDLE (t=${o.start}–${o.end})`,description:(c==null?void 0:c.description)||`CPU menganggur dari t=${o.start} hingga t=${o.end} karena belum ada proses yang siap.`});return}const P=b(o.start,o.pid,c),v=i.get(o.pid)??o.duration;s.push({index:s.length,time:o.start,endTime:o.end,status:"running",activePid:o.pid,activeDuration:o.duration,activeRemainingBefore:v,activeRemainingAfter:Math.max(0,v-o.duration),segmentIndex:T,upcomingProcesses:l(o.start,o.pid),readyQueue:P,remainingTimes:m(),completedPids:Array.from(r),ganttSegments:g.map(k=>({...k})),title:(c==null?void 0:c.title)||`Eksekusi ${o.pid} (t=${o.start}–${o.end})`,description:(c==null?void 0:c.description)||`Proses ${o.pid} dieksekusi selama ${o.duration} unit waktu dari t=${o.start} hingga t=${o.end}.`});const x=Math.max(0,v-o.duration);i.set(o.pid,x),x===0&&r.add(o.pid)}),s.push({index:s.length,time:t.totalExecutionTime,endTime:t.totalExecutionTime,status:"completed",activePid:null,activeDuration:0,segmentIndex:-1,upcomingProcesses:[],readyQueue:[],remainingTimes:m(),completedPids:a.map(o=>o.pid),ganttSegments:t.ganttChart.map(o=>({...o})),title:`Simulasi Selesai (t = ${t.totalExecutionTime})`,description:`Seluruh ${a.length} proses selesai dieksekusi. Avg WT = ${t.averageWaitingTime}u, Avg TAT = ${t.averageTurnaroundTime}u, Avg RT = ${t.averageResponseTime}u.`}),s}function te(e){return String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}const Y={generateGanttSVG(e=[],t=0,a={}){const i=a.title||"CPU Scheduling — Gantt Chart",r=typeof a.getColor=="function"?a.getColor:()=>"#3B82F6",s=Math.max(1,Number(t)||1),n=Math.max(24,Math.min(54,Math.floor(680/s))),m=e.map(v=>{const x=Number(v.duration??v.end-v.start)||1,k=Math.max(Math.round(x*n),42);return{...v,duration:x,widthPx:k}}),u=28,l=Math.max(480,m.reduce((v,x)=>v+x.widthPx,0))+u*2,p=175,d=66,g=54;let o=u;const T=[],c=[];return m.forEach((v,x)=>{const k=o,R=v.widthPx,h=r(v.pid);if(v.isIdle||v.pid==="IDLE"?T.push(`<rect x="${k}" y="${d}" width="${R}" height="${g}" fill="url(#idlePattern)" stroke="#334155" stroke-width="1"/><text x="${k+R/2}" y="${d+24}" text-anchor="middle" fill="#94A3B8" font-family="monospace" font-size="12" font-weight="700">IDLE</text><text x="${k+R/2}" y="${d+40}" text-anchor="middle" fill="#64748B" font-family="monospace" font-size="10">${v.duration}u</text>`):T.push(`<rect x="${k}" y="${d}" width="${R}" height="${g}" fill="${te(h)}" stroke="#0F172A" stroke-width="1.2"/><text x="${k+R/2}" y="${d+24}" text-anchor="middle" fill="#FFFFFF" font-family="monospace" font-size="13" font-weight="700">${te(v.pid)}</text><text x="${k+R/2}" y="${d+40}" text-anchor="middle" fill="#E2E8F0" font-family="monospace" font-size="10">${v.duration}u</text>`),c.push(`<line x1="${k}" y1="${d+g}" x2="${k}" y2="${d+g+6}" stroke="#475569" stroke-width="1"/><text x="${k}" y="${d+g+20}" text-anchor="middle" fill="#94A3B8" font-family="monospace" font-size="11" font-weight="600">${v.start}</text>`),x===m.length-1){const f=k+R;c.push(`<line x1="${f}" y1="${d+g}" x2="${f}" y2="${d+g+6}" stroke="#10B981" stroke-width="1.2"/><text x="${f}" y="${d+g+20}" text-anchor="middle" fill="#34D399" font-family="monospace" font-size="11" font-weight="700">${v.end}</text>`)}o+=R}),{svg:`<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${l}" height="${p}" viewBox="0 0 ${l} ${p}">
  <defs>
    <pattern id="idlePattern" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="10" height="10" fill="#1E293B"/>
      <line x1="0" y1="0" x2="0" y2="10" stroke="#334155" stroke-width="4"/>
    </pattern>
  </defs>
  <rect width="${l}" height="${p}" rx="14" fill="#0F172A"/>
  <text x="${u}" y="30" fill="#F8FAFC" font-family="sans-serif" font-size="15" font-weight="700">${te(i)}</text>
  <text x="${u}" y="48" fill="#94A3B8" font-family="monospace" font-size="11">Total Waktu Eksekusi: ${s} unit</text>
  <g>${T.join("")}</g>
  <g>${c.join("")}</g>
</svg>`,width:l,height:p}},downloadSVG(e,t){const a=new Blob([t],{type:"image/svg+xml;charset=utf-8"}),i=URL.createObjectURL(a),r=document.createElement("a");r.href=i,r.download=e,document.body.appendChild(r),r.click(),document.body.removeChild(r),URL.revokeObjectURL(i)},downloadPNGFromSVG(e,t,a,i){const r=new Blob([t],{type:"image/svg+xml;charset=utf-8"}),s=URL.createObjectURL(r),n=new Image;n.onload=()=>{const u=document.createElement("canvas");u.width=a*2,u.height=i*2;const b=u.getContext("2d");b.scale(2,2),b.drawImage(n,0,0,a,i),URL.revokeObjectURL(s),u.toBlob(l=>{if(!l)return;const p=URL.createObjectURL(l),d=document.createElement("a");d.href=p,d.download=e,document.body.appendChild(d),d.click(),document.body.removeChild(d),URL.revokeObjectURL(p)},"image/png")},n.src=s},downloadCanvasPNG(e,t){if(!t||typeof t.toDataURL!="function")return;const a=t.toDataURL("image/png"),i=document.createElement("a");i.href=a,i.download=e,document.body.appendChild(i),i.click(),document.body.removeChild(i)}},L={instances:new Map,destroy(e){const t=this.instances.get(e);t&&t.timerId&&(clearInterval(t.timerId),t.timerId=null),this.instances.delete(e)},seekToStepMatch(e,t){const a=this.instances.get(e);if(!a||!t)return!1;this.stopPlayback(a);const i=t.start??t.time,r=t.type==="IDLE";let s=a.snapshots.findIndex(n=>n.time===i&&(r?n.status==="idle":n.activePid===t.pid));return s===-1&&(s=a.snapshots.findIndex(n=>!r&&n.activePid===t.pid&&i>=n.time&&(n.endTime===void 0||i<n.endTime))),s===-1?!1:(a.stepIndex=s,this.renderUI(a),!0)},render(e,t,a,i={}){var b;const r=typeof e=="string"?document.getElementById(e):e;if(!r||!a||!((b=a.ganttChart)!=null&&b.length))return;const s=r.id||"default-player";this.destroy(s);const n=ke(t,a);if(n.length===0)return;const m=i.initialStep==="start"?0:n.length-1,u={el:r,containerId:s,processes:t,result:a,snapshots:n,stepIndex:m,isPlaying:!1,speed:1,timerId:null,title:i.title||"Pemutar Simulasi & Ready Queue"};this.instances.set(s,u),r.setAttribute("tabindex","0"),r.classList.add("focus:outline-none"),r.dataset.playerKeyBound||(r.dataset.playerKeyBound="1",r.addEventListener("keydown",l=>{var g;const p=this.instances.get(s);if(!p)return;const d=(g=l.target)==null?void 0:g.tagName;d==="INPUT"||d==="TEXTAREA"||d==="SELECT"||(l.key==="ArrowRight"?(l.preventDefault(),this.stopPlayback(p),p.stepIndex<p.snapshots.length-1&&(p.stepIndex++,this.renderUI(p))):l.key==="ArrowLeft"?(l.preventDefault(),this.stopPlayback(p),p.stepIndex>0&&(p.stepIndex--,this.renderUI(p))):l.key===" "&&d!=="BUTTON"&&(l.preventDefault(),p.isPlaying?(this.stopPlayback(p),this.renderUI(p)):this.startPlayback(p)))})),this.renderUI(u)},stopPlayback(e){e.timerId&&(clearInterval(e.timerId),e.timerId=null),e.isPlaying=!1},startPlayback(e){if(!document.body.contains(e.el)){this.destroy(e.containerId);return}e.stepIndex>=e.snapshots.length-1&&(e.stepIndex=0),e.isPlaying=!0,e.timerId&&clearInterval(e.timerId);const t=Math.max(250,Math.round(1100/e.speed));e.timerId=setInterval(()=>{if(!document.body.contains(e.el)){this.destroy(e.containerId);return}e.stepIndex<e.snapshots.length-1?(e.stepIndex++,this.renderUI(e)):(this.stopPlayback(e),this.renderUI(e))},t),this.renderUI(e)},renderUI(e){const t=e.snapshots[e.stepIndex],a=e.snapshots.length-1,i=e.result.totalExecutionTime,r={initial:{label:"Awal",cls:"bg-slate-800 text-slate-300 border-slate-700"},running:{label:"Berjalan",cls:"bg-emerald-950/70 text-emerald-300 border-emerald-700/60"},idle:{label:"CPU IDLE",cls:"bg-amber-950/60 text-amber-300 border-amber-700/50"},completed:{label:"Selesai",cls:"bg-blue-950/70 text-blue-300 border-blue-700/60"}},s=r[t.status]||r.initial,n=t.activePid?F.getColor(t.activePid):"#475569",m=e.processes.map(u=>String(u.pid).trim().toUpperCase());e.el.innerHTML=`
      <!-- Header Player -->
      <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div class="flex items-center space-x-2">
          <div class="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
            <i data-lucide="play-circle" class="w-4 h-4"></i>
          </div>
          <div>
            <h3 class="text-sm font-bold text-white">${e.title}</h3>
            <p class="text-[11px] text-slate-400">
              ${e.result.algorithmName} • Total Durasi: <span class="font-mono text-emerald-400 font-bold tabular-nums">${i}u</span>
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
          <span class="text-[10px] font-mono px-2.5 py-0.5 rounded-full border ${s.cls}">
            ${s.label}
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
            ${[.5,1,2,4].map(u=>`
              <button data-player-speed="${u}" class="px-1.5 py-1 rounded ${e.speed===u?"bg-blue-600 text-white font-bold":"text-slate-400 hover:text-white"}">${u}x</button>
            `).join("")}
          </div>
          <select data-player-action="jump" aria-label="Lompat ke langkah" class="bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-[10px] text-slate-200 font-mono max-w-[130px] focus:outline-none focus:border-blue-500">
            ${e.snapshots.map(u=>`<option value="${u.index}" ${u.index===e.stepIndex?"selected":""}>#${u.index}: t=${u.time} (${u.activePid||u.status.toUpperCase()})</option>`).join("")}
          </select>
        </div>
      </div>

      <!-- 4-State Process Lifecycle (Belum Tiba, Ready, Running, Selesai) -->
      <div class="grid grid-cols-1 md:grid-cols-12 gap-3">
        <!-- CPU Core Slot (Running) -->
        <div class="md:col-span-4 p-3 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2">
          <div class="flex items-center justify-between text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
            <span>Running (CPU Core)</span>
            <i data-lucide="cpu" class="w-3.5 h-3.5 text-blue-400"></i>
          </div>
          ${t.activePid?`
            <div class="flex items-center justify-between p-2.5 rounded-lg border border-white/10 shadow-sm" style="background: linear-gradient(135deg, ${n}33 0%, ${n}18 100%); border-color: ${n}66;">
              <div class="flex items-center space-x-2">
                <span class="w-2.5 h-2.5 rounded-full animate-pulse" style="background-color: ${n}"></span>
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
            <span>Ready Queue (Siap pada t = ${t.time})</span>
            <span class="font-mono text-slate-300">${t.readyQueue.length} Antre</span>
          </div>
          <div class="flex flex-wrap items-center gap-2 min-h-[42px]">
            ${t.readyQueue.length>0?t.readyQueue.map((u,b)=>{const l=F.getColor(u.pid);return`
                <div class="inline-flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-[11px] font-mono">
                  <span class="text-[9px] text-slate-500">#${b+1}</span>
                  <span class="w-2 h-2 rounded-full" style="background-color: ${l}"></span>
                  <strong class="text-white">${u.pid}</strong>
                  <span class="text-slate-400">Sisa:${u.remainingTime}u</span>
                  ${u.priority!==null?`<span class="text-amber-400">P:${u.priority}</span>`:""}
                </div>
              `}).join(""):`
              <span class="text-xs text-slate-500 italic">Ready Queue kosong pada titik waktu ini.</span>
            `}
          </div>
        </div>
      </div>

      <!-- New (Belum Tiba) & Terminated (Selesai) Lifecycle Strip -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
        <div class="p-2.5 rounded-xl bg-slate-900/55 border border-slate-800 flex flex-wrap items-center gap-1.5">
          <span class="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mr-1">Belum Tiba:</span>
          ${(t.upcomingProcesses||[]).length>0?t.upcomingProcesses.map(u=>`
            <span class="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-slate-300 tabular-nums">
              ${u.pid} <span class="text-slate-500">@t=${u.arrivalTime}</span>
            </span>
          `).join(""):'<span class="text-slate-500 italic">Semua proses sudah tiba</span>'}
        </div>

        <div class="p-2.5 rounded-xl bg-slate-900/55 border border-slate-800 flex flex-wrap items-center gap-1.5">
          <span class="text-[10px] uppercase tracking-wider text-emerald-400/80 font-semibold mr-1">Selesai (${t.completedPids.length}):</span>
          ${t.completedPids.length>0?t.completedPids.map(u=>`
            <span class="px-2 py-0.5 rounded bg-emerald-950/50 border border-emerald-800/40 font-mono text-emerald-300">
              ✔ ${u}
            </span>
          `).join(""):'<span class="text-slate-500 italic">Belum ada</span>'}
        </div>
      </div>

      <!-- Remaining Burst Tracker Chips -->
      <div class="flex flex-wrap items-center gap-2 text-[10px] font-mono">
        <span class="text-slate-400 uppercase font-sans font-semibold mr-1">Sisa Burst:</span>
        ${m.map(u=>{const b=t.remainingTimes[u]??0,l=t.completedPids.includes(u)||b===0;return`
            <span class="px-2 py-0.5 rounded border tabular-nums ${t.activePid===u?"bg-blue-950/70 border-blue-500/60 text-blue-200 font-bold":l?"bg-emerald-950/40 border-emerald-800/40 text-emerald-400 line-through opacity-75":"bg-slate-800/80 border-slate-700 text-slate-300"}">
              ${u}: ${b}u
            </span>
          `}).join("")}
      </div>

      <!-- Gantt Chart Progresif -->
      <div class="pt-1">
        ${t.ganttSegments.length>0?F.renderTimelineTrack(t.ganttSegments,i,{activeIndex:t.segmentIndex,clickable:!0}):'<div class="h-16 rounded-xl border border-dashed border-slate-700/80 bg-slate-900/40 flex items-center justify-center text-xs text-slate-500">Gantt Chart akan terisi secara bertahap saat simulasi diputar (klik Play atau Langkah Berikutnya).</div>'}
      </div>

      <!-- Narasi Keputusan Langkah Aktif -->
      <div class="p-3 rounded-xl bg-blue-950/20 border border-blue-800/40 text-xs space-y-1">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="font-bold text-blue-300">${t.title}</span>
          <span class="text-[10px] font-mono text-slate-500">Klik blok Gantt atau gunakan tombol ← / → / Space</span>
        </div>
        <p class="text-slate-300 leading-relaxed text-[11px]">${t.description}</p>
      </div>
    `,this.attachPlayerListeners(e),E()},attachPlayerListeners(e){var a,i,r,s,n,m;const t=e.el;(a=t.querySelector('[data-player-action="toggle"]'))==null||a.addEventListener("click",()=>{e.isPlaying?(this.stopPlayback(e),this.renderUI(e)):this.startPlayback(e)}),(i=t.querySelector('[data-player-action="prev"]'))==null||i.addEventListener("click",()=>{this.stopPlayback(e),e.stepIndex>0&&(e.stepIndex--,this.renderUI(e))}),(r=t.querySelector('[data-player-action="next"]'))==null||r.addEventListener("click",()=>{this.stopPlayback(e),e.stepIndex<e.snapshots.length-1&&(e.stepIndex++,this.renderUI(e))}),(s=t.querySelector('[data-player-action="reset"]'))==null||s.addEventListener("click",()=>{this.stopPlayback(e),e.stepIndex=0,this.renderUI(e)}),(n=t.querySelector('[data-player-action="scrub"]'))==null||n.addEventListener("input",u=>{this.stopPlayback(e),e.stepIndex=Number(u.target.value)||0,this.renderUI(e)}),(m=t.querySelector('[data-player-action="jump"]'))==null||m.addEventListener("change",u=>{this.stopPlayback(e),e.stepIndex=Number(u.target.value)||0,this.renderUI(e)}),t.querySelectorAll("[data-player-speed]").forEach(u=>{u.addEventListener("click",()=>{e.speed=Number(u.getAttribute("data-player-speed"))||1,e.isPlaying?this.startPlayback(e):this.renderUI(e)})}),t.querySelectorAll("[data-gantt-seg-index]").forEach(u=>{u.addEventListener("click",()=>{const b=Number(u.getAttribute("data-gantt-seg-index"));!Number.isNaN(b)&&b+1<e.snapshots.length&&(this.stopPlayback(e),e.stepIndex=b+1,this.renderUI(e))})}),t.querySelectorAll("[data-player-export]").forEach(u=>{u.addEventListener("click",()=>{const b=u.getAttribute("data-player-export"),l=String(e.result.algorithm||"gantt").toLowerCase(),{svg:p,width:d,height:g}=Y.generateGanttSVG(e.result.ganttChart,e.result.totalExecutionTime,{title:`Gantt Chart — ${e.result.algorithmName}`,getColor:o=>F.getColor(o)});b==="svg"?Y.downloadSVG(`gantt-${l}.svg`,p):b==="png"&&Y.downloadPNGFromSVG(`gantt-${l}.png`,p,d,g)})})}},V={pidColors:["#3B82F6","#10B981","#F59E0B","#EC4899","#8B5CF6","#06B6D4","#F97316","#14B8A6"],getFormulaInfo(e,t,a){const i=e.processResults;if(t==="avg"){const n={waitingTime:{name:"Average Waiting Time (AWT)",symbol:"Avg WT",formula:"Σ WT / N",color:"text-amber-400",val:e.averageWaitingTime},turnaroundTime:{name:"Average Turnaround Time (ATAT)",symbol:"Avg TAT",formula:"Σ TAT / N",color:"text-emerald-400",val:e.averageTurnaroundTime},responseTime:{name:"Average Response Time (ART)",symbol:"Avg RT",formula:"Σ RT / N",color:"text-blue-400",val:e.averageResponseTime}}[a];if(!n)return null;const m=i.map(u=>u[a]);return{title:n.name,color:n.color,expression:`${n.symbol} = ${n.formula}`,substitution:`(${m.join(" + ")}) / ${i.length} = ${n.val}`,sources:[],highlightCol:a}}const r=i[Number(t)];return r?a==="turnaroundTime"?{title:`Turnaround Time (${r.pid})`,color:"text-emerald-400",expression:"TAT = CT − AT",substitution:`${r.completionTime} − ${r.arrivalTime} = ${r.turnaroundTime}`,sources:["completionTime","arrivalTime"]}:a==="waitingTime"?{title:`Waiting Time (${r.pid})`,color:"text-amber-400",expression:"WT = TAT − BT",substitution:`${r.turnaroundTime} − ${r.burstTime} = ${r.waitingTime}`,sources:["turnaroundTime","burstTime"]}:a==="responseTime"?{title:`Response Time (${r.pid})`,color:"text-purple-400",expression:"RT = First Start − AT",substitution:`${r.firstStartTime} − ${r.arrivalTime} = ${r.responseTime}`,sources:["arrivalTime"]}:null:null},render(e,t=null){const a=typeof e=="string"?document.getElementById(e):e;if(!a)return;if(!t||!t.processResults||t.processResults.length===0){this.renderPlaceholder(a);return}const i=t.processResults,r=i.some(n=>n.priority!==null&&n.priority!==void 0),s=t.systemMetrics||{};a.innerHTML=`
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
            ${i.length} Proses Selesai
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
          <span class="font-mono font-bold text-emerald-400 tabular-nums">${s.cpuUtilization??100}%</span>
        </div>
        <div class="p-2.5 rounded-lg bg-slate-900/70 border border-slate-800 flex items-center justify-between">
          <span class="text-slate-400">Throughput</span>
          <span class="font-mono font-bold text-cyan-400 tabular-nums">${s.throughput??0}/u</span>
        </div>
        <div class="p-2.5 rounded-lg bg-slate-900/70 border border-slate-800 flex items-center justify-between">
          <span class="text-slate-400">Context Switch</span>
          <span class="font-mono font-bold text-amber-400 tabular-nums">${s.contextSwitches??0}x</span>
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
              ${r?'<th class="py-2.5 px-3 text-amber-400">Priority</th>':""}
              <th class="py-2.5 px-3 text-blue-400">Completion (CT)</th>
              <th class="py-2.5 px-3 text-emerald-400">Turnaround (TAT)</th>
              <th class="py-2.5 px-3 text-amber-400">Waiting (WT)</th>
              <th class="py-2.5 px-3 text-purple-400">Response (RT)</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/60 text-slate-200 font-mono text-[11px] tabular-nums">
            ${i.map((n,m)=>{const u=this.pidColors[m%this.pidColors.length];return`
                <tr class="hover:bg-slate-800/40 transition-colors" data-result-row="${m}">
                  <td class="py-2.5 px-3 font-bold flex items-center space-x-1.5">
                    <span class="w-2 h-2 rounded-full inline-block" style="background-color: ${u}"></span>
                    <span>${n.pid}</span>
                  </td>
                  <td class="py-2.5 px-3 text-slate-300 transition-colors" data-cell-row="${m}" data-cell-col="arrivalTime">${n.arrivalTime}</td>
                  <td class="py-2.5 px-3 text-slate-300 transition-colors" data-cell-row="${m}" data-cell-col="burstTime">${n.burstTime}</td>
                  ${r?`<td class="py-2.5 px-3 text-amber-300">${n.priority??"-"}</td>`:""}
                  <td class="py-2.5 px-3 font-semibold text-blue-400 transition-colors" data-cell-row="${m}" data-cell-col="completionTime">${n.completionTime}</td>
                  <td tabindex="0" class="inspect-cell py-2.5 px-3 font-semibold text-emerald-400 cursor-help underline decoration-dotted decoration-emerald-500/50 underline-offset-4 transition-colors focus:outline-none" data-inspect-row="${m}" data-inspect-metric="turnaroundTime" data-cell-row="${m}" data-cell-col="turnaroundTime">${n.turnaroundTime}</td>
                  <td tabindex="0" class="inspect-cell py-2.5 px-3 font-semibold text-amber-400 cursor-help underline decoration-dotted decoration-amber-500/50 underline-offset-4 transition-colors focus:outline-none" data-inspect-row="${m}" data-inspect-metric="waitingTime" data-cell-row="${m}" data-cell-col="waitingTime">${n.waitingTime}</td>
                  <td tabindex="0" class="inspect-cell py-2.5 px-3 font-semibold text-purple-400 cursor-help underline decoration-dotted decoration-purple-500/50 underline-offset-4 transition-colors focus:outline-none" data-inspect-row="${m}" data-inspect-metric="responseTime" data-cell-row="${m}" data-cell-col="responseTime">${n.responseTime}</td>
                </tr>
              `}).join("")}
          </tbody>
          <tfoot>
            <tr class="bg-slate-800/50 border-t border-slate-700 font-mono text-[11px] tabular-nums">
              <td class="py-2.5 px-3 font-sans font-bold text-slate-300" colspan="${r?5:4}">Rata-rata</td>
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
    `,this.attachInspectorListeners(a,t),E()},attachInspectorListeners(e,t){const a=e.querySelector("#formula-inspector-bar"),i=e.querySelectorAll("[data-cell-row][data-cell-col]"),r=e.querySelectorAll(".inspect-cell"),s=()=>{i.forEach(u=>{u.classList.remove("ring-2","ring-inset","ring-blue-400","bg-blue-500/15","ring-white/40")})},n=(u,b,l)=>{s();const p=this.getFormulaInfo(t,u,b);!p||!a||(l&&l.classList.add("ring-2","ring-inset","ring-white/40","bg-blue-500/15"),u==="avg"&&p.highlightCol?e.querySelectorAll(`[data-cell-col="${p.highlightCol}"]`).forEach(d=>{d.classList.add("ring-2","ring-inset","ring-blue-400","bg-blue-500/15")}):p.sources.forEach(d=>{const g=e.querySelector(`[data-cell-row="${u}"][data-cell-col="${d}"]`);g&&g.classList.add("ring-2","ring-inset","ring-blue-400","bg-blue-500/15")}),a.innerHTML=`
        <div class="flex items-center space-x-2">
          <span class="px-2 py-0.5 rounded bg-blue-950 border border-blue-700/50 text-[10px] font-bold ${p.color}">${p.title}</span>
          <span class="font-mono text-[11px] text-slate-300">${p.expression}</span>
        </div>
        <div class="font-mono text-xs font-bold text-white bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-700 tabular-nums">
          ${p.substitution}
        </div>
      `)};r.forEach(u=>{const b=u.getAttribute("data-inspect-row"),l=u.getAttribute("data-inspect-metric");u.addEventListener("mouseenter",()=>n(b,l,u)),u.addEventListener("focus",()=>n(b,l,u)),u.addEventListener("click",()=>n(b,l,u))});const m=e.querySelector("#btn-export-results-csv");m&&m.addEventListener("click",()=>{const u=String(t.algorithm||"simulasi").toLowerCase();D.downloadCSV(`hasil-${u}.csv`,D.resultsToCSV(t))})},renderPlaceholder(e){const t=typeof e=="string"?document.getElementById(e):e;t&&(t.innerHTML=`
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
    `,E())}},z={render(e,t=[],a="FCFS (FIFO)",i={}){const r=typeof e=="string"?document.getElementById(e):e;if(!r)return;if(!t||t.length===0){this.renderPlaceholder(r);return}const s=i.activeFilter||"ALL",n=t.some(l=>l.type==="IDLE"),m=t.some(l=>l.type==="PREEMPT"),u=s==="ALL"?t:t.filter(l=>l.type===s),b=[{key:"ALL",label:`Semua (${t.length})`},{key:"EXECUTE",label:`Eksekusi (${t.filter(l=>l.type==="EXECUTE").length})`}];m&&b.push({key:"PREEMPT",label:`Preempt (${t.filter(l=>l.type==="PREEMPT").length})`}),n&&b.push({key:"IDLE",label:`IDLE (${t.filter(l=>l.type==="IDLE").length})`}),r.innerHTML=`
      <!-- Header Step-by-Step -->
      <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div class="flex items-center space-x-2">
          <div class="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20">
            <i data-lucide="help-circle" class="w-4 h-4"></i>
          </div>
          <div>
            <h3 class="text-sm font-bold text-white">Penjelasan Langkah-Langkah Perhitungan</h3>
            <p class="text-[11px] text-slate-400">Log Pengambilan Keputusan CPU • <span class="text-amber-400 font-semibold">${a}</span></p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-1 text-[10px]">
          ${b.map(l=>`
            <button data-step-filter="${l.key}" class="px-2 py-1 rounded-lg border font-mono transition-all ${s===l.key?"bg-amber-600/25 border-amber-500/60 text-amber-200 font-bold":"bg-slate-900 border-slate-700 text-slate-400 hover:text-white"}">${l.label}</button>
          `).join("")}
        </div>
      </div>

      <!-- Timeline Langkah-langkah -->
      <div class="space-y-3 pt-2">
        ${u.map(l=>{const p=l.type==="IDLE",d=l.type==="PREEMPT",g=l.stepNumber||t.indexOf(l)+1,o=p?"bg-slate-900/80 border-slate-700/80":d?"bg-rose-950/15 border-rose-800/40":"bg-slate-900/60 border-slate-800",T=p?"bg-slate-700 text-slate-300":d?"bg-rose-600/20 text-rose-300 border border-rose-500/40":"bg-blue-600/20 text-blue-400 border border-blue-500/30";return`
            <div 
              data-step-card="${g}"
              class="p-3.5 rounded-xl border ${o} space-y-2 transition-all ${typeof i.onSelectStep=="function"?"cursor-pointer hover:border-blue-500/50":""}"
              title="${typeof i.onSelectStep=="function"?"Klik untuk menyinkronkan ke Timeline Player":""}"
            >
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center space-x-2">
                  <span class="w-5 h-5 rounded-full ${T} flex items-center justify-center text-[10px] font-mono font-bold">
                    ${g}
                  </span>
                  <span class="text-xs font-bold text-white">${l.title}</span>
                </div>
                <div class="flex items-center space-x-1.5">
                  ${l.responseRatio!==void 0?`
                    <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-950/60 text-indigo-300 border border-indigo-700/40">
                      RR=${l.responseRatio}
                    </span>
                  `:""}
                  ${d?`
                    <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-950/60 text-rose-300 border border-rose-700/40">
                      Preempt
                    </span>
                  `:""}
                  <span class="text-[10px] font-mono px-2 py-0.5 rounded ${p?"bg-slate-800 text-slate-400":"bg-blue-950 text-blue-400 border border-blue-800/40"}">
                    t = ${l.time}${l.end!==void 0?`–${l.end}`:""}
                  </span>
                </div>
              </div>

              <p class="text-xs text-slate-300 leading-relaxed pl-7">
                ${l.description}
              </p>

              ${l.readyQueueState?`
                <div class="pl-7 text-[10px] font-mono text-slate-400">
                  Antrean Siap: <span class="text-slate-200">[${l.readyQueueState}]</span>
                </div>
              `:""}

              ${!p&&l.ct!==void 0?`
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 pl-7 pt-1 font-mono text-[11px]">
                  <div class="bg-slate-800/60 p-1.5 rounded border border-slate-700/40">
                    <span class="text-slate-400 block text-[9px] uppercase">Waktu Selesai (CT)</span>
                    <span class="text-blue-400 font-bold">${l.ct}</span>
                  </div>
                  <div class="bg-slate-800/60 p-1.5 rounded border border-slate-700/40">
                    <span class="text-slate-400 block text-[9px] uppercase">Turnaround (TAT)</span>
                    <span class="text-emerald-400 font-bold">${l.tat}</span>
                  </div>
                  <div class="bg-slate-800/60 p-1.5 rounded border border-slate-700/40">
                    <span class="text-slate-400 block text-[9px] uppercase">Waiting Time (WT)</span>
                    <span class="text-amber-400 font-bold">${l.wt}</span>
                  </div>
                  <div class="bg-slate-800/60 p-1.5 rounded border border-slate-700/40">
                    <span class="text-slate-400 block text-[9px] uppercase">Response Time (RT)</span>
                    <span class="text-purple-400 font-bold">${l.rt}</span>
                  </div>
                </div>
              `:""}
            </div>
          `}).join("")}
      </div>
    `,r.querySelectorAll("[data-step-filter]").forEach(l=>{l.addEventListener("click",()=>{const p=l.getAttribute("data-step-filter")||"ALL";this.render(r,t,a,{...i,activeFilter:p})})}),typeof i.onSelectStep=="function"&&r.querySelectorAll("[data-step-card]").forEach(l=>{l.addEventListener("click",()=>{const p=Number(l.getAttribute("data-step-card")),d=t.find((g,o)=>(g.stepNumber||o+1)===p);d&&i.onSelectStep(d)})}),E()},renderPlaceholder(e){const t=typeof e=="string"?document.getElementById(e):e;t&&(t.innerHTML=`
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
    `,E())}},H={sampleData:[{pid:"P1",arrivalTime:0,burstTime:5,priority:2},{pid:"P2",arrivalTime:1,burstTime:3,priority:1},{pid:"P3",arrivalTime:2,burstTime:4,priority:3}],pidColors:["#3B82F6","#10B981","#F59E0B","#EC4899","#8B5CF6","#06B6D4","#F97316","#14B8A6"],render(e,t){const a=typeof e=="string"?document.getElementById(e):e;if(!a)return;const i=W(t.selectedAlgorithm),r=i.requiresPriority,s=i.requiresQuantum,n=t.processes||[],m=i.name||"Simulasi";a.innerHTML=`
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
            ${n.length} Proses
          </span>
        </div>
      </div>

      <!-- Field Kondisional: Time Quantum (Hanya untuk Round Robin) -->
      <div id="quantum-field-wrapper" class="${s?"block":"hidden"} p-3.5 rounded-xl bg-blue-950/30 border border-blue-800/40 space-y-2">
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
      <div id="priority-scale-wrapper" class="${r?"block":"hidden"} p-3 rounded-xl bg-amber-950/25 border border-amber-700/40 space-y-2">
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
                ${r?'<th class="py-2.5 px-2 text-amber-400">Priority</th>':""}
                <th class="py-2.5 px-2 text-center w-10">Aksi</th>
              </tr>
            </thead>
            <tbody id="process-table-body" class="divide-y divide-slate-800/60 text-slate-200">
              ${n.map((u,b)=>this.renderRow(u,b,r,n.length)).join("")}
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

      <!-- Preset Skenario Edukatif & Sort AT -->
      <div class="flex items-center gap-2 pt-0.5">
        <select id="select-scenario-preset" aria-label="Pilih Preset Skenario Edukatif" class="flex-1 bg-slate-900/90 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-[11px] text-slate-200 focus:outline-none focus:border-blue-500">
          <option value="">-- Muat Preset Skenario Edukatif --</option>
          ${se.map(u=>`<option value="${u.id}">${u.label}</option>`).join("")}
        </select>
        <button id="btn-sort-at" type="button" class="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-[11px] font-semibold flex items-center space-x-1 transition-all shrink-0" title="Urutkan tabel berdasarkan Arrival Time (AT) menaik">
          <i data-lucide="arrow-up-narrow-wide" class="w-3.5 h-3.5 text-blue-400"></i>
          <span>Urut AT</span>
        </button>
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
        <textarea id="csv-import-textarea" rows="4" class="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-[11px] font-mono text-slate-200 focus:outline-none focus:border-cyan-500" placeholder="pid,arrival,burst${r?",priority":""}&#10;P1,0,5${r?",2":""}&#10;P2,1,3${r?",1":""}"></textarea>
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
    `,this.attachEventListeners(a,t),E()},renderRow(e,t,a,i){const r=this.pidColors[t%this.pidColors.length],s=i>1;return`
      <tr class="hover:bg-slate-800/40 transition-colors" data-row-index="${t}">
        <td class="py-2 px-3 text-center">
          <span class="w-2 h-2 rounded-full inline-block" style="background-color: ${r}"></span>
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
            class="btn-delete-proc p-1.5 rounded text-slate-500 hover:text-red-400 hover:bg-red-950/40 transition-colors ${s?"":"opacity-30 cursor-not-allowed hover:text-slate-500 hover:bg-transparent"}" 
            data-index="${t}"
            ${s?'title="Hapus proses ini"':'disabled title="Minimal 1 proses harus tersedia"'}
          >
            <i data-lucide="trash-2" class="w-3.5 h-3.5 pointer-events-none"></i>
          </button>
        </td>
      </tr>
    `},attachEventListeners(e,t){const a=this,i=()=>{if(M.saveWorkspace(t),t.simulationResult){t.isResultStale=!0;const h=e.querySelector("#process-stale-notice");h&&h.classList.remove("hidden")}},r=e.querySelector("#input-time-quantum");r&&r.addEventListener("input",h=>{t.timeQuantum=parseInt(h.target.value,10)||0,i()});const s=e.querySelector("#select-priority-order");s&&s.addEventListener("change",h=>{t.priorityOrder=h.target.value==="desc"?"desc":"asc",i()}),e.querySelectorAll(".input-proc-pid").forEach(h=>{h.addEventListener("input",f=>{const y=parseInt(f.target.getAttribute("data-index"),10);t.processes[y]&&(t.processes[y].pid=f.target.value.trim().toUpperCase(),i())})}),e.querySelectorAll(".input-proc-at").forEach(h=>{h.addEventListener("input",f=>{const y=parseInt(f.target.getAttribute("data-index"),10);t.processes[y]&&(t.processes[y].arrivalTime=f.target.value===""?"":Number(f.target.value),i())})}),e.querySelectorAll(".input-proc-bt").forEach(h=>{h.addEventListener("input",f=>{const y=parseInt(f.target.getAttribute("data-index"),10);t.processes[y]&&(t.processes[y].burstTime=f.target.value===""?"":Number(f.target.value),i())})}),e.querySelectorAll(".input-proc-priority").forEach(h=>{h.addEventListener("input",f=>{const y=parseInt(f.target.getAttribute("data-index"),10);t.processes[y]&&(t.processes[y].priority=f.target.value===""?"":Number(f.target.value),i())})}),e.querySelectorAll(".btn-delete-proc").forEach(h=>{h.addEventListener("click",f=>{const y=parseInt(h.getAttribute("data-index"),10);t.processes.length>1?(t.processes.splice(y,1),t.simulationResult&&(t.isResultStale=!0),a.render(e,t),a.clearAlert(e)):a.showAlert(e,"error",["Minimal satu proses harus tersedia dalam simulasi."])})});const n=e.querySelector("#btn-add-process");n&&n.addEventListener("click",()=>{const h=t.processes.length+1;t.processes.push({pid:`P${h}`,arrivalTime:0,burstTime:2,priority:h}),t.simulationResult&&(t.isResultStale=!0),M.saveWorkspace(t),a.render(e,t),a.clearAlert(e)});const m=e.querySelector("#btn-load-sample");m&&m.addEventListener("click",()=>{t.processes=JSON.parse(JSON.stringify(a.sampleData)),t.timeQuantum=2,t.simulationResult&&(t.isResultStale=!0),M.saveWorkspace(t),a.render(e,t),a.showAlert(e,"success",["Data contoh berhasil dimuat (P1: AT 0, BT 5; P2: AT 1, BT 3; P3: AT 2, BT 4)."])});const u=e.querySelector("#btn-reset-process");u&&u.addEventListener("click",()=>{t.processes=[{pid:"P1",arrivalTime:0,burstTime:5,priority:1}],t.timeQuantum=2,t.simulationResult=null,t.isResultStale=!1,M.saveWorkspace(t),typeof window<"u"&&window.location.hash.startsWith("#sim=")&&window.history.replaceState(null,"",window.location.pathname+window.location.search),L.destroy("gantt-chart-container"),F.renderPlaceholder("gantt-chart-container"),V.renderPlaceholder("results-table-container"),z.renderPlaceholder("step-explanation-container"),a.render(e,t),a.showAlert(e,"info",["Data proses dan hasil perhitungan lama telah direset."])});const b=e.querySelector("#btn-run-simulation");b&&b.addEventListener("click",()=>{a.handleRunSimulation(e,t)});const l=e.querySelector("#btn-random-process");l&&l.addEventListener("click",()=>{t.processes=ye(Math.max(3,Math.min(6,t.processes.length||4))),t.simulationResult&&(t.isResultStale=!0),M.saveWorkspace(t),a.render(e,t),a.showAlert(e,"info",[`Dataset acak (${t.processes.length} proses) berhasil dibuat. Klik Hitung Simulasi untuk melihat hasilnya.`])});const p=e.querySelector("#select-scenario-preset");p&&p.addEventListener("change",h=>{const f=se.find(y=>y.id===h.target.value);f&&(t.processes=JSON.parse(JSON.stringify(f.processes)),f.timeQuantum&&(t.timeQuantum=f.timeQuantum),t.simulationResult&&(t.isResultStale=!0),M.saveWorkspace(t),a.render(e,t),a.showAlert(e,"success",[`Preset "${f.label}" dimuat (${f.processes.length} proses). Rekomendasi: uji pada ${f.recommendedAlgo.toUpperCase()}.`]))});const d=e.querySelector("#csv-panel"),g=e.querySelector("#btn-toggle-csv");g&&d&&g.addEventListener("click",()=>{d.classList.toggle("hidden")});const o=e.querySelector("#btn-csv-template");o&&o.addEventListener("click",()=>{const h=W(t.selectedAlgorithm).requiresPriority;D.downloadCSV("processqueue-template.csv",D.getTemplateCSV(h))});const T=e.querySelector("#btn-csv-ai-prompt");T&&T.addEventListener("click",async()=>{var y;const h=W(t.selectedAlgorithm),f=D.buildAIPrompt(h.name,h.requiresPriority);try{(y=navigator==null?void 0:navigator.clipboard)!=null&&y.writeText?(await navigator.clipboard.writeText(f),T.textContent="Tersalin!",setTimeout(()=>{T.textContent="Salin Prompt AI"},1800)):a.showAlert(e,"info",[f])}catch{a.showAlert(e,"info",[f])}});const c=e.querySelector("#btn-csv-export-input");c&&c.addEventListener("click",()=>{const h=W(t.selectedAlgorithm).requiresPriority;D.downloadCSV("dataset-proses.csv",D.processesToCSV(t.processes,h))});const P=e.querySelector("#csv-import-textarea"),v=e.querySelector("#csv-file-input");v&&P&&v.addEventListener("change",h=>{var w;const f=(w=h.target.files)==null?void 0:w[0];if(!f)return;const y=new FileReader;y.onload=()=>{P.value=String(y.result||"")},y.readAsText(f)});const x=e.querySelector("#btn-csv-apply");x&&P&&x.addEventListener("click",()=>{const h=W(t.selectedAlgorithm).requiresPriority,f=D.parseProcessCSV(P.value,h);if(!f.ok){a.showAlert(e,"error",[f.error]);return}t.processes=f.processes,t.simulationResult&&(t.isResultStale=!0),M.saveWorkspace(t),a.render(e,t),a.showAlert(e,"success",[`Berhasil mengimpor ${f.processes.length} proses dari CSV.`])}),e.querySelectorAll(".input-proc-pid, .input-proc-at, .input-proc-bt, .input-proc-priority, #input-time-quantum").forEach(h=>{h.addEventListener("keydown",f=>{f.key==="Enter"&&(f.preventDefault(),a.handleRunSimulation(e,t))})});const k=e.querySelector("#btn-sort-at");k&&k.addEventListener("click",()=>{t.processes.sort((h,f)=>(Number(h.arrivalTime)||0)-(Number(f.arrivalTime)||0)),t.simulationResult&&(t.isResultStale=!0),M.saveWorkspace(t),a.render(e,t),a.showAlert(e,"info",["Baris proses diurutkan berdasarkan Arrival Time (AT) menaik."])});const R=e.querySelector("#btn-share-sim");R&&R.addEventListener("click",async()=>{var y;const h=M.encodeShareHash(t),f=`${window.location.origin}${window.location.pathname}${h}`;window.history.replaceState(null,"",h);try{(y=navigator==null?void 0:navigator.clipboard)!=null&&y.writeText?(await navigator.clipboard.writeText(f),a.showAlert(e,"success",["Tautan skenario simulasi berhasil disalin ke clipboard!"])):a.showAlert(e,"info",[`Tautan skenario: ${f}`])}catch{a.showAlert(e,"info",[`Tautan skenario: ${f}`])}})},renderSimulationOutput(e,t,a,i){t.simulationResult=a,t.isResultStale=!1,M.saveWorkspace(t);const r=e.querySelector("#process-stale-notice");r&&r.classList.add("hidden"),L.render("gantt-chart-container",t.processes,a,{initialStep:"end",title:"Visualisasi Gantt Chart & Pemutar Simulasi"}),V.render("results-table-container",a),z.render("step-explanation-container",a.steps,a.algorithmName,{onSelectStep:s=>{L.seekToStepMatch("gantt-chart-container",s)}}),this.showAlert(e,"success",i)},handleRunSimulation(e,t){const a=ie.validateProcesses(t.processes,t.selectedAlgorithm,t.timeQuantum);if(!a.isValid){this.showAlert(e,"error",a.errors);return}try{const i=Z(t.selectedAlgorithm,t.processes,t.timeQuantum,{priorityOrder:t.priorityOrder||"asc"}),r=[`Simulasi ${i.algorithmName} berhasil dihitung (${i.processResults.length} proses).`,`Rata-rata: WT = ${i.averageWaitingTime}u | TAT = ${i.averageTurnaroundTime}u | RT = ${i.averageResponseTime}u`,i.systemMetrics?`Utilitas CPU: ${i.systemMetrics.cpuUtilization}% | Context Switch: ${i.systemMetrics.contextSwitches}x | Throughput: ${i.systemMetrics.throughput}/u`:"Hasil visualisasi Gantt Chart, tabel metrik, dan log langkah telah diperbarui."];this.renderSimulationOutput(e,t,i,r)}catch(i){const r=t.processes.length,s=t.selectedAlgorithm.toUpperCase();this.showAlert(e,"error",[`Gagal menjalankan simulasi [${s}] untuk ${r} proses: ${i.message}`])}},showAlert(e,t,a=[]){const i=e.querySelector("#process-alert-container");if(!i)return;if(a.length===0){i.innerHTML="";return}const r={error:{bg:"bg-red-950/40 border-red-800/60 text-red-300",icon:"alert-circle",title:"Input Tidak Valid"},success:{bg:"bg-emerald-950/40 border-emerald-800/60 text-emerald-300",icon:"check-circle-2",title:"Siap Disimulasikan"},info:{bg:"bg-blue-950/40 border-blue-800/60 text-blue-300",icon:"info",title:"Informasi"}},s=r[t]||r.info;i.innerHTML=`
      <div class="p-3 rounded-xl border ${s.bg} text-xs space-y-1.5 fade-in">
        <div class="flex items-center space-x-1.5 font-bold">
          <i data-lucide="${s.icon}" class="w-4 h-4 shrink-0"></i>
          <span>${s.title}</span>
        </div>
        <ul class="list-disc list-inside space-y-1 pl-1 text-[11px] leading-relaxed">
          ${a.map(n=>`<li>${n}</li>`).join("")}
        </ul>
      </div>
    `,E()},clearAlert(e){const t=e.querySelector("#process-alert-container");t&&(t.innerHTML="")}},Pe={chartInstances:{},defaultBenchmarkData:[{pid:"P1",arrivalTime:0,burstTime:6,priority:3},{pid:"P2",arrivalTime:1,burstTime:4,priority:1},{pid:"P3",arrivalTime:2,burstTime:2,priority:2},{pid:"P4",arrivalTime:3,burstTime:5,priority:4}],runAllBenchmarks(e,t=2,a={}){const i=a.priorityOrder==="desc"?"desc":"asc";return K.map(r=>({key:r.key,name:r.requiresQuantum?`Round Robin (q=${t})`:r.name,shortName:r.shortName,type:r.type,special:r.requiresQuantum?`Time Quantum = ${t}`:r.requiresPriority?i==="desc"?"Prioritas (Besar=Tinggi)":"Prioritas (Kecil=Tinggi)":r.special,result:r.run(e,t,{priorityOrder:i})}))},analyzeQuantumSensitivity(e,t=8){var s;const a=Math.max(1,...e.map(n=>Number(n.burstTime)||1)),i=Math.min(10,Math.max(6,Math.min(t,a+1))),r=[];for(let n=1;n<=i;n++){const m=Z("round-robin",e,n);r.push({quantum:n,awt:m.averageWaitingTime,atat:m.averageTurnaroundTime,art:m.averageResponseTime,contextSwitches:((s=m.systemMetrics)==null?void 0:s.contextSwitches)??0})}return r},render(e,t,a={}){const i=typeof e=="string"?document.getElementById(e):e;if(!i)return;let r=t.processes;(!r||r.length===0)&&(r=this.defaultBenchmarkData,t.processes=JSON.parse(JSON.stringify(this.defaultBenchmarkData)));const s=t.timeQuantum??2,n=ie.validateProcesses(r,"priority",s),m=Number(s);if((!Number.isInteger(m)||m<=0)&&(n.isValid=!1,n.errors.push("Time Quantum Round Robin harus berupa bilangan bulat positif (> 0).")),!n.isValid){Object.values(this.chartInstances).forEach(x=>{x&&typeof x.destroy=="function"&&x.destroy()}),this.chartInstances={},i.innerHTML=`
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
            ${n.errors.map(x=>`<li>${x}</li>`).join("")}
          </ul>
        </div>
      `,this.attachEventListeners(i,t,a),E();return}const u=Math.max(1,parseInt(s,10)||2),b=t.priorityOrder==="desc"?"desc":"asc",l=this.runAllBenchmarks(r,u,{priorityOrder:b}),p=Math.min(...l.map(x=>x.result.averageWaitingTime)),d=Math.min(...l.map(x=>x.result.averageTurnaroundTime)),g=Math.min(...l.map(x=>x.result.averageResponseTime)),o=l.filter(x=>x.result.averageWaitingTime===p).map(x=>x.name).join(", "),T=l.filter(x=>x.result.averageTurnaroundTime===d).map(x=>x.name).join(", "),c=l.filter(x=>x.result.averageResponseTime===g).map(x=>x.name).join(", "),P=this.analyzeQuantumSensitivity(r,Math.max(8,u)),v=P.reduce((x,k)=>k.awt<x.awt?k:x,P[0]);i.innerHTML=`
      <!-- Header Section -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div class="flex items-center space-x-2">
            <span class="px-2.5 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-[11px] font-semibold uppercase">
              Benchmarking Engine
            </span>
            <span class="text-xs text-slate-400">• ${l.length} Algoritma Unik</span>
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
            ${r.map(x=>`
              <span class="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-xs font-mono text-slate-200">
                <strong class="text-blue-400">${x.pid}</strong>
                <span class="text-slate-400 text-[11px]">(AT:${x.arrivalTime}, BT:${x.burstTime}, Prio:${x.priority??1})</span>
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
              value="${u}" 
              class="w-14 bg-slate-900 border border-slate-600 rounded px-2 py-1 text-xs text-white font-mono text-center focus:outline-none focus:border-blue-500"
            >
            <button id="btn-update-tq" class="px-2 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs font-medium">Update</button>
          </div>

          <div class="flex items-center space-x-2 bg-slate-800/80 p-2 rounded-xl border border-slate-700">
            <label for="compare-priority-order" class="text-xs font-semibold text-amber-300">Prioritas:</label>
            <select id="compare-priority-order" class="bg-slate-900 border border-slate-600 rounded px-2 py-1 text-xs text-amber-200 focus:outline-none focus:border-amber-400">
              <option value="asc" ${b==="asc"?"selected":""}>Kecil = Tinggi</option>
              <option value="desc" ${b==="desc"?"selected":""}>Besar = Tinggi</option>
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
            <h4 class="text-base font-extrabold text-white group-hover:text-amber-400 transition-colors">${o}</h4>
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
            <h4 class="text-base font-extrabold text-white group-hover:text-emerald-400 transition-colors">${T}</h4>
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
            <h4 class="text-base font-extrabold text-white group-hover:text-blue-400 transition-colors">${c}</h4>
            <p class="text-xs text-slate-400">Rata-rata Response Time: <strong class="text-blue-400 font-mono text-sm">${g}</strong> unit waktu</p>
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
            <span>Tabel Perbandingan ${l.length} Algoritma</span>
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
              ${l.map(x=>{var y;const k=x.result.averageWaitingTime===p,R=x.result.averageTurnaroundTime===d,h=x.result.averageResponseTime===g,f=((y=x.result.systemMetrics)==null?void 0:y.contextSwitches)??0;return`
                  <tr class="hover:bg-slate-800/40 transition-colors">
                    <td class="py-3 px-4 font-bold text-white flex items-center space-x-2">
                      <span>${x.name}</span>
                    </td>
                    <td class="py-3 px-3">
                      <span class="badge-pill ${x.type==="Preemptive"?"bg-blue-950 text-blue-400 border border-blue-800/40":"bg-slate-800 text-slate-400 border border-slate-700/60"} text-[10px]">
                        ${x.type}
                      </span>
                    </td>
                    <td class="py-3 px-3 text-slate-400 text-[11px]">${x.special}</td>
                    <td class="py-3 px-3 font-mono text-center ${k?"text-amber-400 font-bold bg-amber-500/10 rounded-lg":"text-slate-300"}">
                      <span>${x.result.averageWaitingTime}</span>
                      ${k?'<span class="text-[9px] ml-1 bg-amber-500/20 text-amber-300 px-1 py-0.5 rounded font-sans">Terbaik</span>':""}
                    </td>
                    <td class="py-3 px-3 font-mono text-center ${R?"text-emerald-400 font-bold bg-emerald-500/10 rounded-lg":"text-slate-300"}">
                      <span>${x.result.averageTurnaroundTime}</span>
                      ${R?'<span class="text-[9px] ml-1 bg-emerald-500/20 text-emerald-300 px-1 py-0.5 rounded font-sans">Terbaik</span>':""}
                    </td>
                    <td class="py-3 px-3 font-mono text-center ${h?"text-blue-400 font-bold bg-blue-500/10 rounded-lg":"text-slate-300"}">
                      <span>${x.result.averageResponseTime}</span>
                      ${h?'<span class="text-[9px] ml-1 bg-blue-500/20 text-blue-300 px-1 py-0.5 rounded font-sans">Terbaik</span>':""}
                    </td>
                    <td class="py-3 px-3 font-mono text-center text-cyan-300">${f}x</td>
                    <td class="py-3 px-3 font-mono text-center text-slate-400">${x.result.totalExecutionTime}u</td>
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
              <span>Perbandingan Visual Gantt Chart (${l.length} Algoritma)</span>
            </h3>
            <p class="text-[11px] text-slate-400">Bandingkan pola eksekusi, preemption, dan celah IDLE antaralgoritma secara langsung</p>
          </div>
          <span class="text-[10px] text-slate-400 font-mono">Klik algoritma untuk membuka di Simulator</span>
        </div>

        <div class="space-y-4">
          ${l.map(x=>{var R;const k=((R=x.result.systemMetrics)==null?void 0:R.contextSwitches)??0;return`
              <div class="p-3.5 rounded-xl bg-slate-900/55 border border-slate-800 space-y-2">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="flex items-center space-x-2">
                    <button data-algo="${x.key}" class="text-xs font-bold text-white hover:text-blue-400 transition-colors flex items-center space-x-1.5">
                      <span>${x.name}</span>
                      <i data-lucide="arrow-up-right" class="w-3.5 h-3.5 text-slate-400"></i>
                    </button>
                    <span class="badge-pill ${x.type==="Preemptive"?"bg-blue-950 text-blue-400 border border-blue-800/40":"bg-slate-800 text-slate-400 border border-slate-700/60"} text-[10px]">
                      ${x.type}
                    </span>
                  </div>
                  <div class="flex flex-wrap items-center gap-2 text-[10px] font-mono tabular-nums">
                    <span class="px-2 py-0.5 rounded bg-amber-950/40 border border-amber-800/40 text-amber-300">AWT: ${x.result.averageWaitingTime}u</span>
                    <span class="px-2 py-0.5 rounded bg-emerald-950/40 border border-emerald-800/40 text-emerald-300">ATAT: ${x.result.averageTurnaroundTime}u</span>
                    <span class="px-2 py-0.5 rounded bg-cyan-950/40 border border-cyan-800/40 text-cyan-300">CS: ${k}x</span>
                  </div>
                </div>
                ${F.renderTimelineTrack(x.result.ganttChart,x.result.totalExecutionTime)}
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
                Menunjukkan trade-off antara Avg WT, Avg RT, dan jumlah Context Switch untuk q = 1 s.d. ${P.length}
              </p>
            </div>
            <span class="text-[11px] font-mono bg-cyan-950/60 border border-cyan-800/50 text-cyan-300 px-2.5 py-1 rounded-lg">
              AWT Terendah pada q=${v.quantum} (${v.awt}u)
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
                  ${P.map(x=>`
                    <tr class="${x.quantum===u?"bg-blue-600/15 font-bold":"hover:bg-slate-800/40"}">
                      <td class="py-1.5 px-2.5 text-white">q=${x.quantum}${x.quantum===u?" ★":""}</td>
                      <td class="py-1.5 px-2.5 text-amber-300">${x.awt}</td>
                      <td class="py-1.5 px-2.5 text-emerald-300">${x.atat}</td>
                      <td class="py-1.5 px-2.5 text-blue-300">${x.art}</td>
                      <td class="py-1.5 px-2.5 text-cyan-300">${x.contextSwitches}x</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    `,this.attachEventListeners(i,t,a),this.renderCharts(l,P),E()},renderCharts(e,t=[]){if(typeof Chart>"u"){console.warn("Library Chart.js tidak ditemukan, grafik dilewati.");return}Object.values(this.chartInstances).forEach(g=>{g&&typeof g.destroy=="function"&&g.destroy()}),this.chartInstances={};const a=e.map(g=>g.name),i=e.map(g=>g.result.averageWaitingTime),r=e.map(g=>g.result.averageTurnaroundTime),s=e.map(g=>g.result.averageResponseTime),n={responsive:!0,maintainAspectRatio:!1,plugins:{legend:{labels:{color:"#94A3B8",font:{family:"Poppins",size:11}}},tooltip:{backgroundColor:"#1E293B",titleColor:"#F8FAFC",bodyColor:"#94A3B8",borderColor:"#334155",borderWidth:1,padding:10}},scales:{x:{grid:{color:"rgba(51, 65, 85, 0.4)"},ticks:{color:"#94A3B8",font:{family:"Poppins",size:10}}},y:{beginAtZero:!0,grid:{color:"rgba(51, 65, 85, 0.4)"},ticks:{color:"#94A3B8",font:{family:"Poppins",size:10}}}}},m=document.getElementById("consolidated-comparison-chart");m&&(this.chartInstances.consolidated=new Chart(m,{type:"bar",data:{labels:a,datasets:[{label:"Avg Waiting Time (AWT)",data:i,backgroundColor:"rgba(245, 158, 11, 0.75)",borderColor:"#F59E0B",borderWidth:1.5,borderRadius:6},{label:"Avg Turnaround Time (ATAT)",data:r,backgroundColor:"rgba(16, 185, 129, 0.75)",borderColor:"#10B981",borderWidth:1.5,borderRadius:6},{label:"Avg Response Time (ART)",data:s,backgroundColor:"rgba(59, 130, 246, 0.75)",borderColor:"#3B82F6",borderWidth:1.5,borderRadius:6}]},options:n}));const u=e.map(g=>g.shortName||g.name),b=document.getElementById("chart-awt");b&&(this.chartInstances.awt=new Chart(b,{type:"bar",data:{labels:u,datasets:[{label:"AWT",data:i,backgroundColor:"#F59E0BDD",borderRadius:6}]},options:{...n,plugins:{...n.plugins,legend:{display:!1}}}}));const l=document.getElementById("chart-atat");l&&(this.chartInstances.atat=new Chart(l,{type:"bar",data:{labels:u,datasets:[{label:"ATAT",data:r,backgroundColor:"#10B981DD",borderRadius:6}]},options:{...n,plugins:{...n.plugins,legend:{display:!1}}}}));const p=document.getElementById("chart-art");p&&(this.chartInstances.art=new Chart(p,{type:"bar",data:{labels:u,datasets:[{label:"ART",data:s,backgroundColor:"#3B82F6DD",borderRadius:6}]},options:{...n,plugins:{...n.plugins,legend:{display:!1}}}}));const d=document.getElementById("chart-quantum-sensitivity");d&&t.length>0&&(this.chartInstances.quantum=new Chart(d,{type:"line",data:{labels:t.map(g=>`q=${g.quantum}`),datasets:[{label:"Avg WT",data:t.map(g=>g.awt),borderColor:"#F59E0B",backgroundColor:"rgba(245, 158, 11, 0.2)",tension:.25},{label:"Avg RT",data:t.map(g=>g.art),borderColor:"#3B82F6",backgroundColor:"rgba(59, 130, 246, 0.2)",tension:.25},{label:"Context Switches",data:t.map(g=>g.contextSwitches),borderColor:"#06B6D4",backgroundColor:"rgba(6, 182, 212, 0.2)",borderDash:[4,4],tension:.25}]},options:n}))},attachEventListeners(e,t,a={}){const i=this,r=e.querySelector("#btn-compare-edit-data");r&&r.addEventListener("click",()=>{typeof a.onEditData=="function"&&a.onEditData()});const s=e.querySelector("#btn-compare-re-run");s&&s.addEventListener("click",()=>{i.render(e,t,a)});const n=e.querySelector("#btn-update-tq"),m=e.querySelector("#compare-input-tq");n&&m&&n.addEventListener("click",()=>{const l=parseInt(m.value,10);!isNaN(l)&&l>0&&(t.timeQuantum=l,i.render(e,t,a))});const u=e.querySelector("#compare-priority-order");u&&u.addEventListener("change",l=>{t.priorityOrder=l.target.value==="desc"?"desc":"asc",i.render(e,t,a)});const b=e.querySelector("#btn-export-comparison-png");b&&b.addEventListener("click",()=>{const l=e.querySelector("#consolidated-comparison-chart");Y.downloadCanvasPNG("comparison-chart.png",l)})}};function Q(e,t,a,i,r=2){const s=Z(e,t,r);return{description:a,processes:t,timeQuantum:r,steps:i,ganttChart:s.ganttChart.map(n=>({...n,color:F.getColor(n.pid)})),totalTime:s.totalExecutionTime,results:s.processResults.map(n=>({pid:n.pid,at:n.arrivalTime,bt:n.burstTime,priority:n.priority,firstStart:n.firstStartTime,ct:n.completionTime,tat:n.turnaroundTime,tatCalc:`${n.completionTime} − ${n.arrivalTime} = ${n.turnaroundTime}`,wt:n.waitingTime,wtCalc:`${n.turnaroundTime} − ${n.burstTime} = ${n.waitingTime}`,rt:n.responseTime,rtCalc:`${n.firstStartTime} − ${n.arrivalTime} = ${n.responseTime}`})),averages:{awt:s.averageWaitingTime,awtFormula:`(${s.processResults.map(n=>n.waitingTime).join(" + ")}) / ${s.processResults.length} = ${s.averageWaitingTime}`,atat:s.averageTurnaroundTime,atatFormula:`(${s.processResults.map(n=>n.turnaroundTime).join(" + ")}) / ${s.processResults.length} = ${s.averageTurnaroundTime}`,art:s.averageResponseTime,artFormula:`(${s.processResults.map(n=>n.responseTime).join(" + ")}) / ${s.processResults.length} = ${s.averageResponseTime}`}}}const ne={modules:[{id:"basics",code:"A",title:"Dasar CPU Scheduling",subtitle:"Konsep fundamental penjadwalan prosesor",badge:"Konsep Dasar",accentColor:"blue",isImplemented:!0,phaseLabel:"Tersedia",algorithmKey:"fcfs",estimatedMinutes:8,topics:["Pengertian CPU Scheduling","Tujuan & Fungsi CPU Scheduling","Process, CPU Burst, dan I/O Burst","Ready Queue & Dispatcher","Perbedaan Preemptive & Non-Preemptive"],content:{definition:"CPU Scheduling adalah mekanisme sistem operasi untuk menentukan proses mana di dalam Ready Queue yang berhak menggunakan CPU saat CPU tersedia. Tujuannya memaksimalkan utilisasi prosesor, menjaga keadilan antarproses, dan meminimalkan waktu tunggu maupun waktu respons.",howItWorks:["Setiap proses yang siap dieksekusi namun belum memperoleh CPU berada di antrean Ready Queue.","Eksekusi program umumnya terdiri dari siklus bergantian antara CPU Burst (komputasi di CPU) dan I/O Burst (menunggu perangkat I/O).","Short-term Scheduler (CPU Scheduler) memilih satu proses dari Ready Queue berdasarkan kebijakan algoritma tertentu.","Dispatcher menyerahkan kendali CPU kepada proses terpilih dengan melakukan context switch, mengubah mode ke user mode, dan melompat ke instruksi program.","Pada penjadwalan Non-Preemptive, proses memegang CPU hingga selesai atau memblokir diri; pada Preemptive, proses dapat disela oleh scheduler di tengah eksekusi."],characteristics:[{label:"Tujuan Utama",value:"CPU Utilization tinggi, Throughput maksimal, WT/TAT/RT minimal"},{label:"Komponen Kunci",value:"Ready Queue, Scheduler, dan Dispatcher (Context Switch)"},{label:"Non-Preemptive",value:"Proses berjalan sampai tuntas/menunggu I/O tanpa interupsi paksa"},{label:"Preemptive",value:"CPU dapat diambil alih jika proses lebih penting/singkat tiba atau quantum habis"}],formulas:[{name:"CPU Utilization",formula:"CPU Util = (Total Busy Time / Total Execution Time) × 100%",note:"Mengukur persentase waktu CPU benar-benar bekerja dibanding waktu total (termasuk IDLE)."},{name:"Throughput",formula:"Throughput = Jumlah Proses Selesai / Total Execution Time",note:"Jumlah rata-rata proses yang berhasil diselesaikan per satuan waktu."}],exampleCase:null,pros:["Pemahaman konsep Preemptive vs Non-Preemptive mencegah kesalahan interpretasi di semua algoritma.","Menyadari biaya context switch membantu memilih Time Quantum yang seimbang pada sistem nyata."],cons:["Terlalu sering melakukan preemption meningkatkan overhead context switch sehingga waktu efektif CPU berkurang."],commonMistakes:["Mengira proses yang belum tiba (AT > currentTime) sudah boleh dimasukkan ke Ready Queue.","Melupakan kondisi CPU IDLE ketika seluruh proses sebelumnya sudah selesai tetapi proses berikutnya belum tiba."],simulatorPreset:{algorithm:"fcfs",timeQuantum:2,processes:[{pid:"P1",arrivalTime:0,burstTime:5,priority:2},{pid:"P2",arrivalTime:1,burstTime:3,priority:1},{pid:"P3",arrivalTime:2,burstTime:4,priority:3}]}}},{id:"metrics",code:"B",title:"Parameter dan Metrik",subtitle:"Variabel waktu dan rumus evaluasi performa",badge:"Rumus & Metrik",accentColor:"emerald",isImplemented:!0,phaseLabel:"Tersedia",algorithmKey:"round-robin",estimatedMinutes:8,topics:["Arrival Time (AT) & Burst Time (BT)","Completion Time (CT)","Turnaround Time (TAT = CT - AT)","Waiting Time (WT = TAT - BT)","Response Time (RT = First Start - AT)"],content:{definition:"Untuk mengevaluasi dan membandingkan kualitas algoritma CPU Scheduling secara objektif, sistem operasi menggunakan empat metrik waktu utama per proses (CT, TAT, WT, RT) beserta nilai rata-ratanya serta metrik sistem seperti CPU Utilization dan Context Switches.",howItWorks:["Arrival Time (AT) adalah waktu saat proses pertama kali masuk ke Ready Queue.","Burst Time (BT) adalah total durasi CPU yang dibutuhkan proses hingga tuntas.","Completion Time (CT) dibaca dari batas kanan blok terakhir proses tersebut pada Gantt Chart.","Turnaround Time (TAT = CT − AT) menghitung total waktu proses sejak datang hingga selesai (menunggu + eksekusi).","Waiting Time (WT = TAT − BT) adalah akumulasi waktu proses mengantre tanpa dieksekusi CPU.","Response Time (RT = First Start − AT) mengukur jeda dari kedatangan hingga pertama kali disentuh CPU — krusial pada algoritma preemptive seperti Round Robin dan SRTF."],characteristics:[{label:"Non-Preemptive",value:"Nilai RT selalu sama dengan WT karena proses tidak pernah dijeda"},{label:"Preemptive",value:"RT bisa jauh lebih kecil dari WT (contoh pada Round Robin & SRTF)"},{label:"Verifikasi Cepat",value:"Total Burst Time + Total IDLE selalu sama dengan Makespan (CT akhir)"},{label:"Standar Evaluasi",value:"Semakin kecil Avg WT, Avg TAT, dan Avg RT, semakin responsif/efisien"}],formulas:[{name:"Turnaround Time (TAT)",formula:"TAT = CT − AT",note:"Selisih waktu selesai terhadap waktu tiba."},{name:"Waiting Time (WT)",formula:"WT = TAT − BT",note:"Selalu bernilai >= 0."},{name:"Response Time (RT)",formula:"RT = First Start − AT",note:"Jangan gunakan (CT − BT) − AT pada algoritma preemptive!"},{name:"Rata-rata Metrik",formula:"Avg = (Σ Nilai Proses) / N",note:"Dibulatkan hingga 2 angka di belakang koma."}],exampleCase:Q("round-robin",[{pid:"P1",arrivalTime:0,burstTime:5,priority:2},{pid:"P2",arrivalTime:1,burstTime:3,priority:1},{pid:"P3",arrivalTime:2,burstTime:4,priority:3}],"Perhatikan pada contoh Round Robin (q=2) berikut bahwa nilai Waiting Time dan Response Time berbeda karena proses mengalami preemption:",[{time:0,title:"t = 0: P1 Mulai (First Start P1 = 0)",readyQueue:["P1"],detail:"P1 mendapat CPU pertama kali di t=0, sehingga RT(P1) = 0 − 0 = 0."},{time:2,title:"t = 2: P2 Mulai (First Start P2 = 2)",readyQueue:["P2","P3","P1"],detail:"P2 pertama kali berjalan di t=2 (RT=1), meski nanti sempat dijeda dan baru selesai di t=9 (WT=5)."},{time:4,title:"t = 4: P3 Mulai (First Start P3 = 4)",readyQueue:["P3","P1","P2"],detail:"P3 pertama kali berjalan di t=4 (RT=2) dan selesai tuntas di t=11 (WT=5)."}],2),pros:["Memahami perbedaan WT dan RT mencegah kekeliruan fatal saat menghitung soal Round Robin dan SRTF."],cons:["Mengoptimalkan satu metrik (misal Avg WT dengan SJF) bisa mengorbankan keadilan atau Response Time proses panjang."],commonMistakes:["Menghitung Response Time dengan rumus (CT − BT) − AT pada soal Preemptive — rumus itu hanya valid untuk Non-Preemptive.","Lupa mengurangi Arrival Time saat menghitung TAT."],simulatorPreset:{algorithm:"round-robin",timeQuantum:2,processes:[{pid:"P1",arrivalTime:0,burstTime:5,priority:2},{pid:"P2",arrivalTime:1,burstTime:3,priority:1},{pid:"P3",arrivalTime:2,burstTime:4,priority:3}]}}},{id:"fcfs",code:"C",title:"FCFS / FIFO Scheduling",subtitle:"First-Come, First-Served (First-In, First-Out)",badge:"Non-Preemptive",accentColor:"blue",isImplemented:!0,phaseLabel:"Tersedia",algorithmKey:"fcfs",estimatedMinutes:10,topics:["Pengertian & Prinsip Antrean FIFO","Aturan Tie-Breaker & Penanganan CPU IDLE","Rumus CT, TAT, WT, RT","Contoh Soal Lengkap & Gantt Chart","Convoy Effect, Kelebihan, Kekurangan & Kesalahan Umum"],content:{definition:"First-Come, First-Served (FCFS), atau First-In, First-Out (FIFO), mengalokasikan CPU berdasarkan urutan waktu kedatangan di Ready Queue. Proses yang tiba lebih awal dieksekusi lebih dahulu hingga selesai tanpa interupsi.",howItWorks:["Urutkan proses berdasarkan Arrival Time (AT) dari terkecil ke terbesar. Jika AT sama, gunakan urutan input awal sebagai tie-breaker.","Jika waktu saat ini lebih kecil dari AT proses berikutnya saat Ready Queue kosong, CPU masuk kondisi IDLE hingga proses tersebut tiba.","Proses terpilih dieksekusi secara Non-Preemptive selama penuh Burst Time-nya hingga tuntas."],characteristics:[{label:"Sifat Eksekusi",value:"Non-Preemptive (berjalan hingga selesai tanpa interupsi)"},{label:"Struktur Antrean",value:"FIFO Queue (First-In, First-Out)"},{label:"Kriteria Pemilihan",value:"Arrival Time (AT) terkecil"},{label:"Risiko Starvation",value:"Tidak ada (setiap proses pasti mendapat giliran)"}],formulas:[{name:"Completion Time (CT)",formula:"CT = Waktu Mulai + BT",note:"Titik selesai proses di Gantt Chart."},{name:"Turnaround Time (TAT)",formula:"TAT = CT − AT",note:"Total waktu di dalam sistem."},{name:"Waiting Time (WT)",formula:"WT = TAT − BT",note:"Pada FCFS sama dengan Waktu Mulai − AT."},{name:"Response Time (RT)",formula:"RT = First Start − AT",note:"Pada FCFS selalu identik dengan WT."}],exampleCase:Q("fcfs",[{pid:"P1",arrivalTime:0,burstTime:5,priority:2},{pid:"P2",arrivalTime:1,burstTime:3,priority:1},{pid:"P3",arrivalTime:2,burstTime:4,priority:3}],"Diketahui 3 proses berikut dengan penjadwalan FCFS (FIFO):",[{time:0,title:"t = 0: Memilih P1",readyQueue:["P1"],detail:"Hanya P1 yang sudah tiba pada t=0, berjalan penuh selama 5u hingga t=5."},{time:5,title:"t = 5: Memilih P2",readyQueue:["P2","P3"],detail:"P2 (AT=1) tiba lebih dulu dibanding P3 (AT=2), sehingga dieksekusi t=5..8."},{time:8,title:"t = 8: Memilih P3",readyQueue:["P3"],detail:"P3 dijalankan terakhir dari t=8 hingga selesai pada t=12."}]),pros:["Sangat mudah diimplementasikan menggunakan struktur antrean FIFO.","Overhead rendah karena tidak ada context switch di tengah eksekusi.","Bebas dari starvation."],cons:["Rentan Convoy Effect: proses pendek tertahan lama di belakang proses berdurasi besar.","Average Waiting Time sering tidak optimal."],commonMistakes:["Lupa mengurutkan proses berdasarkan AT terlebih dahulu saat AT tidak berurutan di tabel soal.","Memulai dari t=0 padahal proses pertama baru tiba pada AT > 0 (melewatkan blok IDLE)."],simulatorPreset:{algorithm:"fcfs",timeQuantum:2,processes:[{pid:"P1",arrivalTime:0,burstTime:5,priority:2},{pid:"P2",arrivalTime:1,burstTime:3,priority:1},{pid:"P3",arrivalTime:2,burstTime:4,priority:3}]}}},{id:"sjf",code:"D",title:"SJF & SRTF Scheduling",subtitle:"Shortest Job First (Non-Preemptive & Preemptive/SRTF)",badge:"NP & Preemptive",accentColor:"emerald",isImplemented:!0,phaseLabel:"Tersedia",algorithmKey:"srtf",estimatedMinutes:12,topics:["Prinsip Shortest Job First (Non-Preemptive)","Shortest Remaining Time First (SRTF / Preemptive)","Aturan Tie-Breaker Saat Burst Sama","Perbandingan Hasil SJF vs SRTF","Risiko Starvation pada Proses Panjang"],content:{definition:"Shortest Job First (SJF) memilih proses dengan kebutuhan CPU tersingkat di antara proses yang sudah tiba di Ready Queue. Varian Non-Preemptive menjalankan proses hingga tuntas, sedangkan varian Preemptive (SRTF) mengevaluasi ulang setiap ada kedatangan proses baru dan menyela jika sisa waktu pendatang lebih kecil.",howItWorks:["Kumpulkan seluruh proses yang sudah tiba (AT <= currentTime) ke Ready Queue.","SJF Non-Preemptive memilih proses dengan Burst Time (BT) terkecil saat CPU bebas dan mengeksekusinya sampai selesai.","SJF Preemptive (SRTF) membandingkan sisa waktu proses berjalan dengan BT proses yang baru tiba; preemption terjadi hanya jika sisa waktu pendatang STRICTLY lebih kecil.","Jika terjadi nilai BT/sisa sama, tie-breaker menggunakan Arrival Time terkecil lalu urutan input."],characteristics:[{label:"Optimasi",value:"Menghasilkan Average Waiting Time minimum secara teoritis"},{label:"SJF (NP)",value:"Tidak menyela proses yang sedang berjalan"},{label:"SRTF (P)",value:"Dapat mempreempt proses berjalan saat proses lebih pendek tiba"},{label:"Risiko",value:"Starvation pada proses ber-BT besar jika proses pendek terus datang"}],formulas:[{name:"Kriteria SJF (NP)",formula:"min(Burst Time) untuk AT <= t",note:"Dievaluasi setiap CPU selesai mengeksekusi proses."},{name:"Kriteria SRTF (P)",formula:"min(Remaining Time) pada setiap event",note:"Preempt jika Remaining(baru) < Remaining(aktif)."}],exampleCase:Q("srtf",[{pid:"P1",arrivalTime:0,burstTime:8,priority:3},{pid:"P2",arrivalTime:1,burstTime:4,priority:2},{pid:"P3",arrivalTime:2,burstTime:9,priority:4},{pid:"P4",arrivalTime:3,burstTime:5,priority:1}],"Contoh klasik SRTF (Preemptive) — perhatikan bagaimana P2 menyela P1 pada t=1:",[{time:0,title:"t = 0: P1 Mulai",readyQueue:["P1"],detail:"Hanya P1 tersedia (BT=8). P1 berjalan dari t=0 sampai t=1 saat P2 tiba."},{time:1,title:"t = 1: P2 Menyela P1",readyQueue:["P2(4)","P1(7)"],detail:"Sisa BT P1 = 7, sedangkan P2 baru tiba dengan BT = 4 (< 7). CPU beralih ke P2 hingga selesai di t=5."},{time:5,title:"t = 5: P4 Dipilih",readyQueue:["P4(5)","P1(7)","P3(9)"],detail:"P4 memiliki sisa terkecil (5), berjalan t=5..10. Lalu P1 (7) di t=10..17, dan P3 (9) di t=17..26."}]),pros:["Average Waiting Time dan Average Turnaround Time paling rendah dibanding FCFS maupun RR.","SRTF merespons proses pendek dengan sangat cepat."],cons:["Burst Time di sistem nyata sulit diketahui secara pasti sebelum proses selesai.","Proses berdurasi panjang berisiko mengalami starvation."],commonMistakes:["Memilih proses dengan BT terpendek padahal proses tersebut belum tiba pada waktu t saat keputusan diambil.","Melakukan preemption di SRTF padahal sisa BT pendatang sama besar (seharusnya hanya jika strictly lebih kecil)."],simulatorPreset:{algorithm:"srtf",timeQuantum:2,processes:[{pid:"P1",arrivalTime:0,burstTime:8,priority:3},{pid:"P2",arrivalTime:1,burstTime:4,priority:2},{pid:"P3",arrivalTime:2,burstTime:9,priority:4},{pid:"P4",arrivalTime:3,burstTime:5,priority:1}]}}},{id:"priority",code:"E",title:"Priority Scheduling",subtitle:"Penjadwalan Prioritas (Non-Preemptive & Preemptive)",badge:"NP & Preemptive",accentColor:"amber",isImplemented:!0,phaseLabel:"Tersedia",algorithmKey:"priority-preemptive",estimatedMinutes:10,topics:["Pengertian & Konvensi Nilai Priority","Non-Preemptive vs Preemptive Priority","Contoh Perhitungan Lengkap","Masalah Starvation & Solusi Aging","Kelebihan & Kekurangan"],content:{definition:"Priority Scheduling mengalokasikan CPU kepada proses yang memiliki tingkat kepentingan tertinggi. Dalam konvensi standar aplikasi ini (dan banyak buku teks OS), angka prioritas yang lebih kecil menunjukkan prioritas yang lebih tinggi (misalnya Priority 1 > Priority 3).",howItWorks:["Setiap proses diberi nilai bilangan bulat Priority (>= 1).","Pada Priority Non-Preemptive, proses berprioritas tertinggi di Ready Queue berjalan hingga tuntas.","Pada Priority Preemptive, setiap kedatangan proses baru berprioritas lebih tinggi langsung menyela proses berjalan.","Solusi klasik terhadap starvation pada prioritas rendah adalah Aging (menaikkan prioritas proses secara bertahap seiring waktu menunggu)."],characteristics:[{label:"Konvensi Skala",value:"Angka lebih kecil = Prioritas lebih tinggi (1 paling tinggi)"},{label:"Varian",value:"Non-Preemptive & Preemptive"},{label:"Tie-Breaker",value:"Arrival Time terkecil, lalu urutan input"},{label:"Risiko Utama",value:"Starvation pada prioritas rendah (diatasi dengan Aging)"}],formulas:[{name:"Kriteria Pemilihan",formula:"min(Priority) untuk AT <= t",note:"Berlaku untuk konvensi angka kecil = prioritas tinggi."}],exampleCase:Q("priority-preemptive",[{pid:"P1",arrivalTime:0,burstTime:6,priority:4},{pid:"P2",arrivalTime:2,burstTime:3,priority:1},{pid:"P3",arrivalTime:4,burstTime:4,priority:2},{pid:"P4",arrivalTime:5,burstTime:2,priority:3}],"Contoh Priority Scheduling Preemptive (angka lebih kecil = prioritas lebih tinggi):",[{time:0,title:"t = 0: P1 Mulai (Priority 4)",readyQueue:["P1"],detail:"Hanya P1 tersedia pada t=0, berjalan sampai t=2."},{time:2,title:"t = 2: P2 (Priority 1) Menyela P1",readyQueue:["P2(P1)","P1(P4, sisa 4)"],detail:"P2 tiba dengan Priority 1 yang lebih tinggi dari P1 (Priority 4). P2 berjalan t=2..5."},{time:5,title:"t = 5: P3 (Priority 2) Dipilih",readyQueue:["P3(P2)","P4(P3)","P1(P4)"],detail:"P3 menang melawan P4 dan P1, berjalan t=5..9, disusul P4 (t=9..11) dan sisa P1 (t=11..15)."}]),pros:["Tugas kritis/mendesak langsung mendapat CPU lebih dulu (terutama mode Preemptive)."],cons:["Proses berprioritas rendah bisa mengalami starvation bila tugas berprioritas tinggi terus berdatangan."],commonMistakes:["Tertukar konvensi prioritas (menganggap angka besar = prioritas tinggi padahal soal memakai angka kecil = tinggi)."],simulatorPreset:{algorithm:"priority-preemptive",timeQuantum:2,processes:[{pid:"P1",arrivalTime:0,burstTime:6,priority:4},{pid:"P2",arrivalTime:2,burstTime:3,priority:1},{pid:"P3",arrivalTime:4,burstTime:4,priority:2},{pid:"P4",arrivalTime:5,burstTime:2,priority:3}]}}},{id:"round-robin",code:"F",title:"Round Robin Scheduling",subtitle:"Time-Sharing Preemptive dengan Time Quantum",badge:"Preemptive",accentColor:"blue",isImplemented:!0,phaseLabel:"Tersedia",algorithmKey:"round-robin",estimatedMinutes:12,topics:["Konsep Preemptive & Time Quantum","Mekanisme Ready Queue Sirkular","Pelacakan Remaining Burst Time","Aturan Kedatangan Proses Baru vs Preemption","Contoh Perhitungan & Perbedaan WT dengan RT"],content:{definition:"Round Robin (RR) adalah algoritma penjadwalan preemptive yang dirancang khusus untuk sistem time-sharing. Setiap proses di Ready Queue FIFO diberi jatah waktu maksimal sebesar Time Quantum (q); jika belum selesai, proses dikembalikan ke ekor antrean.",howItWorks:["Ambil proses terdepan dari Ready Queue FIFO dan eksekusi selama min(q, remainingTime).","Proses baru yang tiba selama rentang time slice (termasuk tepat saat slice berakhir) dimasukkan ke ekor Ready Queue TERLEBIH DAHULU.","Jika proses yang baru saja berjalan masih memiliki sisa Burst Time > 0, baru kemudian proses tersebut dikembalikan ke ekor Ready Queue.","Ulangi hingga seluruh proses memiliki sisa Burst Time = 0."],characteristics:[{label:"Sifat Eksekusi",value:"Preemptive berbasis Time Quantum (q)"},{label:"Struktur Antrean",value:"FIFO Queue Sirkular"},{label:"Kelebihan Utama",value:"Adil, bebas starvation, Response Time sangat baik"},{label:"Trade-off Quantum",value:"q terlalu kecil → banyak context switch; q sangat besar → seperti FCFS"}],formulas:[{name:"Durasi Slice",formula:"Slice = min(Time Quantum, Remaining BT)",note:"Bila sisa BT < q, CPU langsung lanjut tanpa menunggu sisa q."},{name:"Response Time",formula:"RT = First Start − AT",note:"Umumnya sangat rendah pada Round Robin."}],exampleCase:Q("round-robin",[{pid:"P1",arrivalTime:0,burstTime:5,priority:2},{pid:"P2",arrivalTime:1,burstTime:3,priority:1},{pid:"P3",arrivalTime:2,burstTime:4,priority:3}],"Simulasi Round Robin dengan Time Quantum q = 2:",[{time:0,title:"t = 0–2: Slice P1 (q=2)",readyQueue:["P2","P1(sisa 3)"],detail:"P1 jalan 2u (sisa 3). P2 tiba di t=1 dan P3 tiba di t=2 sebelum P1 dikembalikan ke ekor antrean."},{time:2,title:"t = 2–4: Slice P2 (q=2)",readyQueue:["P3","P1(sisa 3)","P2(sisa 1)"],detail:"P2 jalan 2u (sisa 1), kembali ke ekor antrean di belakang P1."},{time:4,title:"t = 4–12: Giliran Berlanjut Hingga Tuntas",readyQueue:["P1","P2","P3"],detail:"P3 (4–6), P1 (6–8), P2 selesai (8–9), P3 selesai (9–11), dan P1 selesai (11–12)."}],2),pros:["Setiap proses mendapat porsi CPU yang adil tanpa ada yang mengalami starvation.","Response Time rendah sehingga ideal untuk sistem interaktif."],cons:["Average Waiting Time umumnya lebih tinggi daripada SJF/SRTF.","Pemilihan Time Quantum terlalu kecil menghasilkan terlalu banyak context switch."],commonMistakes:["Mengembalikan proses ter-preempt ke antrean SEBELUM proses baru yang tiba pada detik sliceEnd.","Tetap membiarkan CPU menganggur sepanjang sisa quantum padahal proses sudah selesai lebih cepat (Remaining BT < q)."],simulatorPreset:{algorithm:"round-robin",timeQuantum:2,processes:[{pid:"P1",arrivalTime:0,burstTime:5,priority:2},{pid:"P2",arrivalTime:1,burstTime:3,priority:1},{pid:"P3",arrivalTime:2,burstTime:4,priority:3}]}}},{id:"hrn",code:"G",title:"HRN Scheduling",subtitle:"Highest Response Ratio Next",badge:"Non-Preemptive",accentColor:"indigo",isImplemented:!0,phaseLabel:"Tersedia",algorithmKey:"hrn",estimatedMinutes:10,topics:["Pengertian & Motivasi HRN (Dynamic Aging)","Rumus Response Ratio RR = (WT + BT) / BT","Perhitungan Ulang RR Setiap Keputusan CPU","Contoh Soal Lengkap & Gantt Chart","Kelebihan, Kekurangan & Pencegahan Starvation"],content:{definition:"Highest Response Ratio Next (HRN) adalah algoritma Non-Preemptive yang menggabungkan keunggulan FCFS dan SJF. Setiap kali CPU bebas, HRN menghitung nilai Response Ratio untuk seluruh proses di Ready Queue dan memilih nilai tertinggi, sehingga proses pendek tetap diprioritaskan namun proses panjang yang menunggu lama otomatis naik prioritasnya (dynamic aging).",howItWorks:["Saat CPU bebas pada waktu currentTime, ambil semua proses yang sudah tiba (AT <= currentTime).","Hitung Waiting Time sementara: WT = currentTime − Arrival Time.","Hitung Response Ratio: RR = (WT + BT) / BT = 1 + (WT / BT).","Pilih proses dengan RR tertinggi dan jalankan sampai tuntas (Non-Preemptive)."],characteristics:[{label:"Sifat Eksekusi",value:"Non-Preemptive dengan prioritas dinamis"},{label:"Mekanisme Anti-Starvation",value:"Dynamic Aging otomatis lewat kenaikan WT"},{label:"Kriteria Pemilihan",value:"Response Ratio (RR) tertinggi"},{label:"Keseimbangan",value:"Kompromi antara keadilan FCFS dan efisiensi SJF"}],formulas:[{name:"Response Ratio (RR)",formula:"RR = (WT + BT) / BT = 1 + (WT / BT)",note:"WT dihitung dari currentTime − AT pada saat keputusan CPU."}],exampleCase:Q("hrn",[{pid:"P1",arrivalTime:0,burstTime:8,priority:1},{pid:"P2",arrivalTime:1,burstTime:4,priority:2},{pid:"P3",arrivalTime:2,burstTime:2,priority:3},{pid:"P4",arrivalTime:3,burstTime:1,priority:4}],"Contoh perhitungan dinamis Response Ratio pada HRN:",[{time:0,title:"t = 0: P1 Mulai (BT=8)",readyQueue:["P1"],detail:"Hanya P1 tiba di t=0, dieksekusi non-preemptive hingga t=8."},{time:8,title:"t = 8: Hitung RR P2, P3, P4",readyQueue:["P4 (RR=6.00)","P3 (RR=4.00)","P2 (RR=2.75)"],detail:"Pada t=8: P2 RR=(7+4)/4=2.75; P3 RR=(6+2)/2=4.00; P4 RR=(5+1)/1=6.00. P4 dipilih (t=8..9)."},{time:9,title:"t = 9: Hitung Ulang RR P2 & P3",readyQueue:["P3 (RR=4.50)","P2 (RR=3.00)"],detail:"Pada t=9: P3 RR=(7+2)/2=4.50, P2 RR=(8+4)/4=3.00. P3 dijalankan (t=9..11), lalu P2 (t=11..15)."}]),pros:["Mencegah starvation secara alami melalui dynamic aging.","Tetap memberi keuntungan bagi proses singkat seperti SJF."],cons:["Membutuhkan perhitungan rasio berulang pada setiap keputusan dispatch.","Tetap memerlukan informasi/estimasi Burst Time di awal."],commonMistakes:["Menghitung Response Ratio hanya sekali di t=0 dan lupa menghitung ulang saat currentTime berpindah.","Memilih RR terkecil padahal seharusnya RR TERBESAR (Highest Response Ratio)."],simulatorPreset:{algorithm:"hrn",timeQuantum:2,processes:[{pid:"P1",arrivalTime:0,burstTime:8,priority:1},{pid:"P2",arrivalTime:1,burstTime:4,priority:2},{pid:"P3",arrivalTime:2,burstTime:2,priority:3},{pid:"P4",arrivalTime:3,burstTime:1,priority:4}]}}}],getAllModules(){return this.modules},getModuleById(e){return this.modules.find(t=>t.id===e)||null}},X=[{id:"q1-concept",category:"Konsep Dasar",difficulty:"Dasar",question:"Manakah pernyataan yang TEPAT mengenai perbedaan penjadwalan Preemptive dan Non-Preemptive?",options:["Non-Preemptive selalu memiliki Response Time lebih kecil dibanding Preemptive.","Preemptive dapat menghentikan sementara proses yang sedang berjalan ketika ada kondisi interupsi (seperti quantum habis atau proses lebih prioritas tiba).","Non-Preemptive mengizinkan proses disela kapan saja oleh proses baru di Ready Queue.","Preemptive tidak pernah membutuhkan context switch."],correctIndex:1,explanation:"Pada penjadwalan Preemptive (seperti Round Robin, SRTF, dan Priority Preemptive), scheduler dapat mengambil alih CPU dari proses yang sedang berjalan. Sebaliknya, Non-Preemptive membiarkan proses berjalan hingga tuntas."},{id:"q2-metrics-rt",category:"Metrik",difficulty:"Dasar",question:"Sebuah proses tiba pada AT = 2, mulai mendapat CPU pertama kali pada t = 5, sempat dijeda, dan baru selesai total pada CT = 14 (BT = 6). Berapakah Response Time (RT) proses tersebut?",options:["3","6","9","12"],correctIndex:0,explanation:"Response Time selalu dihitung dengan rumus RT = First Start − AT = 5 − 2 = 3. Jangan keliru memakai (CT − BT) − AT = 6 karena proses mengalami preemption (RT ≠ WT)."},{id:"q3-fcfs-idle",category:"FCFS",difficulty:"Dasar",question:"Dengan algoritma FCFS (FIFO): P1 (AT=2, BT=3) dan P2 (AT=4, BT=2). Berapakah Average Waiting Time kedua proses?",options:["0.5","1.0","1.5","2.5"],correctIndex:0,verifyPreset:{algorithm:"fcfs",processes:[{pid:"P1",arrivalTime:2,burstTime:3},{pid:"P2",arrivalTime:4,burstTime:2}],expectedField:"averageWaitingTime",expectedValue:.5},explanation:"CPU IDLE pada t=0..2. P1 berjalan t=2..5 (WT=0). P2 tiba pada t=4 dan menunggu sampai t=5, berjalan t=5..7 (WT=5−4=1). Average WT = (0 + 1) / 2 = 0.5."},{id:"q4-sjf-np",category:"SJF",difficulty:"Menengah",question:"Pada SJF Non-Preemptive: P1(AT=0, BT=7), P2(AT=2, BT=4), P3(AT=4, BT=1), P4(AT=5, BT=4). Urutan eksekusi yang benar pada Gantt Chart adalah...",options:["P1 → P2 → P3 → P4","P1 → P3 → P2 → P4","P3 → P2 → P4 → P1","P1 → P3 → P4 → P2"],correctIndex:1,verifyPreset:{algorithm:"sjf",processes:[{pid:"P1",arrivalTime:0,burstTime:7},{pid:"P2",arrivalTime:2,burstTime:4},{pid:"P3",arrivalTime:4,burstTime:1},{pid:"P4",arrivalTime:5,burstTime:4}],expectedOrder:["P1","P3","P2","P4"]},explanation:"Pada t=0 hanya P1 yang tiba, jadi P1 berjalan tuntas (0..7). Pada t=7, P2, P3, P4 sudah tiba; BT terkecil adalah P3 (1), diikuti tie-breaker P2 (AT=2) lalu P4 (AT=5)."},{id:"q5-srtf",category:"SRTF",difficulty:"Lanjutan",question:"Menggunakan SJF Preemptive (SRTF) pada P1(AT=0, BT=8), P2(AT=1, BT=4), P3(AT=2, BT=9), P4(AT=3, BT=5). Berapakah Waiting Time proses P1?",options:["0","5","9","17"],correctIndex:2,verifyPreset:{algorithm:"srtf",processes:[{pid:"P1",arrivalTime:0,burstTime:8},{pid:"P2",arrivalTime:1,burstTime:4},{pid:"P3",arrivalTime:2,burstTime:9},{pid:"P4",arrivalTime:3,burstTime:5}],expectedProcessPid:"P1",expectedProcessField:"waitingTime",expectedValue:9},explanation:"P1 jalan t=0..1 (sisa 7), disela P2(1..5), lalu P4(5..10), lalu P1 lanjut t=10..17 (CT=17). Maka TAT(P1)=17−0=17 dan WT(P1)=17−8=9."},{id:"q6-priority-np",category:"Priority",difficulty:"Menengah",question:"Priority Non-Preemptive (angka kecil = prioritas tinggi): P1(AT=0, BT=5, Prio=3), P2(AT=1, BT=3, Prio=1), P3(AT=2, BT=4, Prio=2). Berapakah Waiting Time P3?",options:["0","4","6","10"],correctIndex:2,verifyPreset:{algorithm:"priority",processes:[{pid:"P1",arrivalTime:0,burstTime:5,priority:3},{pid:"P2",arrivalTime:1,burstTime:3,priority:1},{pid:"P3",arrivalTime:2,burstTime:4,priority:2}],expectedProcessPid:"P3",expectedProcessField:"waitingTime",expectedValue:6},explanation:"P1 berjalan penuh t=0..5 karena sudah mulai sebelum P2/P3 tiba. Di t=5, P2 (Prio=1) dipilih (5..8), lalu P3 (Prio=2) berjalan t=8..12. WT(P3) = 8 − 2 = 6."},{id:"q7-priority-p",category:"Priority",difficulty:"Lanjutan",question:"Priority Preemptive (angka kecil = prioritas tinggi): P1(AT=0, BT=6, Prio=3) dan P2(AT=2, BT=3, Prio=1). Kapan P1 selesai dieksekusi (CT)?",options:["6","8","9","11"],correctIndex:2,verifyPreset:{algorithm:"priority-preemptive",processes:[{pid:"P1",arrivalTime:0,burstTime:6,priority:3},{pid:"P2",arrivalTime:2,burstTime:3,priority:1}],expectedProcessPid:"P1",expectedProcessField:"completionTime",expectedValue:9},explanation:"P1 berjalan t=0..2 (sisa 4), disela oleh P2 (Prio 1 < Prio 3) selama t=2..5, kemudian P1 melanjutkan sisa 4 unit pada t=5..9. Jadi CT(P1) = 9."},{id:"q8-rr-rt",category:"Round Robin",difficulty:"Menengah",question:"Round Robin (q=2) pada P1(AT=0, BT=5), P2(AT=1, BT=3), P3(AT=2, BT=4). Berapakah Average Response Time (ART)?",options:["1","2.5","5.67","9.67"],correctIndex:0,verifyPreset:{algorithm:"round-robin",timeQuantum:2,processes:[{pid:"P1",arrivalTime:0,burstTime:5},{pid:"P2",arrivalTime:1,burstTime:3},{pid:"P3",arrivalTime:2,burstTime:4}],expectedField:"averageResponseTime",expectedValue:1},explanation:"Gantt dimulai P1(0..2), P2(2..4), P3(4..6). Maka First Start: P1=0 (RT=0), P2=2 (RT=2−1=1), P3=4 (RT=4−2=2). Average RT = (0 + 1 + 2) / 3 = 1."},{id:"q9-hrn",category:"HRN",difficulty:"Menengah",question:"Pada algoritma HRN: P1(AT=0, BT=8), P2(AT=1, BT=4), P3(AT=2, BT=2), P4(AT=3, BT=1). Setelah P1 selesai di t=8, proses manakah yang dipilih berikutnya?",options:["P2","P3","P4","Semua memiliki RR sama"],correctIndex:2,verifyPreset:{algorithm:"hrn",processes:[{pid:"P1",arrivalTime:0,burstTime:8},{pid:"P2",arrivalTime:1,burstTime:4},{pid:"P3",arrivalTime:2,burstTime:2},{pid:"P4",arrivalTime:3,burstTime:1}],expectedOrder:["P1","P4","P3","P2"]},explanation:"Pada t=8: RR(P2)=(7+4)/4=2.75, RR(P3)=(6+2)/2=4.00, RR(P4)=(5+1)/1=6.00. Karena P4 memiliki Response Ratio tertinggi (6.00), P4 dipilih terlebih dahulu."},{id:"q10-phenomena",category:"Konsep Dasar",difficulty:"Dasar",question:"Fenomena di mana banyak proses pendek tertahan lama di belakang satu proses berdurasi Burst Time sangat panjang pada FCFS disebut...",options:["Starvation","Priority Inversion","Convoy Effect","Thrashing"],correctIndex:2,explanation:"Convoy Effect adalah kelemahan klasik FCFS ketika proses ber-BT besar menguasai CPU lebih awal sehingga proses-proses kecil di belakangnya harus menunggu sangat lama."},{id:"q11-cpu-util",category:"Metrik",difficulty:"Dasar",question:"Dengan FCFS: P1(AT=2, BT=3) dan P2(AT=7, BT=5). Berapakah persentase CPU Utilization dari t=0 hingga selesai?",options:["50%","66.67%","75%","100%"],correctIndex:1,verifyPreset:{algorithm:"fcfs",processes:[{pid:"P1",arrivalTime:2,burstTime:3},{pid:"P2",arrivalTime:7,burstTime:5}],expectedSystemMetric:"cpuUtilization",expectedValue:66.67},explanation:"CPU IDLE pada t=0..2 (2u) dan t=5..7 (2u), sedangkan busy time = 3 + 5 = 8u dari total 12u. CPU Utilization = (8 / 12) × 100% = 66.67%."},{id:"q12-fcfs-tie",category:"FCFS",difficulty:"Menengah",question:"Pada FCFS dengan urutan input: P1(AT=1, BT=6), P2(AT=1, BT=2), P3(AT=0, BT=3). Berapakah Average Waiting Time?",options:["1.67","2.33","3.33","4.00"],correctIndex:2,verifyPreset:{algorithm:"fcfs",processes:[{pid:"P1",arrivalTime:1,burstTime:6},{pid:"P2",arrivalTime:1,burstTime:2},{pid:"P3",arrivalTime:0,burstTime:3}],expectedField:"averageWaitingTime",expectedValue:3.33},explanation:"P3 tiba lebih awal (t=0) sehingga berjalan t=0..3 (WT=0). P1 dan P2 sama-sama tiba di t=1; sesuai urutan input, P1 berjalan t=3..9 (WT=2) lalu P2 t=9..11 (WT=8). Rata-rata = (0+2+8)/3 = 3.33."},{id:"q13-sjf-arrival",category:"SJF",difficulty:"Menengah",question:"SJF Non-Preemptive: P1(AT=0, BT=6), P2(AT=2, BT=2), P3(AT=5, BT=1). Berapakah Waiting Time P2?",options:["0","2","4","5"],correctIndex:3,verifyPreset:{algorithm:"sjf",processes:[{pid:"P1",arrivalTime:0,burstTime:6},{pid:"P2",arrivalTime:2,burstTime:2},{pid:"P3",arrivalTime:5,burstTime:1}],expectedProcessPid:"P2",expectedProcessField:"waitingTime",expectedValue:5},explanation:"P1 jalan penuh t=0..6. Di t=6, P2(BT=2) dan P3(BT=1) sudah tiba sehingga P3 dipilih lebih dulu (t=6..7), baru P2 (t=7..9). WT(P2) = 7 − 2 = 5."},{id:"q14-srtf-tie",category:"SRTF",difficulty:"Lanjutan",question:"Pada SRTF: P1(AT=0, BT=4) dan P2(AT=2, BT=2). Saat P2 tiba di t=2, sisa BT P1 adalah 2. Berapakah total Context Switch yang terjadi?",options:["0","1","2","3"],correctIndex:1,verifyPreset:{algorithm:"srtf",processes:[{pid:"P1",arrivalTime:0,burstTime:4},{pid:"P2",arrivalTime:2,burstTime:2}],expectedSystemMetric:"contextSwitches",expectedValue:1},explanation:"Karena sisa BT P1 (2) sama dengan BT P2 (2), tidak terjadi preemption. P1 tuntas di t=0..4, lalu hanya 1 kali context switch ke P2 (t=4..6)."},{id:"q15-priority-desc",category:"Priority",difficulty:"Menengah",question:"Priority Non-Preemptive dengan konvensi ANGKA BESAR = PRIORITAS TINGGI: P1(AT=0, BT=4, Prio=1), P2(AT=1, BT=3, Prio=5), P3(AT=1, BT=2, Prio=3). Berapakah Waiting Time P3?",options:["0","3","4","6"],correctIndex:3,verifyPreset:{algorithm:"priority",priorityOrder:"desc",processes:[{pid:"P1",arrivalTime:0,burstTime:4,priority:1},{pid:"P2",arrivalTime:1,burstTime:3,priority:5},{pid:"P3",arrivalTime:1,burstTime:2,priority:3}],expectedProcessPid:"P3",expectedProcessField:"waitingTime",expectedValue:6},explanation:"P1 jalan t=0..4. Di t=4, karena angka besar = prioritas tinggi, P2 (Prio=5) dipilih lebih dulu (t=4..7), kemudian P3 (t=7..9). WT(P3) = 7 − 1 = 6."},{id:"q16-rr-cs",category:"Round Robin",difficulty:"Lanjutan",question:"Round Robin (q=2) pada P1(AT=0, BT=5), P2(AT=1, BT=3), P3(AT=2, BT=4). Berapakah jumlah Context Switch antarproses?",options:["2","4","6","7"],correctIndex:2,verifyPreset:{algorithm:"round-robin",timeQuantum:2,processes:[{pid:"P1",arrivalTime:0,burstTime:5},{pid:"P2",arrivalTime:1,burstTime:3},{pid:"P3",arrivalTime:2,burstTime:4}],expectedSystemMetric:"contextSwitches",expectedValue:6},explanation:"Gantt terdiri dari 7 segmen: P1(0–2), P2(2–4), P3(4–6), P1(6–8), P2(8–9), P3(9–11), P1(11–12), sehingga terjadi 6 kali pergantian proses di CPU."},{id:"q17-rr-large-q",category:"Round Robin",difficulty:"Dasar",question:"Jika nilai Time Quantum (q) pada Round Robin sangat besar (melebihi seluruh Burst Time proses), maka perilaku penjadwalannya menyerupai algoritma...",options:["SJF","Priority Scheduling","FCFS (FIFO)","HRN"],correctIndex:2,explanation:"Jika Time Quantum >= Burst Time setiap proses, setiap proses selalu selesai dalam satu kali jatah slice tanpa preemption, sehingga perilakunya identik dengan FCFS (FIFO)."},{id:"q18-hrn-tat",category:"HRN",difficulty:"Menengah",question:"Pada algoritma HRN: P1(AT=0, BT=5), P2(AT=1, BT=2), P3(AT=1, BT=6). Berapakah Turnaround Time (TAT) proses P3?",options:["6","10","12","13"],correctIndex:2,verifyPreset:{algorithm:"hrn",processes:[{pid:"P1",arrivalTime:0,burstTime:5},{pid:"P2",arrivalTime:1,burstTime:2},{pid:"P3",arrivalTime:1,burstTime:6}],expectedProcessPid:"P3",expectedProcessField:"turnaroundTime",expectedValue:12},explanation:"P1 jalan t=0..5. Pada t=5: RR(P2)=(4+2)/2=3.00 sedangkan RR(P3)=(4+6)/6=1.67, maka P2 jalan t=5..7 lalu P3 t=7..13. TAT(P3) = CT − AT = 13 − 1 = 12."}],le=[{id:"tip-ready-queue",badge:"Langkah #1",color:"blue",title:"Cek Arrival Time Sebelum Memilih Proses",summary:"Kesalahan paling sering saat ujian adalah langsung memilih BT terkecil atau Priority tertinggi dari seluruh tabel tanpa mengecek apakah proses tersebut sudah tiba.",points:["Selalu bandingkan Arrival Time (AT) dengan waktu CPU saat ini (currentTime).","Hanya proses dengan AT ≤ currentTime yang boleh masuk Ready Queue.","Jika belum ada yang tiba saat CPU bebas, wajib gambar blok CPU IDLE hingga AT terdekat berikutnya."]},{id:"tip-gantt-check",badge:"Verifikasi Cepat",color:"emerald",title:"Rumus Cek Cepat Integritas Gantt Chart",summary:"Setelah selesai menggambar Gantt Chart di kertas ujian, lakukan pengecekan 5 detik berikut:",points:["Jumlah seluruh durasi blok proses (tanpa IDLE) HARUS sama dengan Σ Burst Time pada tabel soal.","Titik akhir Gantt Chart (Makespan) HARUS sama dengan Σ Burst Time + Σ Durasi IDLE.","Completion Time (CT) proses adalah batas kanan blok TERAKHIR dari proses tersebut."]},{id:"tip-rr-order",badge:"Jebakan Round Robin",color:"amber",title:"Urutan Antrean Saat Quantum Habis vs Proses Baru Tiba",summary:"Pada Round Robin, penentuan siapa yang masuk ekor Ready Queue lebih dulu sangat menentukan urutan slice berikutnya.",points:["Jika proses baru tiba selama interval [sliceStart, sliceEnd] (termasuk tepat di t = sliceEnd), masukkan proses baru tersebut ke Ready Queue TERLEBIH DAHULU.","Baru setelah itu, jika proses yang baru selesai slice masih memiliki sisa BT > 0, masukkan ke ekor Ready Queue.","Catat sisa BT di sebelah PID pada antrean (misal P1(3)) agar tidak lupa mengurangi."]},{id:"tip-preemptive-tie",badge:"Preemptive (SRTF & Priority-P)",color:"purple",title:"Kapan Preemption Terjadi dan Kapan Tidak?",summary:"Pada SRTF dan Priority Preemptive, jangan melakukan context switch yang tidak perlu jika nilainya sama.",points:["Preemption HANYA terjadi bila pendatang baru memiliki sisa BT (atau Priority) STRICTLY lebih baik daripada proses yang sedang berjalan.","Jika nilainya sama (seri), proses yang sedang memegang CPU tetap lanjut sampai selesai atau tersela oleh kandidat lain yang lebih unggul.","Ingat: pada algoritma Preemptive, RT = First Start − AT tidak selalu sama dengan WT = TAT − BT."]},{id:"tip-hrn-recalc",badge:"Strategi HRN",color:"indigo",title:"Hitung Ulang Response Ratio Setiap Dispatch",summary:"Nilai Response Ratio pada HRN berubah seiring bertambahnya waktu tunggu (currentTime − AT).",points:["Gunakan bentuk cepat RR = 1 + (WT / BT) di mana WT = currentTime − AT saat itu.","Jangan memakai hasil RR dari langkah sebelumnya; hitung ulang setiap kali CPU selesai mengeksekusi satu proses.","Proses dengan BT kecil memiliki penyebut kecil sehingga naik cepat, namun proses lama juga terus naik agar terhindar dari starvation."]},{id:"tip-wt-sanity",badge:"Sanity Check",color:"rose",title:"Cek Logika Angka CT, TAT, WT, RT",summary:"Gunakan batasan matematis berikut untuk mendeteksi salah hitung di tabel akhir:",points:["CT harus selalu ≥ AT + BT (tidak mungkin selesai sebelum tiba + durasi kerjanya).","TAT harus selalu ≥ BT, dan WT harus selalu ≥ 0 (tidak ada waktu tunggu negatif).","Pada semua algoritma Non-Preemptive, nilai RT selalu persis sama dengan WT untuk setiap baris."]}],q={STORAGE_KEY:"cpu_scheduling_learning_progress_v1",getDefaultState(){return{completedModules:[],quizStats:{},lastVisitedModule:null,updatedAt:null}},getProgress(){try{const e=typeof globalThis<"u"?globalThis.localStorage:null;if(!e)return this.getDefaultState();const t=e.getItem(this.STORAGE_KEY);if(!t)return this.getDefaultState();const a=JSON.parse(t);return{completedModules:Array.isArray(a.completedModules)?a.completedModules:[],quizStats:a.quizStats&&typeof a.quizStats=="object"?a.quizStats:{},lastVisitedModule:a.lastVisitedModule||null,updatedAt:a.updatedAt||null}}catch(e){return console.warn("Gagal membaca progress belajar dari LocalStorage:",e),this.getDefaultState()}},saveProgress(e){try{const t=typeof globalThis<"u"?globalThis.localStorage:null;if(!t)return!1;const a={...e,updatedAt:new Date().toISOString()};return t.setItem(this.STORAGE_KEY,JSON.stringify(a)),!0}catch(t){return console.warn("Gagal menyimpan progress belajar ke LocalStorage:",t),!1}},isModuleCompleted(e){return this.getProgress().completedModules.includes(e)},markModuleCompleted(e){if(!e)return this.getProgress();const t=this.getProgress();return t.completedModules.includes(e)||t.completedModules.push(e),t.lastVisitedModule=e,this.saveProgress(t),t},toggleModuleCompleted(e){if(!e)return this.getProgress();const t=this.getProgress(),a=t.completedModules.indexOf(e);return a===-1?t.completedModules.push(e):t.completedModules.splice(a,1),t.lastVisitedModule=e,this.saveProgress(t),t},setLastVisitedModule(e){const t=this.getProgress();return t.lastVisitedModule=e,this.saveProgress(t),t},saveQuizScore(e,t,a,i){if(!e)return this.getProgress();const r=this.getProgress(),s=r.quizStats[e]||{bestScore:0,attempts:0},n=Math.max(0,Math.min(100,Math.round(t)));return r.quizStats[e]={lastScore:n,bestScore:Math.max(s.bestScore||0,n),correctCount:a,totalQuestions:i,attempts:(s.attempts||0)+1,lastAttemptAt:new Date().toISOString()},this.saveProgress(r),r},getOverallStats(e=7){const t=this.getProgress(),a=t.completedModules.length,i=e>0?Math.round(a/e*100):0,r=Object.values(t.quizStats||{}),s=r.length,n=r.length>0?Math.max(...r.map(u=>u.bestScore||0)):0,m=r.length>0?r[r.length-1].lastScore:null;return{completedCount:a,totalModules:e,percentage:i,quizzesCompleted:s,bestQuizScore:n,lastQuizScore:m,lastVisitedModule:t.lastVisitedModule}},resetProgress(){const e=this.getDefaultState();return this.saveProgress(e),e}},ae={internalState:{subView:"dashboard",activeModuleId:"fcfs",quizAnswers:{},quizSubmitted:!1,quizFilter:"Semua",quizDifficulty:"Semua",stepAlgoKey:"round-robin",stepUseAppData:!1,stepQuantum:2},render(e,t,a={}){const i=typeof e=="string"?document.getElementById(e):e;if(!i)return;const r=ne.getAllModules(),s=q.getProgress(),n=q.getOverallStats(r.length);i.innerHTML=`
      ${this.renderSubNavBar()}
      <div id="learning-subview-content" class="space-y-6 fade-in">
        ${this.renderSubViewContent(r,s,n,t)}
      </div>
    `,this.attachEventListeners(i,t,a),this.internalState.subView==="step-learning"&&this.mountStepPlayer(i,t),E()},renderSubNavBar(){const e=this.internalState.subView;return`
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
          ${[{id:"dashboard",label:"Beranda Belajar",icon:"compass"},{id:"materials",label:"Materi Dasar",icon:"book-open"},{id:"tips",label:"Tips & Trik",icon:"lightbulb"},{id:"quiz",label:"Latihan Soal",icon:"clipboard-check"},{id:"step-learning",label:"Step-by-Step",icon:"footprints"}].map(a=>{const i=e===a.id;return`
              <button 
                data-learning-subview="${a.id}" 
                class="px-3 py-1.5 rounded-lg font-medium flex items-center space-x-1.5 transition-all ${i?"bg-blue-600 text-white shadow-sm":"text-slate-400 hover:text-white hover:bg-slate-800/70"}"
              >
                <i data-lucide="${a.icon}" class="w-3.5 h-3.5"></i>
                <span>${a.label}</span>
              </button>
            `}).join("")}
        </div>
      </div>
    `},renderSubViewContent(e,t,a,i){switch(this.internalState.subView){case"materials":return this.renderMaterialsView(e,t);case"tips":return this.renderTipsView();case"quiz":return this.renderQuizView(t);case"step-learning":return this.renderStepLearningView(i);case"dashboard":default:return this.renderDashboardView(e,t,a)}},renderDashboardView(e,t,a){return`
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
                  ${le.length} Strategi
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
                  ${X.length} Soal Aktif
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
          ${e.map(r=>{const s=t.completedModules.includes(r.id),n=r.isImplemented;return`
              <div 
                data-open-module="${r.id}" 
                class="dashboard-card p-5 flex flex-col justify-between space-y-4 cursor-pointer relative group ${n?"border-blue-500/30":"opacity-90"}"
              >
                <div class="space-y-3">
                  <div class="flex items-center justify-between gap-2">
                    <div class="flex items-center space-x-2">
                      <span class="w-7 h-7 rounded-lg font-mono text-xs font-bold flex items-center justify-center ${s?"bg-emerald-500/20 text-emerald-400 border border-emerald-500/40":n?"bg-blue-600/20 text-blue-400 border border-blue-500/40":"bg-slate-800 text-slate-400 border border-slate-700"}">
                        ${r.code}
                      </span>
                      <span class="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                        ${r.badge}
                      </span>
                    </div>

                    ${s?`
                      <span class="inline-flex items-center space-x-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                        <i data-lucide="check-circle-2" class="w-3 h-3"></i>
                        <span>Selesai</span>
                      </span>
                    `:n?`
                      <span class="inline-flex items-center space-x-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-400 border border-blue-500/30">
                        <i data-lucide="sparkles" class="w-3 h-3"></i>
                        <span>Tersedia</span>
                      </span>
                    `:`
                      <span class="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-800/80 text-slate-400 border border-slate-700">
                        ${r.phaseLabel}
                      </span>
                    `}
                  </div>

                  <div>
                    <h4 class="text-sm font-bold text-white group-hover:text-blue-400 transition-colors">${r.title}</h4>
                    <p class="text-[11px] text-slate-400">${r.subtitle}</p>
                  </div>

                  <ul class="space-y-1 text-[11px] text-slate-300">
                    ${r.topics.slice(0,3).map(m=>`
                      <li class="flex items-start space-x-1.5">
                        <i data-lucide="chevron-right" class="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5"></i>
                        <span class="line-clamp-1">${m}</span>
                      </li>
                    `).join("")}
                  </ul>
                </div>

                <div class="pt-3 border-t border-slate-800 flex items-center justify-between text-xs font-semibold ${n?"text-blue-400":"text-slate-400"}">
                  <span>${n?"Pelajari Modul Ini":"Lihat Rencana Topik"}</span>
                  <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
                </div>
              </div>
            `}).join("")}
        </div>
      </section>
    `},renderMaterialsView(e,t){const a=e.find(i=>i.id===this.internalState.activeModuleId)||e[2];return`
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
            ${e.map(i=>{const r=i.id===a.id,s=t.completedModules.includes(i.id);return`
                <button 
                  data-select-module="${i.id}" 
                  class="w-full text-left p-2.5 rounded-xl border transition-all flex items-center justify-between gap-2 ${r?"bg-blue-600/15 border-blue-500/50 text-white":"bg-slate-900/40 border-slate-800/80 text-slate-300 hover:bg-slate-800/70"}"
                >
                  <div class="flex items-center space-x-2.5 min-w-0">
                    <span class="w-6 h-6 rounded-md font-mono text-[11px] font-bold flex items-center justify-center shrink-0 ${r?"bg-blue-600 text-white":s?"bg-emerald-500/20 text-emerald-400":"bg-slate-800 text-slate-400"}">
                      ${i.code}
                    </span>
                    <div class="min-w-0">
                      <p class="text-xs font-semibold truncate">${i.title}</p>
                      <p class="text-[10px] ${i.isImplemented?"text-blue-400":"text-slate-500"}">
                        ${i.isImplemented?"Materi Lengkap":i.phaseLabel}
                      </p>
                    </div>
                  </div>
                  ${s?`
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
    `},renderFullModuleContent(e,t){const a=e.content,i=a.exampleCase,r=t.completedModules.includes(e.id);return`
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
              class="px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center space-x-1.5 border transition-all ${r?"bg-emerald-500/15 border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/25":"bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700"}"
            >
              <i data-lucide="${r?"check-circle-2":"circle"}" class="w-4 h-4"></i>
              <span>${r?"Materi Selesai":"Tandai Selesai"}</span>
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
          ${a.characteristics.map(s=>`
            <div class="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <span class="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">${s.label}</span>
              <span class="text-xs font-medium text-slate-200 mt-0.5 block">${s.value}</span>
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
          ${a.howItWorks.map((s,n)=>`
            <li class="flex items-start space-x-3 p-2.5 rounded-lg bg-slate-900/40 border border-slate-800/70">
              <span class="w-5 h-5 rounded-full bg-blue-600/20 text-blue-400 border border-blue-500/30 font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                ${n+1}
              </span>
              <span class="leading-relaxed">${s}</span>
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
          ${a.formulas.map(s=>`
            <div class="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 space-y-1.5">
              <span class="text-xs font-bold text-white block">${s.name}</span>
              <code class="block font-mono text-xs text-blue-400 bg-slate-950/70 px-2.5 py-1.5 rounded-lg border border-slate-800">${s.formula}</code>
              <p class="text-[11px] text-slate-400 leading-relaxed">${s.note}</p>
            </div>
          `).join("")}
        </div>
      </div>

      ${i?`
      <!-- 4. Contoh Soal, Langkah Penyelesaian, Gantt Chart & Tabel Hasil -->
      <div class="dashboard-card p-6 space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div>
            <h3 class="text-sm font-bold text-white flex items-center space-x-2">
              <i data-lucide="calculator" class="w-4 h-4 text-amber-400"></i>
              <span>4. Contoh Soal & Penyelesaian Lengkap</span>
            </h3>
            <p class="text-xs text-slate-400 mt-1">${i.description}</p>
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
                  ${i.processes.some(s=>s.priority!==void 0)?'<th class="py-2.5 px-4 text-amber-400">Priority</th>':""}
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60 text-slate-200">
                ${i.processes.map(s=>`
                  <tr>
                    <td class="py-2 px-4 font-bold text-blue-400">${s.pid}</td>
                    <td class="py-2 px-4">${s.arrivalTime}</td>
                    <td class="py-2 px-4">${s.burstTime}</td>
                    ${i.processes.some(n=>n.priority!==void 0)?`<td class="py-2 px-4 text-amber-300">${s.priority??"-"}</td>`:""}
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
            ${i.steps.map((s,n)=>`
              <div class="p-3.5 rounded-xl bg-slate-900/50 border border-slate-800 space-y-1.5">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="text-xs font-bold text-white">${n+1}. ${s.title}</span>
                  <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-950 text-blue-400 border border-blue-800/40">
                    Ready Queue: ${s.readyQueue.join(" → ")}
                  </span>
                </div>
                <p class="text-xs text-slate-300 leading-relaxed">${s.detail}</p>
              </div>
            `).join("")}
          </div>
        </div>

        <!-- Gantt Chart Contoh (Menggunakan Scale Renderer Terpadu) -->
        <div class="space-y-2.5">
          <h4 class="text-xs font-bold uppercase tracking-wider text-slate-300">C. Gantt Chart Contoh</h4>
          ${F.renderTimelineTrack(i.ganttChart,i.totalTime)}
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
                ${i.results.map(s=>`
                  <tr>
                    <td class="py-2.5 px-3 font-bold text-white">${s.pid}</td>
                    <td class="py-2.5 px-3">${s.at}</td>
                    <td class="py-2.5 px-3">${s.bt}</td>
                    <td class="py-2.5 px-3 font-bold text-blue-400">${s.ct}</td>
                    <td class="py-2.5 px-3 text-emerald-400">${s.tatCalc}</td>
                    <td class="py-2.5 px-3 text-amber-400">${s.wtCalc}</td>
                    <td class="py-2.5 px-3 text-purple-400">${s.rtCalc}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
            <div class="p-3 rounded-xl bg-amber-950/20 border border-amber-800/40">
              <span class="text-[10px] text-amber-400 uppercase block font-sans font-semibold">Average Waiting Time</span>
              <span class="text-sm font-bold text-white block mt-0.5">${i.averages.awt} unit</span>
              <span class="text-[10px] text-slate-400">${i.averages.awtFormula}</span>
            </div>
            <div class="p-3 rounded-xl bg-emerald-950/20 border border-emerald-800/40">
              <span class="text-[10px] text-emerald-400 uppercase block font-sans font-semibold">Average Turnaround Time</span>
              <span class="text-sm font-bold text-white block mt-0.5">${i.averages.atat} unit</span>
              <span class="text-[10px] text-slate-400">${i.averages.atatFormula}</span>
            </div>
            <div class="p-3 rounded-xl bg-blue-950/20 border border-blue-800/40">
              <span class="text-[10px] text-blue-400 uppercase block font-sans font-semibold">Average Response Time</span>
              <span class="text-sm font-bold text-white block mt-0.5">${i.averages.art} unit</span>
              <span class="text-[10px] text-slate-400">${i.averages.artFormula}</span>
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
            ${a.pros.map(s=>`
              <li class="flex items-start space-x-2">
                <i data-lucide="check" class="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5"></i>
                <span class="leading-relaxed">${s}</span>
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
            ${a.cons.map(s=>`
              <li class="flex items-start space-x-2">
                <i data-lucide="x" class="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5"></i>
                <span class="leading-relaxed">${s}</span>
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
          ${a.commonMistakes.map(s=>`
            <li class="flex items-start space-x-2 p-2.5 rounded-lg bg-slate-900/60 border border-amber-900/30">
              <i data-lucide="alert-circle" class="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5"></i>
              <span class="leading-relaxed">${s}</span>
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
            class="px-4 py-2 rounded-lg text-xs font-semibold border transition-all flex items-center space-x-1.5 ${r?"bg-emerald-500/15 border-emerald-500/40 text-emerald-400":"bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700"}"
          >
            <i data-lucide="${r?"check-circle-2":"check"}" class="w-4 h-4"></i>
            <span>${r?"Sudah Selesai":"Tandai Materi Selesai"}</span>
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
        ${le.map(t=>{const a=e[t.color]||e.blue,[i,r]=a.split(" ");return`
            <div class="dashboard-card p-5 space-y-3 border-t-2 ${i}">
              <div class="flex items-center justify-between">
                <span class="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-slate-800 ${r} border border-slate-700">${t.badge}</span>
              </div>
              <h4 class="text-sm font-bold text-white">${t.title}</h4>
              <p class="text-xs text-slate-400 leading-relaxed">${t.summary}</p>
              <ul class="space-y-1.5 pt-2 border-t border-slate-800 text-xs text-slate-300">
                ${t.points.map(s=>`
                  <li class="flex items-start space-x-2">
                    <i data-lucide="check-circle-2" class="w-3.5 h-3.5 ${r} shrink-0 mt-0.5"></i>
                    <span class="leading-relaxed">${s}</span>
                  </li>
                `).join("")}
              </ul>
            </div>
          `}).join("")}
      </div>
    `},getFilteredQuizQuestions(){return X.filter(e=>{const t=this.internalState.quizFilter==="Semua"||e.category===this.internalState.quizFilter,a=this.internalState.quizDifficulty==="Semua"||e.difficulty===this.internalState.quizDifficulty;return t&&a})},renderQuizView(e){var m,u;const t=["Semua",...Array.from(new Set(X.map(b=>b.category)))],a=["Semua","Dasar","Menengah","Lanjutan"],i=this.getFilteredQuizQuestions(),r=i.filter(b=>this.internalState.quizAnswers[b.id]!==void 0).length,s=this.internalState.quizSubmitted?i.filter(b=>this.internalState.quizAnswers[b.id]===b.correctIndex).length:0,n=i.length>0?Math.round(s/i.length*100):0;return`
      <div class="dashboard-card p-6 space-y-4 border-t-2 border-t-emerald-500">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 class="text-lg font-bold text-white flex items-center space-x-2">
              <i data-lucide="clipboard-check" class="w-5 h-5 text-emerald-400"></i>
              <span>Latihan Soal &amp; Evaluasi Pemahaman</span>
            </h3>
            <p class="text-xs text-slate-400 mt-1">Pilih jawaban terbaik untuk setiap soal. Skor dan pembahasan lengkap langsung muncul setelah dikoreksi.</p>
          </div>

          <div class="flex flex-col items-end gap-2">
            <div class="flex flex-wrap items-center gap-1.5">
              ${t.map(b=>`
                <button data-quiz-filter="${b}" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all ${this.internalState.quizFilter===b?"bg-emerald-600 text-white border-emerald-500":"bg-slate-900 text-slate-400 border-slate-700 hover:text-white"}">${b}</button>
              `).join("")}
            </div>
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="text-[10px] text-slate-500 mr-1">Level:</span>
              ${a.map(b=>`
                <button data-quiz-diff="${b}" class="px-2 py-0.5 rounded-md text-[10px] font-medium border transition-all ${this.internalState.quizDifficulty===b?"bg-blue-600 text-white border-blue-500":"bg-slate-900 text-slate-400 border-slate-700 hover:text-white"}">${b}</button>
              `).join("")}
            </div>
          </div>
        </div>

        ${this.internalState.quizSubmitted?`
          <div class="p-4 rounded-xl ${n>=70?"bg-emerald-950/40 border-emerald-700/60":"bg-amber-950/40 border-amber-700/60"} border flex flex-wrap items-center justify-between gap-3">
            <div class="space-y-0.5">
              <div class="text-sm font-bold text-white">Hasil Evaluasi: ${s} / ${i.length} Benar (${n}%)</div>
              <div class="text-xs text-slate-300">Skor terbaik keseluruhan di browser: <strong>${((u=(m=e.quizStats)==null?void 0:m.all)==null?void 0:u.bestScore)??n}%</strong></div>
            </div>
            <button id="btn-quiz-reset" class="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white border border-slate-600 text-xs font-semibold flex items-center space-x-1.5">
              <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
              <span>Ulangi Kuis</span>
            </button>
          </div>
        `:""}
      </div>

      ${i.length===0?`
        <div class="dashboard-card p-8 text-center text-xs text-slate-400">
          Tidak ada soal untuk kombinasi filter <strong>${this.internalState.quizFilter}</strong> + <strong>${this.internalState.quizDifficulty}</strong>.
        </div>
      `:`
      <div class="space-y-4">
        ${i.map((b,l)=>{const p=this.internalState.quizAnswers[b.id],d=p===b.correctIndex;return`
            <div class="dashboard-card p-5 space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="text-xs font-mono font-bold text-blue-400">Soal #${l+1} • ${b.category}</span>
                <span class="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">${b.difficulty}</span>
              </div>
              <p class="text-xs md:text-sm font-medium text-white leading-relaxed">${b.question}</p>
              <div class="grid grid-cols-1 gap-2">
                ${b.options.map((g,o)=>{const T=p===o;let c="bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-600";return this.internalState.quizSubmitted?o===b.correctIndex?c="bg-emerald-950/50 border-emerald-500/70 text-emerald-200 font-semibold":T&&o!==b.correctIndex&&(c="bg-red-950/50 border-red-500/70 text-red-200"):T&&(c="bg-blue-600/20 border-blue-500 text-white font-semibold"),`
                    <button data-quiz-answer="${b.id}:${o}" ${this.internalState.quizSubmitted?"disabled":""} class="text-left p-3 rounded-xl border text-xs transition-all flex items-center space-x-2.5 ${c}">
                      <span class="w-5 h-5 rounded-full border border-current flex items-center justify-center text-[10px] font-mono shrink-0">${String.fromCharCode(65+o)}</span>
                      <span>${g}</span>
                    </button>
                  `}).join("")}
              </div>

              ${this.internalState.quizSubmitted?`
                <div class="p-3 rounded-xl ${d?"bg-emerald-950/30 border-emerald-800/50 text-emerald-200":"bg-amber-950/30 border-amber-800/50 text-amber-200"} border text-xs space-y-2">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <span class="font-bold">${d?"✔ Jawaban Anda Benar":`✘ Kurang Tepat — Jawaban benar: ${String.fromCharCode(65+b.correctIndex)}`}</span>
                    ${b.verifyPreset?`
                      <button data-quiz-try="${b.id}" class="px-2.5 py-1 rounded-lg bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white border border-blue-500/40 text-[10px] font-semibold inline-flex items-center space-x-1 transition-all">
                        <i data-lucide="play" class="w-3 h-3"></i>
                        <span>Uji Kasus di Simulator</span>
                      </button>
                    `:""}
                  </div>
                  <p class="text-[11px] leading-relaxed text-slate-300">${b.explanation}</p>
                </div>
              `:""}
            </div>
          `}).join("")}
      </div>
      `}

      ${!this.internalState.quizSubmitted&&i.length>0?`
        <div class="flex items-center justify-between dashboard-card p-4">
          <span class="text-xs text-slate-400">Terjawab: <strong class="text-white font-mono">${r} / ${i.length}</strong> soal</span>
          <button id="btn-quiz-submit" class="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/20 transition-all">
            Periksa Jawaban &amp; Lihat Pembahasan
          </button>
        </div>
      `:""}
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
              ${K.map(t=>`<option value="${t.key}" ${this.internalState.stepAlgoKey===t.key?"selected":""}>${t.name}</option>`).join("")}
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
    `},mountStepPlayer(e,t){const a=e.querySelector("#learning-step-player");if(!a)return;const i=[{pid:"P1",arrivalTime:0,burstTime:5,priority:3},{pid:"P2",arrivalTime:1,burstTime:3,priority:1},{pid:"P3",arrivalTime:2,burstTime:4,priority:2},{pid:"P4",arrivalTime:4,burstTime:2,priority:4}],r=this.internalState.stepUseAppData&&Array.isArray(t==null?void 0:t.processes)&&t.processes.length>0?t.processes:i,s=Math.max(1,parseInt(this.internalState.stepQuantum,10)||2),n=ie.validateProcesses(r,this.internalState.stepAlgoKey,s);if(!n.isValid){L.destroy("learning-step-player"),a.innerHTML=`
        <div class="p-4 rounded-xl bg-red-950/40 border border-red-800/60 text-red-200 space-y-2 text-xs">
          <div class="font-bold text-red-300 flex items-center space-x-2">
            <i data-lucide="alert-circle" class="w-4 h-4"></i>
            <span>Dataset Simulator Tidak Valid</span>
          </div>
          <ul class="list-disc list-inside space-y-1 text-red-200/90">
            ${n.errors.map(u=>`<li>${u}</li>`).join("")}
          </ul>
          <button data-view="simulation" class="mt-2 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold">
            Perbaiki Data di Simulation Workspace
          </button>
        </div>
      `,E();return}const m=Z(this.internalState.stepAlgoKey,r,s,{priorityOrder:(t==null?void 0:t.priorityOrder)||"asc"});L.render(a,r,m,{initialStep:"start",title:"Simulasi Interaktif Langkah demi Langkah"})},attachEventListeners(e,t,a={}){var s,n,m,u,b;const i=this;e.querySelectorAll("[data-learning-subview]").forEach(l=>{l.addEventListener("click",p=>{p.preventDefault();const d=l.getAttribute("data-learning-subview");d&&(L.destroy("learning-step-player"),i.internalState.subView=d,i.render(e,t,a))})}),e.querySelectorAll("[data-open-module]").forEach(l=>{l.addEventListener("click",p=>{p.preventDefault();const d=l.getAttribute("data-open-module");d&&(i.internalState.subView="materials",i.internalState.activeModuleId=d,q.setLastVisitedModule(d),i.render(e,t,a))})}),e.querySelectorAll("[data-select-module]").forEach(l=>{l.addEventListener("click",p=>{p.preventDefault();const d=l.getAttribute("data-select-module");d&&(i.internalState.activeModuleId=d,q.setLastVisitedModule(d),i.render(e,t,a))})}),e.querySelectorAll("[data-toggle-complete]").forEach(l=>{l.addEventListener("click",p=>{p.preventDefault();const d=l.getAttribute("data-toggle-complete");d&&(q.toggleModuleCompleted(d),i.render(e,t,a))})}),e.querySelectorAll("[data-try-simulator]").forEach(l=>{l.addEventListener("click",p=>{var T;p.preventDefault();const d=l.getAttribute("data-try-simulator"),g=ne.getModuleById(d),o=(T=g==null?void 0:g.content)==null?void 0:T.simulatorPreset;o&&typeof a.onTrySimulator=="function"&&a.onTrySimulator(o)})});const r=e.querySelector("#btn-reset-learning-progress");r&&r.addEventListener("click",l=>{l.preventDefault(),q.resetProgress(),i.render(e,t,a)}),e.querySelectorAll("[data-quiz-filter]").forEach(l=>{l.addEventListener("click",()=>{i.internalState.quizFilter=l.getAttribute("data-quiz-filter")||"Semua",i.internalState.quizSubmitted=!1,i.render(e,t,a)})}),e.querySelectorAll("[data-quiz-diff]").forEach(l=>{l.addEventListener("click",()=>{i.internalState.quizDifficulty=l.getAttribute("data-quiz-diff")||"Semua",i.internalState.quizSubmitted=!1,i.render(e,t,a)})}),e.querySelectorAll("[data-quiz-try]").forEach(l=>{l.addEventListener("click",()=>{const p=l.getAttribute("data-quiz-try"),d=X.find(g=>g.id===p);d!=null&&d.verifyPreset&&typeof a.onTrySimulator=="function"&&a.onTrySimulator({algorithm:d.verifyPreset.algorithm,timeQuantum:d.verifyPreset.timeQuantum||2,priorityOrder:d.verifyPreset.priorityOrder||"asc",processes:d.verifyPreset.processes})})}),e.querySelectorAll("[data-quiz-answer]").forEach(l=>{l.addEventListener("click",()=>{const[p,d]=l.getAttribute("data-quiz-answer").split(":");i.internalState.quizAnswers[p]=Number(d),i.render(e,t,a)})}),(s=e.querySelector("#btn-quiz-submit"))==null||s.addEventListener("click",()=>{const l=i.getFilteredQuizQuestions(),p=l.filter(d=>i.internalState.quizAnswers[d.id]===d.correctIndex).length;i.internalState.quizSubmitted=!0,q.recordQuizScore("all",p,l.length),i.render(e,t,a)}),(n=e.querySelector("#btn-quiz-reset"))==null||n.addEventListener("click",()=>{i.internalState.quizAnswers={},i.internalState.quizSubmitted=!1,i.render(e,t,a)}),(m=e.querySelector("#step-algo-select"))==null||m.addEventListener("change",l=>{i.internalState.stepAlgoKey=l.target.value,i.mountStepPlayer(e,t),(i.internalState.stepAlgoKey==="round-robin"||!e.querySelector("#step-quantum-input"))&&i.render(e,t,a)}),(u=e.querySelector("#step-quantum-input"))==null||u.addEventListener("change",l=>{i.internalState.stepQuantum=Math.max(1,parseInt(l.target.value,10)||2),i.mountStepPlayer(e,t)}),(b=e.querySelector("#btn-step-toggle-source"))==null||b.addEventListener("click",()=>{i.internalState.stepUseAppData=!i.internalState.stepUseAppData,i.render(e,t,a)})}},j={currentView:"dashboard",selectedAlgorithm:"fcfs",timeQuantum:2,priorityOrder:"asc",processes:[{pid:"P1",arrivalTime:0,burstTime:5,priority:2},{pid:"P2",arrivalTime:1,burstTime:3,priority:1},{pid:"P3",arrivalTime:2,burstTime:4,priority:3}],simulationResult:null,isResultStale:!1};function N(e){if(!e)return;j.currentView=e;const t=document.querySelectorAll(".view-panel");let a=!1;t.forEach(s=>{s.id===`view-${e}`?(s.classList.remove("hidden"),s.classList.add("fade-in"),a=!0):(s.classList.add("hidden"),s.classList.remove("fade-in"))}),a||console.warn(`View dengan ID 'view-${e}' tidak ditemukan.`),document.querySelectorAll(".nav-link").forEach(s=>{s.getAttribute("data-view")===e?s.classList.add("active"):s.classList.remove("active")});const r=document.getElementById("breadcrumb-current");if(r){const s={dashboard:"Dashboard Pembelajaran",simulation:"Simulation Workspace",comparison:"Algorithm Comparison",learning:"Media Pembelajaran"};r.textContent=s[e]||"Dashboard"}if(e!=="simulation"){const s=L.instances.get("gantt-chart-container");s&&L.stopPlayback(s)}if(e!=="learning"){const s=L.instances.get("learning-step-player");s&&L.stopPlayback(s)}e==="simulation"&&H.render("process-input-container",j),e==="comparison"&&Pe.render("view-comparison",j,{onEditData:()=>N("simulation")}),e==="learning"&&ae.render("view-learning",j,{onTrySimulator:s=>ue(s)}),re(),window.scrollTo({top:0,behavior:"smooth"}),E()}function G(e){if(!e)return;if(j.selectedAlgorithm=e,M.saveWorkspace(j),document.querySelectorAll(".algo-tab").forEach(a=>{a.getAttribute("data-algo-tab")===e?(a.classList.add("active","bg-blue-600","text-white"),a.classList.remove("text-slate-400")):(a.classList.remove("active","bg-blue-600","text-white"),a.classList.add("text-slate-400"))}),H.render("process-input-container",j),Se("algo-guide-container",e),j.simulationResult&&j.simulationResult.algorithm===e){const a=j.simulationResult;L.render("gantt-chart-container",j.processes,a,{initialStep:"end",title:"Visualisasi Gantt Chart & Pemutar Simulasi"}),V.render("results-table-container",a),z.render("step-explanation-container",a.steps,a.algorithmName,{onSelectStep:i=>{L.seekToStepMatch("gantt-chart-container",i)}})}else L.destroy("gantt-chart-container"),F.renderPlaceholder("gantt-chart-container"),V.renderPlaceholder("results-table-container"),z.renderPlaceholder("step-explanation-container")}function ue(e){if(!e||!Array.isArray(e.processes))return;j.processes=JSON.parse(JSON.stringify(e.processes)),e.timeQuantum!==void 0&&e.timeQuantum!==null&&(j.timeQuantum=Number(e.timeQuantum)||2),e.priorityOrder==="desc"||e.priorityOrder==="asc"?j.priorityOrder=e.priorityOrder:j.priorityOrder="asc",j.simulationResult=null;const t=e.algorithm||"fcfs";G(t),N("simulation");const a=document.getElementById("process-input-container");e.autoRun!==!1&&a&&H.handleRunSimulation(a,j)}function pe(){const e=document.getElementById("sidebar"),t=document.getElementById("sidebar-overlay");e==null||e.classList.remove("-translate-x-full"),t==null||t.classList.remove("hidden")}function re(){const e=document.getElementById("sidebar"),t=document.getElementById("sidebar-overlay");e==null||e.classList.add("-translate-x-full"),t==null||t.classList.add("hidden")}function we(){document.addEventListener("click",e=>{const t=e.target.closest("[data-view]");if(t){e.preventDefault();const s=t.getAttribute("data-view");s&&N(s);return}const a=e.target.closest("[data-algo]");if(a){e.preventDefault();const s=a.getAttribute("data-algo");s&&(G(s),N("simulation"));return}const i=e.target.closest("[data-algo-tab]");if(i){e.preventDefault();const s=i.getAttribute("data-algo-tab");s&&G(s);return}if(e.target.closest("#mobile-menu-btn")){e.preventDefault(),pe();return}if(e.target.closest("#sidebar-close-btn")||e.target.closest("#sidebar-overlay")){e.preventDefault(),re();return}if(e.target.closest("#hero-start-btn")||e.target.closest(".nav-switch-to-sim")){e.preventDefault(),N("simulation");return}if(e.target.closest("#hero-compare-btn")){e.preventDefault(),N("comparison");return}const r=e.target.closest("[data-learn-module]");if(r){e.preventDefault();const s=r.getAttribute("data-learn-module");s&&(ae.internalState.subView="materials",ae.internalState.activeModuleId=s,N("learning"));return}})}function Se(e,t){const a=document.getElementById(e);if(!a)return;const i=W(t),r=i.type==="Preemptive";a.innerHTML=`
    <div class="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-800">
      <div class="flex items-center space-x-2">
        <i data-lucide="book-open" class="w-4 h-4 text-blue-400"></i>
        <h3 class="text-xs font-bold text-white uppercase tracking-wider">Panduan Cepat: ${i.shortName}</h3>
      </div>
      <span class="badge-pill ${r?"bg-blue-950 text-blue-400 border border-blue-800/50":"bg-slate-800 text-slate-300 border border-slate-700"} text-[10px]">
        ${i.type}
      </span>
    </div>
    <p class="text-xs text-slate-300 leading-relaxed">${i.summary}</p>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
      <div class="p-2.5 rounded-lg bg-emerald-950/20 border border-emerald-800/30 space-y-1">
        <span class="font-bold text-emerald-400 block text-[10px] uppercase">Kelebihan</span>
        <ul class="space-y-1 text-slate-300">
          ${i.pros.map(s=>`<li class="flex items-start space-x-1"><span class="text-emerald-400">•</span><span>${s}</span></li>`).join("")}
        </ul>
      </div>
      <div class="p-2.5 rounded-lg bg-rose-950/20 border border-rose-800/30 space-y-1">
        <span class="font-bold text-rose-400 block text-[10px] uppercase">Kekurangan</span>
        <ul class="space-y-1 text-slate-300">
          ${i.cons.map(s=>`<li class="flex items-start space-x-1"><span class="text-rose-400">•</span><span>${s}</span></li>`).join("")}
        </ul>
      </div>
    </div>
    <button data-learn-module="${i.moduleId}" class="w-full py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-blue-300 border border-slate-700 text-xs font-semibold flex items-center justify-center space-x-1.5 transition-all">
      <i data-lucide="graduation-cap" class="w-3.5 h-3.5"></i>
      <span>Buka Materi Lengkap di Media Pembelajaran</span>
    </button>
  `,E()}function oe(){we();const e=typeof window<"u"?M.decodeShareHash(window.location.hash):null,t=e||M.loadWorkspace();if(t&&(j.selectedAlgorithm=t.selectedAlgorithm,j.timeQuantum=t.timeQuantum,j.priorityOrder=t.priorityOrder,j.processes=t.processes),G(j.selectedAlgorithm),H.render("process-input-container",j),F.renderPlaceholder("gantt-chart-container"),V.renderPlaceholder("results-table-container"),z.renderPlaceholder("step-explanation-container"),e){N("simulation");const a=document.getElementById("process-input-container");a&&H.handleRunSimulation(a,j)}E()}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",oe):oe();typeof window<"u"&&(window.CPUSimulator={AppState:j,switchView:N,selectAlgorithm:G,loadExampleIntoSimulator:ue,openMobileSidebar:pe,closeMobileSidebar:re});
