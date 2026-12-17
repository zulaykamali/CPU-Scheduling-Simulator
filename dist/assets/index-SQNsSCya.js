(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))r(i);new MutationObserver(i=>{for(const a of i)if(a.type==="childList")for(const n of a.addedNodes)n.tagName==="LINK"&&n.rel==="modulepreload"&&r(n)}).observe(document,{childList:!0,subtree:!0});function s(i){const a={};return i.integrity&&(a.integrity=i.integrity),i.referrerPolicy&&(a.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?a.credentials="include":i.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function r(i){if(i.ep)return;i.ep=!0;const a=s(i);fetch(i.href,a)}})();function I(){try{typeof globalThis<"u"&&globalThis.lucide&&typeof globalThis.lucide.createIcons=="function"&&globalThis.lucide.createIcons()}catch(e){console.warn("Lucide icons initialization warning:",e)}}const _={validateProcesses(e,t="fcfs",s=2){const r=[];if(!Array.isArray(e)||e.length===0)return r.push("Minimal harus ada 1 proses untuk menjalankan simulasi."),{isValid:!1,errors:r};e.length>50&&r.push("Jumlah proses maksimal yang direkomendasikan adalah 50 proses.");const i=new Set,a=new Set;if(e.forEach((n,l)=>{const m=l+1,o=String(n.pid||"").trim();if(!o)r.push(`Baris #${m}: Process ID (PID) tidak boleh kosong.`);else{const c=o.toLowerCase();i.has(c)?a.add(o):i.add(c)}const b=Number(n.arrivalTime);isNaN(b)||n.arrivalTime===""||n.arrivalTime===null||n.arrivalTime===void 0?r.push(`Baris #${m} (${o||"Tanpa PID"}): Arrival Time harus diisi angka.`):Number.isInteger(b)?b<0&&r.push(`Baris #${m} (${o||"Tanpa PID"}): Arrival Time tidak boleh bernilai negatif (>= 0).`):r.push(`Baris #${m} (${o||"Tanpa PID"}): Arrival Time harus berupa bilangan bulat.`);const d=Number(n.burstTime);if(isNaN(d)||n.burstTime===""||n.burstTime===null||n.burstTime===void 0?r.push(`Baris #${m} (${o||"Tanpa PID"}): Burst Time harus diisi angka.`):Number.isInteger(d)?d<=0&&r.push(`Baris #${m} (${o||"Tanpa PID"}): Burst Time harus berupa bilangan positif (> 0).`):r.push(`Baris #${m} (${o||"Tanpa PID"}): Burst Time harus berupa bilangan bulat.`),t==="priority"){const c=Number(n.priority);isNaN(c)||n.priority===""||n.priority===null||n.priority===void 0?r.push(`Baris #${m} (${o||"Tanpa PID"}): Priority harus diisi angka pada Priority Scheduling.`):Number.isInteger(c)?c<1&&r.push(`Baris #${m} (${o||"Tanpa PID"}): Priority minimal bernilai 1 (angka lebih kecil = prioritas lebih tinggi).`):r.push(`Baris #${m} (${o||"Tanpa PID"}): Priority harus berupa bilangan bulat.`)}}),a.size>0){const n=Array.from(a).join(", ");r.push(`Terdapat Process ID duplikat: ${n}. Setiap proses harus memiliki PID yang unik.`)}if(t==="round-robin"){const n=Number(s);isNaN(n)||s===""||s===null||s===void 0?r.push("Time Quantum harus diisi angka untuk algoritma Round Robin."):Number.isInteger(n)?n<=0&&r.push("Time Quantum harus berupa bilangan bulat positif (> 0)."):r.push("Time Quantum harus berupa bilangan bulat.")}return{isValid:r.length===0,errors:r}}},f={calculateTAT:(e,t)=>Number(e)-Number(t),calculateWT:(e,t)=>Number(e)-Number(t),calculateRT:(e,t)=>Number(e)-Number(t),calculateAverage:e=>{if(!e||e.length===0)return 0;const t=e.reduce((s,r)=>s+Number(r),0);return parseFloat((t/e.length).toFixed(2))}};function q(e){const t=e.map((o,b)=>({pid:String(o.pid).trim().toUpperCase(),arrivalTime:Number(o.arrivalTime),burstTime:Number(o.burstTime),priority:o.priority!==void 0&&o.priority!==""?Number(o.priority):null,originalIndex:b}));t.sort((o,b)=>o.arrivalTime!==b.arrivalTime?o.arrivalTime-b.arrivalTime:o.originalIndex-b.originalIndex);let s=0;const r=[],i=[],a=[];t.forEach(o=>{if(s<o.arrivalTime){const y=s,k=o.arrivalTime,$=k-y;r.push({pid:"IDLE",start:y,end:k,duration:$,isIdle:!0}),a.push({stepNumber:a.length+1,time:y,type:"IDLE",pid:"IDLE",title:"CPU IDLE (Menganggur)",description:`CPU menganggur dari t=${y} hingga t=${k} karena belum ada proses yang tiba di Ready Queue. Proses ${o.pid} baru tiba pada t=${o.arrivalTime}.`,start:y,end:k}),s=k}const b=s,d=b+o.burstTime,c=b,u=d,w=f.calculateTAT(u,o.arrivalTime),p=f.calculateWT(w,o.burstTime),h=f.calculateRT(c,o.arrivalTime);s=d,r.push({pid:o.pid,start:b,end:d,duration:o.burstTime,isIdle:!1}),i.push({pid:o.pid,arrivalTime:o.arrivalTime,burstTime:o.burstTime,priority:o.priority,firstStartTime:c,completionTime:u,turnaroundTime:w,waitingTime:p,responseTime:h,originalIndex:o.originalIndex}),a.push({stepNumber:a.length+1,time:b,type:"EXECUTE",pid:o.pid,title:`Eksekusi Proses ${o.pid}`,description:`Proses ${o.pid} (AT=${o.arrivalTime}, BT=${o.burstTime}) mulai dieksekusi pada t=${b} dan selesai pada t=${d}.`,start:b,end:d,ct:u,tat:w,wt:p,rt:h})}),i.sort((o,b)=>o.originalIndex-b.originalIndex);const n=f.calculateAverage(i.map(o=>o.waitingTime)),l=f.calculateAverage(i.map(o=>o.turnaroundTime)),m=f.calculateAverage(i.map(o=>o.responseTime));return{algorithm:"fcfs",algorithmName:"FCFS (FIFO)",ganttChart:r,processResults:i,averageWaitingTime:n,averageTurnaroundTime:l,averageResponseTime:m,steps:a,totalExecutionTime:s}}function H(e){const t=e.map((d,c)=>({pid:String(d.pid).trim().toUpperCase(),arrivalTime:Number(d.arrivalTime),burstTime:Number(d.burstTime),priority:d.priority!==void 0&&d.priority!==""?Number(d.priority):null,originalIndex:c,isCompleted:!1})),s=t.length;let r=0,i=0;const a=[],n=[],l=[];for(;r<s;){const d=t.filter(x=>!x.isCompleted&&x.arrivalTime<=i);if(d.length===0){const x=t.filter(P=>!P.isCompleted),v=Math.min(...x.map(P=>P.arrivalTime)),g=i,T=v,A=T-g;a.push({pid:"IDLE",start:g,end:T,duration:A,isIdle:!0}),l.push({stepNumber:l.length+1,time:g,type:"IDLE",pid:"IDLE",title:"CPU IDLE (Menganggur)",description:`CPU menganggur dari t=${g} hingga t=${T} karena antrean siap (Ready Queue) kosong. Proses berikutnya baru tiba pada t=${v}.`,start:g,end:T}),i=v;continue}d.sort((x,v)=>x.burstTime!==v.burstTime?x.burstTime-v.burstTime:x.arrivalTime!==v.arrivalTime?x.arrivalTime-v.arrivalTime:x.originalIndex-v.originalIndex);const c=d[0],u=i,w=u+c.burstTime,p=u,h=w,y=f.calculateTAT(h,c.arrivalTime),k=f.calculateWT(y,c.burstTime),$=f.calculateRT(p,c.arrivalTime);i=w,c.isCompleted=!0,r++,a.push({pid:c.pid,start:u,end:w,duration:c.burstTime,isIdle:!1}),n.push({pid:c.pid,arrivalTime:c.arrivalTime,burstTime:c.burstTime,priority:c.priority,firstStartTime:p,completionTime:h,turnaroundTime:y,waitingTime:k,responseTime:$,originalIndex:c.originalIndex});const R=d.map(x=>`${x.pid}(BT=${x.burstTime}, AT=${x.arrivalTime})`).join(", ");let j=`Dipilih proses ${c.pid} karena memiliki Burst Time terkecil (${c.burstTime}) di antara antrean siap [${R}].`;d.length>1&&d[1].burstTime===c.burstTime&&(j+=" Karena ada nilai BT yang sama, prioritas diberikan kepada Arrival Time terawal / urutan input."),l.push({stepNumber:l.length+1,time:u,type:"EXECUTE",pid:c.pid,title:`Eksekusi Proses ${c.pid}`,description:`Pada t=${u}, antrean siap: [${R}]. ${j} Proses berjalan tanpa interupsi hingga t=${w}.`,start:u,end:w,ct:h,tat:y,wt:k,rt:$})}n.sort((d,c)=>d.originalIndex-c.originalIndex);const m=f.calculateAverage(n.map(d=>d.waitingTime)),o=f.calculateAverage(n.map(d=>d.turnaroundTime)),b=f.calculateAverage(n.map(d=>d.responseTime));return{algorithm:"sjf",algorithmName:"SJF Non-Preemptive",ganttChart:a,processResults:n,averageWaitingTime:m,averageTurnaroundTime:o,averageResponseTime:b,steps:l,totalExecutionTime:i}}function O(e){const t=e.map((d,c)=>({pid:String(d.pid).trim().toUpperCase(),arrivalTime:Number(d.arrivalTime),burstTime:Number(d.burstTime),priority:d.priority!==void 0&&d.priority!==""?Number(d.priority):1,originalIndex:c,isCompleted:!1})),s=t.length;let r=0,i=0;const a=[],n=[],l=[];for(;r<s;){const d=t.filter(x=>!x.isCompleted&&x.arrivalTime<=i);if(d.length===0){const x=t.filter(P=>!P.isCompleted),v=Math.min(...x.map(P=>P.arrivalTime)),g=i,T=v,A=T-g;a.push({pid:"IDLE",start:g,end:T,duration:A,isIdle:!0}),l.push({stepNumber:l.length+1,time:g,type:"IDLE",pid:"IDLE",title:"CPU IDLE (Menganggur)",description:`CPU menganggur dari t=${g} hingga t=${T} karena antrean siap (Ready Queue) kosong. Proses berikutnya baru tiba pada t=${v}.`,start:g,end:T}),i=v;continue}d.sort((x,v)=>x.priority!==v.priority?x.priority-v.priority:x.arrivalTime!==v.arrivalTime?x.arrivalTime-v.arrivalTime:x.originalIndex-v.originalIndex);const c=d[0],u=i,w=u+c.burstTime,p=u,h=w,y=f.calculateTAT(h,c.arrivalTime),k=f.calculateWT(y,c.burstTime),$=f.calculateRT(p,c.arrivalTime);i=w,c.isCompleted=!0,r++,a.push({pid:c.pid,start:u,end:w,duration:c.burstTime,isIdle:!1}),n.push({pid:c.pid,arrivalTime:c.arrivalTime,burstTime:c.burstTime,priority:c.priority,firstStartTime:p,completionTime:h,turnaroundTime:y,waitingTime:k,responseTime:$,originalIndex:c.originalIndex});const R=d.map(x=>`${x.pid}(Priority=${x.priority}, AT=${x.arrivalTime})`).join(", ");let j=`Dipilih proses ${c.pid} karena memiliki tingkat prioritas tertinggi (Priority=${c.priority}) di antara antrean siap [${R}].`;d.length>1&&d[1].priority===c.priority&&(j+=" Karena ada nilai Priority yang sama, prioritas diberikan kepada Arrival Time terawal / urutan input."),l.push({stepNumber:l.length+1,time:u,type:"EXECUTE",pid:c.pid,title:`Eksekusi Proses ${c.pid} (Priority ${c.priority})`,description:`Pada t=${u}, antrean siap: [${R}]. ${j} Proses dieksekusi tanpa interupsi hingga t=${w}.`,start:u,end:w,ct:h,tat:y,wt:k,rt:$})}n.sort((d,c)=>d.originalIndex-c.originalIndex);const m=f.calculateAverage(n.map(d=>d.waitingTime)),o=f.calculateAverage(n.map(d=>d.turnaroundTime)),b=f.calculateAverage(n.map(d=>d.responseTime));return{algorithm:"priority",algorithmName:"Priority Scheduling Non-Preemptive",ganttChart:a,processResults:n,averageWaitingTime:m,averageTurnaroundTime:o,averageResponseTime:b,steps:l,totalExecutionTime:i}}function G(e,t=2){const s=Math.max(1,parseInt(t,10)||2),r=e.map((p,h)=>({pid:String(p.pid).trim().toUpperCase(),arrivalTime:Number(p.arrivalTime),burstTime:Number(p.burstTime),remainingTime:Number(p.burstTime),priority:p.priority!==void 0&&p.priority!==""?Number(p.priority):null,originalIndex:h,firstStartTime:null,completionTime:null,inQueue:!1,isCompleted:!1})),i=r.length;let a=0,n=0;const l=[],m=[],o=[],b=r.filter(p=>p.arrivalTime<=n&&!p.inQueue&&!p.isCompleted);for(b.sort((p,h)=>p.arrivalTime-h.arrivalTime||p.originalIndex-h.originalIndex),b.forEach(p=>{l.push(p),p.inQueue=!0});a<i;){if(l.length===0){const x=r.filter(S=>!S.isCompleted),v=Math.min(...x.map(S=>S.arrivalTime)),g=n,T=v,A=T-g;m.push({pid:"IDLE",start:g,end:T,duration:A,isIdle:!0}),o.push({stepNumber:o.length+1,time:g,type:"IDLE",pid:"IDLE",title:"CPU IDLE (Menganggur)",description:`CPU menganggur dari t=${g} hingga t=${T} karena antrean siap kosong. Proses berikutnya baru tiba pada t=${v}.`,start:g,end:T,readyQueueState:"Kosong"}),n=v;const P=r.filter(S=>S.arrivalTime<=n&&!S.inQueue&&!S.isCompleted);P.sort((S,M)=>S.arrivalTime-M.arrivalTime||S.originalIndex-M.originalIndex),P.forEach(S=>{l.push(S),S.inQueue=!0});continue}const p=l.shift();p.firstStartTime===null&&(p.firstStartTime=n);const h=Math.min(s,p.remainingTime),y=n,k=y+h;m.push({pid:p.pid,start:y,end:k,duration:h,isIdle:!1}),p.remainingTime-=h,n=k;const $=r.filter(x=>x.arrivalTime<=n&&!x.inQueue&&!x.isCompleted&&x!==p);$.sort((x,v)=>x.arrivalTime-v.arrivalTime||x.originalIndex-v.originalIndex),$.forEach(x=>{l.push(x),x.inQueue=!0});let R="";p.remainingTime===0?(p.isCompleted=!0,p.completionTime=n,p.inQueue=!1,a++,R=`Proses ${p.pid} selesai tuntas pada t=${k}.`):(l.push(p),R=`Proses ${p.pid} memiliki sisa BT=${p.remainingTime}, dikembalikan ke ekor Ready Queue.`);const j=l.length>0?l.map(x=>`${x.pid}(sisa ${x.remainingTime})`).join(" -> "):"Kosong";o.push({stepNumber:o.length+1,time:y,type:"EXECUTE",pid:p.pid,title:`Time Slice: Proses ${p.pid} (t=${y} - ${k})`,description:`Proses ${p.pid} dieksekusi selama ${h} unit waktu (Time Quantum q=${s}). ${R} Antrean siap berikutnya: [${j}].`,start:y,end:k,readyQueueState:j})}const d=r.map(p=>{const h=p.completionTime,y=f.calculateTAT(h,p.arrivalTime),k=f.calculateWT(y,p.burstTime),$=f.calculateRT(p.firstStartTime,p.arrivalTime);return{pid:p.pid,arrivalTime:p.arrivalTime,burstTime:p.burstTime,priority:p.priority,firstStartTime:p.firstStartTime,completionTime:h,turnaroundTime:y,waitingTime:k,responseTime:$,originalIndex:p.originalIndex}});d.sort((p,h)=>p.originalIndex-h.originalIndex);const c=f.calculateAverage(d.map(p=>p.waitingTime)),u=f.calculateAverage(d.map(p=>p.turnaroundTime)),w=f.calculateAverage(d.map(p=>p.responseTime));return{algorithm:"round-robin",algorithmName:`Round Robin (Time Quantum = ${s})`,timeQuantum:s,ganttChart:m,processResults:d,averageWaitingTime:c,averageTurnaroundTime:u,averageResponseTime:w,steps:o,totalExecutionTime:n}}function V(e){const t=e.map((d,c)=>({pid:String(d.pid).trim().toUpperCase(),arrivalTime:Number(d.arrivalTime),burstTime:Number(d.burstTime),priority:d.priority!==void 0&&d.priority!==""?Number(d.priority):null,originalIndex:c,isCompleted:!1})),s=t.length;let r=0,i=0;const a=[],n=[],l=[];for(;r<s;){const d=t.filter(g=>!g.isCompleted&&g.arrivalTime<=i);if(d.length===0){const g=t.filter(M=>!M.isCompleted),T=Math.min(...g.map(M=>M.arrivalTime)),A=i,P=T,S=P-A;a.push({pid:"IDLE",start:A,end:P,duration:S,isIdle:!0}),l.push({stepNumber:l.length+1,time:A,type:"IDLE",pid:"IDLE",title:"CPU IDLE (Menganggur)",description:`CPU menganggur dari t=${A} hingga t=${P} karena antrean siap (Ready Queue) kosong. Proses berikutnya baru tiba pada t=${T}.`,start:A,end:P,readyQueueRatios:[]}),i=T;continue}const c=d.map(g=>{const T=i-g.arrivalTime,A=(T+g.burstTime)/g.burstTime;return{...g,currentWT:T,responseRatio:A}});c.sort((g,T)=>Math.abs(T.responseRatio-g.responseRatio)>1e-9?T.responseRatio-g.responseRatio:g.arrivalTime!==T.arrivalTime?g.arrivalTime-T.arrivalTime:g.originalIndex-T.originalIndex);const u=c[0],w=t.find(g=>g.originalIndex===u.originalIndex),p=i,h=p+u.burstTime,y=p,k=h,$=f.calculateTAT(k,u.arrivalTime),R=f.calculateWT($,u.burstTime),j=f.calculateRT(y,u.arrivalTime);i=h,w.isCompleted=!0,r++,a.push({pid:u.pid,start:p,end:h,duration:u.burstTime,isIdle:!1}),n.push({pid:u.pid,arrivalTime:u.arrivalTime,burstTime:u.burstTime,priority:u.priority,firstStartTime:y,completionTime:k,turnaroundTime:$,waitingTime:R,responseTime:j,originalIndex:u.originalIndex});const x=c.map(g=>`${g.pid}: (WT=${g.currentWT} + BT=${g.burstTime}) / ${g.burstTime} = RR ${g.responseRatio.toFixed(2)}`).join(" | ");let v=`Dipilih proses ${u.pid} karena memiliki Response Ratio tertinggi (RR = ${u.responseRatio.toFixed(2)}).`;c.length>1&&Math.abs(c[1].responseRatio-u.responseRatio)<=1e-9&&(v+=" Karena ada nilai RR yang sama, tie-breaker menggunakan Arrival Time terawal / urutan input."),l.push({stepNumber:l.length+1,time:p,type:"EXECUTE",pid:u.pid,title:`Eksekusi Proses ${u.pid} (RR = ${u.responseRatio.toFixed(2)})`,description:`Pada t=${p}, antrean siap memiliki nilai Response Ratio: [${x}]. ${v} Proses dieksekusi tanpa interupsi hingga t=${h}.`,start:p,end:h,ct:k,tat:$,wt:R,rt:j,responseRatio:parseFloat(u.responseRatio.toFixed(2))})}n.sort((d,c)=>d.originalIndex-c.originalIndex);const m=f.calculateAverage(n.map(d=>d.waitingTime)),o=f.calculateAverage(n.map(d=>d.turnaroundTime)),b=f.calculateAverage(n.map(d=>d.responseTime));return{algorithm:"hrn",algorithmName:"Highest Response Ratio Next (HRN)",ganttChart:a,processResults:n,averageWaitingTime:m,averageTurnaroundTime:o,averageResponseTime:b,steps:l,totalExecutionTime:i}}const L={colorMap:{P1:"#3B82F6",P2:"#10B981",P3:"#F59E0B",P4:"#EC4899",P5:"#8B5CF6",P6:"#06B6D4",P7:"#F97316",P8:"#14B8A6"},getColor(e){if(e==="IDLE")return"#475569";if(this.colorMap[e])return this.colorMap[e];const t=Object.values(this.colorMap);let s=0;for(let r=0;r<e.length;r++)s=e.charCodeAt(r)+((s<<5)-s);return t[Math.abs(s)%t.length]},render(e,t=[],s=0){const r=typeof e=="string"?document.getElementById(e):e;if(!r)return;if(!t||t.length===0||s<=0){this.renderPlaceholder(r);return}const i=Array.from(new Set(t.map(a=>a.pid)));r.innerHTML=`
      <!-- Header Gantt Chart -->
      <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div class="flex items-center space-x-2">
          <div class="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
            <i data-lucide="bar-chart-horizontal" class="w-4 h-4"></i>
          </div>
          <div>
            <h3 class="text-sm font-bold text-white">Visualisasi Gantt Chart</h3>
            <p class="text-[11px] text-slate-400">Total Waktu Eksekusi: <span class="font-mono text-emerald-400 font-bold">${s} unit</span></p>
          </div>
        </div>

        <!-- Legend -->
        <div class="flex flex-wrap items-center gap-1.5 text-[11px]">
          ${i.map(a=>`
              <span class="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300 font-mono">
                <span class="w-2 h-2 rounded-full" style="background-color: ${this.getColor(a)}"></span>
                <span>${a}</span>
              </span>
            `).join("")}
        </div>
      </div>

      <!-- Timeline Bar Wrapper (Overflow Scrollable) -->
      <div class="space-y-2 pt-2">
        <div class="overflow-x-auto pb-4 pt-1">
          <div class="min-w-[480px]">
            <!-- Blok-blok Gantt Chart -->
            <div class="flex items-stretch h-14 w-full rounded-xl overflow-hidden border border-slate-700/80 bg-slate-900 shadow-inner">
              ${t.map(a=>{Math.max(a.duration/s*100,8);const n=this.getColor(a.pid);return a.isIdle?`
                    <div 
                      class="relative flex flex-col items-center justify-center border-r border-slate-700/60 transition-all group select-none"
                      style="flex: ${a.duration} 0 auto; min-width: 65px; background: repeating-linear-gradient(45deg, rgba(51, 65, 85, 0.4), rgba(51, 65, 85, 0.4) 8px, rgba(30, 41, 59, 0.7) 8px, rgba(30, 41, 59, 0.7) 16px);"
                      title="CPU IDLE (${a.start} - ${a.end}, durasi: ${a.duration})"
                    >
                      <span class="text-xs font-mono font-bold text-slate-400 tracking-wider">IDLE</span>
                      <span class="text-[10px] font-mono text-slate-500">${a.duration}u</span>
                    </div>
                  `:`
                  <div 
                    class="relative flex flex-col items-center justify-center border-r border-slate-900/60 transition-all hover:brightness-110 group select-none text-white shadow-sm"
                    style="flex: ${a.duration} 0 auto; min-width: 65px; background: linear-gradient(180deg, ${n}DD 0%, ${n} 100%);"
                    title="Proses ${a.pid} (${a.start} - ${a.end}, durasi: ${a.duration})"
                  >
                    <span class="text-xs font-bold font-mono tracking-wide drop-shadow-sm">${a.pid}</span>
                    <span class="text-[10px] opacity-85 font-mono drop-shadow-sm">${a.duration}u</span>
                  </div>
                `}).join("")}
            </div>

            <!-- Titik Waktu di Bawah Blok Gantt (Time Markers) -->
            <div class="flex w-full pt-1.5 font-mono text-[11px] text-slate-400">
              ${t.map((a,n)=>{const l=n===t.length-1;return`
                  <div class="flex justify-between" style="flex: ${a.duration} 0 auto; min-width: 65px;">
                    <span class="text-left -ml-1 text-slate-400 font-semibold">${a.start}</span>
                    ${l?`<span class="text-right -mr-1 text-emerald-400 font-bold">${a.end}</span>`:""}
                  </div>
                `}).join("")}
            </div>
          </div>
        </div>

        <p class="text-[11px] text-slate-500 italic">
          * Angka di bawah blok menunjukkan titik waktu (time unit) saat proses mulai dan selesai.
        </p>
      </div>
    `,I()},renderPlaceholder(e){const t=typeof e=="string"?document.getElementById(e):e;t&&(t.innerHTML=`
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
    `,I())}},D={pidColors:["#3B82F6","#10B981","#F59E0B","#EC4899","#8B5CF6","#06B6D4","#F97316","#14B8A6"],render(e,t=null){const s=typeof e=="string"?document.getElementById(e):e;if(!s)return;if(!t||!t.processResults||t.processResults.length===0){this.renderPlaceholder(s);return}const r=t.processResults,i=r.some(a=>a.priority!==null&&a.priority!==void 0);s.innerHTML=`
      <!-- Header Tabel Hasil -->
      <div class="flex items-center justify-between pb-3 border-b border-slate-800">
        <div class="flex items-center space-x-2">
          <div class="w-7 h-7 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center border border-purple-500/20">
            <i data-lucide="calculator" class="w-4 h-4"></i>
          </div>
          <div>
            <h3 class="text-sm font-bold text-white">Tabel Hasil Perhitungan</h3>
            <p class="text-[11px] text-slate-400">Algoritma: <span class="text-purple-400 font-semibold">${t.algorithmName||"Simulasi"}</span></p>
          </div>
        </div>
        <span class="text-[10px] bg-purple-950 text-purple-300 border border-purple-800/50 px-2 py-0.5 rounded font-mono">
          ${r.length} Proses Selesai
        </span>
      </div>

      <!-- Kartu Ringkasan Statistik Rata-rata -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
        <!-- Average Waiting Time -->
        <div class="p-3.5 rounded-xl bg-amber-950/20 border border-amber-800/40 space-y-1">
          <span class="text-[11px] font-semibold text-amber-400 uppercase tracking-wider block">Avg Waiting Time</span>
          <div class="flex items-baseline space-x-1.5">
            <span class="text-xl font-bold font-mono text-white">${t.averageWaitingTime}</span>
            <span class="text-xs text-amber-400/80 font-mono">unit</span>
          </div>
          <span class="text-[10px] text-slate-400 block font-mono">Total WT / N</span>
        </div>

        <!-- Average Turnaround Time -->
        <div class="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-800/40 space-y-1">
          <span class="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider block">Avg Turnaround Time</span>
          <div class="flex items-baseline space-x-1.5">
            <span class="text-xl font-bold font-mono text-white">${t.averageTurnaroundTime}</span>
            <span class="text-xs text-emerald-400/80 font-mono">unit</span>
          </div>
          <span class="text-[10px] text-slate-400 block font-mono">Total TAT / N</span>
        </div>

        <!-- Average Response Time -->
        <div class="p-3.5 rounded-xl bg-blue-950/20 border border-blue-800/40 space-y-1">
          <span class="text-[11px] font-semibold text-blue-400 uppercase tracking-wider block">Avg Response Time</span>
          <div class="flex items-baseline space-x-1.5">
            <span class="text-xl font-bold font-mono text-white">${t.averageResponseTime}</span>
            <span class="text-xs text-blue-400/80 font-mono">unit</span>
          </div>
          <span class="text-[10px] text-slate-400 block font-mono">Total RT / N</span>
        </div>
      </div>

      <!-- Tabel Detail Setiap Proses -->
      <div class="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/60 mt-3">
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
          <tbody class="divide-y divide-slate-800/60 text-slate-200 font-mono text-[11px]">
            ${r.map((a,n)=>`
                <tr class="hover:bg-slate-800/40 transition-colors">
                  <td class="py-2.5 px-3 font-bold flex items-center space-x-1.5">
                    <span class="w-2 h-2 rounded-full inline-block" style="background-color: ${this.pidColors[n%this.pidColors.length]}"></span>
                    <span>${a.pid}</span>
                  </td>
                  <td class="py-2.5 px-3 text-slate-300">${a.arrivalTime}</td>
                  <td class="py-2.5 px-3 text-slate-300">${a.burstTime}</td>
                  ${i?`<td class="py-2.5 px-3 text-amber-300">${a.priority??"-"}</td>`:""}
                  <td class="py-2.5 px-3 font-semibold text-blue-400">${a.completionTime}</td>
                  <td class="py-2.5 px-3 font-semibold text-emerald-400">${a.turnaroundTime}</td>
                  <td class="py-2.5 px-3 font-semibold text-amber-400">${a.waitingTime}</td>
                  <td class="py-2.5 px-3 font-semibold text-purple-400">${a.responseTime}</td>
                </tr>
              `).join("")}
          </tbody>
        </table>
      </div>

      <!-- Keterangan Rumus Perhitungan -->
      <div class="p-3 rounded-lg bg-slate-900/40 border border-slate-800 text-[10px] text-slate-400 font-mono flex flex-wrap gap-x-4 gap-y-1">
        <span><strong class="text-blue-400">CT</strong>: Waktu Selesai</span>
        <span><strong class="text-emerald-400">TAT</strong> = CT − AT</span>
        <span><strong class="text-amber-400">WT</strong> = TAT − BT</span>
        <span><strong class="text-purple-400">RT</strong> = First Start − AT</span>
      </div>
    `,I()},renderPlaceholder(e){const t=typeof e=="string"?document.getElementById(e):e;t&&(t.innerHTML=`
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
    `,I())}},F={render(e,t=[],s="FCFS (FIFO)"){const r=typeof e=="string"?document.getElementById(e):e;if(r){if(!t||t.length===0){this.renderPlaceholder(r);return}r.innerHTML=`
      <!-- Header Step-by-Step -->
      <div class="flex items-center justify-between pb-3 border-b border-slate-800">
        <div class="flex items-center space-x-2">
          <div class="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20">
            <i data-lucide="help-circle" class="w-4 h-4"></i>
          </div>
          <div>
            <h3 class="text-sm font-bold text-white">Penjelasan Langkah-Langkah Perhitungan</h3>
            <p class="text-[11px] text-slate-400">Log Pengambilan Keputusan CPU • <span class="text-amber-400 font-semibold">${s}</span></p>
          </div>
        </div>
        <span class="text-[10px] bg-slate-800 text-slate-300 border border-slate-700 px-2 py-0.5 rounded font-mono">
          ${t.length} Langkah
        </span>
      </div>

      <!-- Timeline Langkah-langkah -->
      <div class="space-y-3 pt-2">
        ${t.map((i,a)=>{const n=i.type==="IDLE";return`
            <div class="p-3.5 rounded-xl border ${n?"bg-slate-900/80 border-slate-700/80":"bg-slate-900/60 border-slate-800"} space-y-2">
              <div class="flex items-center justify-between">
                <div class="flex items-center space-x-2">
                  <span class="w-5 h-5 rounded-full ${n?"bg-slate-700 text-slate-300":"bg-blue-600/20 text-blue-400 border border-blue-500/30"} flex items-center justify-center text-[10px] font-mono font-bold">
                    ${a+1}
                  </span>
                  <span class="text-xs font-bold text-white">${i.title}</span>
                </div>
                <span class="text-[10px] font-mono px-2 py-0.5 rounded ${n?"bg-slate-800 text-slate-400":"bg-blue-950 text-blue-400 border border-blue-800/40"}">
                  t = ${i.time}
                </span>
              </div>

              <p class="text-xs text-slate-300 leading-relaxed pl-7">
                ${i.description}
              </p>

              ${!n&&i.ct!==void 0?`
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
    `,I()}},renderPlaceholder(e){const t=typeof e=="string"?document.getElementById(e):e;t&&(t.innerHTML=`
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
    `,I())}},W={sampleData:[{pid:"P1",arrivalTime:0,burstTime:5,priority:2},{pid:"P2",arrivalTime:1,burstTime:3,priority:1},{pid:"P3",arrivalTime:2,burstTime:4,priority:3}],pidColors:["#3B82F6","#10B981","#F59E0B","#EC4899","#8B5CF6","#06B6D4","#F97316","#14B8A6"],render(e,t){const s=typeof e=="string"?document.getElementById(e):e;if(!s)return;const r=t.selectedAlgorithm==="priority",i=t.selectedAlgorithm==="round-robin",a=t.processes||[],l={fcfs:"FCFS (FIFO)",sjf:"SJF Non-Preemptive",priority:"Priority Scheduling","round-robin":"Round Robin",hrn:"HRN (Highest Response Ratio)"}[t.selectedAlgorithm]||"Simulasi";s.innerHTML=`
      <!-- Header Form Input -->
      <div class="flex items-center justify-between pb-3 border-b border-slate-800">
        <div class="flex items-center space-x-2">
          <div class="w-7 h-7 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center border border-blue-500/20">
            <i data-lucide="list-plus" class="w-4 h-4"></i>
          </div>
          <div>
            <h3 class="text-sm font-bold text-white">Input Data Proses</h3>
            <p class="text-[11px] text-slate-400">Mode: <span class="text-blue-400 font-semibold">${l}</span></p>
          </div>
        </div>
        <span class="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full border border-slate-700 font-mono">
          ${a.length} Proses
        </span>
      </div>

      <!-- Field Kondisional: Time Quantum (Hanya untuk Round Robin) -->
      <div id="quantum-field-wrapper" class="${i?"block":"hidden"} p-3.5 rounded-xl bg-blue-950/30 border border-blue-800/40 space-y-2">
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
              ${a.map((m,o)=>this.renderRow(m,o,r,a.length)).join("")}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Action Buttons (Tambah, Contoh, Reset) -->
      <div class="flex flex-wrap items-center gap-2 pt-1">
        <button id="btn-add-process" class="flex-1 min-w-[120px] px-3 py-2 bg-slate-800 hover:bg-slate-700 text-blue-400 hover:text-blue-300 border border-slate-700 rounded-lg text-xs font-semibold flex items-center justify-center space-x-1.5 transition-all">
          <i data-lucide="plus" class="w-3.5 h-3.5"></i>
          <span>Tambah Proses</span>
        </button>

        <button id="btn-load-sample" class="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all" title="Muat Data Contoh PRD (P1: AT 0, BT 5; P2: AT 1, BT 3; P3: AT 2, BT 4)">
          <i data-lucide="file-text" class="w-3.5 h-3.5 text-amber-400"></i>
          <span>Data Contoh</span>
        </button>

        <button id="btn-reset-process" class="px-3 py-2 bg-slate-800/60 hover:bg-red-950/40 text-slate-400 hover:text-red-400 border border-slate-700/80 rounded-lg text-xs font-medium flex items-center space-x-1 transition-all" title="Reset Data Proses">
          <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
          <span>Reset</span>
        </button>
      </div>

      <!-- Primary Action: Hitung Simulasi -->
      <div class="pt-2">
        <button id="btn-run-simulation" class="w-full py-2.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-600/25 flex items-center justify-center space-x-2 transition-all">
          <i data-lucide="play" class="w-4 h-4 fill-current"></i>
          <span>Hitung Simulasi (${l})</span>
        </button>
      </div>

      <!-- Alert & Notification Container -->
      <div id="process-alert-container" class="space-y-2 empty:hidden"></div>
    `,this.attachEventListeners(s,t),I()},renderRow(e,t,s,r){const i=this.pidColors[t%this.pidColors.length],a=r>1;return`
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
        ${s?`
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
            class="btn-delete-proc p-1.5 rounded text-slate-500 hover:text-red-400 hover:bg-red-950/40 transition-colors ${a?"":"opacity-30 cursor-not-allowed hover:text-slate-500 hover:bg-transparent"}" 
            data-index="${t}"
            ${a?'title="Hapus proses ini"':'disabled title="Minimal 1 proses harus tersedia"'}
          >
            <i data-lucide="trash-2" class="w-3.5 h-3.5 pointer-events-none"></i>
          </button>
        </td>
      </tr>
    `},attachEventListeners(e,t){const s=this,r=e.querySelector("#input-time-quantum");r&&r.addEventListener("input",m=>{t.timeQuantum=parseInt(m.target.value,10)||0}),e.querySelectorAll(".input-proc-pid").forEach(m=>{m.addEventListener("input",o=>{const b=parseInt(o.target.getAttribute("data-index"),10);t.processes[b]&&(t.processes[b].pid=o.target.value.trim().toUpperCase())})}),e.querySelectorAll(".input-proc-at").forEach(m=>{m.addEventListener("input",o=>{const b=parseInt(o.target.getAttribute("data-index"),10);t.processes[b]&&(t.processes[b].arrivalTime=o.target.value===""?"":Number(o.target.value))})}),e.querySelectorAll(".input-proc-bt").forEach(m=>{m.addEventListener("input",o=>{const b=parseInt(o.target.getAttribute("data-index"),10);t.processes[b]&&(t.processes[b].burstTime=o.target.value===""?"":Number(o.target.value))})}),e.querySelectorAll(".input-proc-priority").forEach(m=>{m.addEventListener("input",o=>{const b=parseInt(o.target.getAttribute("data-index"),10);t.processes[b]&&(t.processes[b].priority=o.target.value===""?"":Number(o.target.value))})}),e.querySelectorAll(".btn-delete-proc").forEach(m=>{m.addEventListener("click",o=>{const b=parseInt(m.getAttribute("data-index"),10);t.processes.length>1?(t.processes.splice(b,1),s.render(e,t),s.clearAlert(e)):s.showAlert(e,"error",["Minimal satu proses harus tersedia dalam simulasi."])})});const i=e.querySelector("#btn-add-process");i&&i.addEventListener("click",()=>{const m=t.processes.length+1;t.processes.push({pid:`P${m}`,arrivalTime:0,burstTime:2,priority:m}),s.render(e,t),s.clearAlert(e)});const a=e.querySelector("#btn-load-sample");a&&a.addEventListener("click",()=>{t.processes=JSON.parse(JSON.stringify(s.sampleData)),t.timeQuantum=2,s.render(e,t),s.showAlert(e,"success",["Data contoh berhasil dimuat (P1: AT 0, BT 5; P2: AT 1, BT 3; P3: AT 2, BT 4)."])});const n=e.querySelector("#btn-reset-process");n&&n.addEventListener("click",()=>{t.processes=[{pid:"P1",arrivalTime:0,burstTime:5,priority:1}],t.timeQuantum=2,t.simulationResult=null,L.renderPlaceholder("gantt-chart-container"),D.renderPlaceholder("results-table-container"),F.renderPlaceholder("step-explanation-container"),s.render(e,t),s.showAlert(e,"info",["Data proses dan hasil perhitungan lama telah direset."])});const l=e.querySelector("#btn-run-simulation");l&&l.addEventListener("click",()=>{s.handleRunSimulation(e,t)})},renderSimulationOutput(e,t,s,r){t.simulationResult=s,L.render("gantt-chart-container",s.ganttChart,s.totalExecutionTime),D.render("results-table-container",s),F.render("step-explanation-container",s.steps,s.algorithmName),this.showAlert(e,"success",r)},handleRunSimulation(e,t){const s=_.validateProcesses(t.processes,t.selectedAlgorithm,t.timeQuantum);if(!s.isValid){this.showAlert(e,"error",s.errors);return}const i={fcfs:()=>{const l=q(t.processes);return{result:l,messages:[`Simulasi FCFS (FIFO) berhasil dihitung (${l.processResults.length} proses).`,`Rata-rata: Waiting Time = ${l.averageWaitingTime}u | Turnaround Time = ${l.averageTurnaroundTime}u | Response Time = ${l.averageResponseTime}u`,"Hasil visualisasi Gantt Chart, tabel metrik, dan log langkah telah diperbarui."]}},sjf:()=>{const l=H(t.processes);return{result:l,messages:[`Simulasi SJF Non-Preemptive berhasil dihitung (${l.processResults.length} proses).`,`Rata-rata: Waiting Time = ${l.averageWaitingTime}u | Turnaround Time = ${l.averageTurnaroundTime}u | Response Time = ${l.averageResponseTime}u`,"Hasil visualisasi Gantt Chart, tabel metrik, dan log langkah telah diperbarui."]}},priority:()=>{const l=O(t.processes);return{result:l,messages:[`Simulasi Priority Scheduling Non-Preemptive berhasil dihitung (${l.processResults.length} proses).`,`Rata-rata: Waiting Time = ${l.averageWaitingTime}u | Turnaround Time = ${l.averageTurnaroundTime}u | Response Time = ${l.averageResponseTime}u`,"Hasil visualisasi Gantt Chart, tabel metrik, dan log langkah telah diperbarui."]}},"round-robin":()=>{const l=G(t.processes,t.timeQuantum);return{result:l,messages:[`Simulasi Round Robin (Time Quantum = ${l.timeQuantum}) berhasil dihitung (${l.processResults.length} proses).`,`Rata-rata: Waiting Time = ${l.averageWaitingTime}u | Turnaround Time = ${l.averageTurnaroundTime}u | Response Time = ${l.averageResponseTime}u`,"Setiap potongan time slice telah divisualisasikan secara terpisah pada Gantt Chart."]}},hrn:()=>{const l=V(t.processes);return{result:l,messages:[`Simulasi HRN (Highest Response Ratio Next) berhasil dihitung (${l.processResults.length} proses).`,`Rata-rata: Waiting Time = ${l.averageWaitingTime}u | Turnaround Time = ${l.averageTurnaroundTime}u | Response Time = ${l.averageResponseTime}u`,"Rincian Response Ratio setiap proses pada setiap momen keputusan ditampilkan pada log langkah."]}}}[t.selectedAlgorithm];if(i){const{result:l,messages:m}=i();this.renderSimulationOutput(e,t,l,m);return}const a=t.processes.length,n=t.selectedAlgorithm.toUpperCase();this.showAlert(e,"info",[`Validasi Berhasil: ${a} proses valid dan tersimpan di memori state.`,`Algoritma [${n}] dijadwalkan pada tahap pengembangan berikutnya.`])},showAlert(e,t,s=[]){const r=e.querySelector("#process-alert-container");if(!r)return;if(s.length===0){r.innerHTML="";return}const i={error:{bg:"bg-red-950/40 border-red-800/60 text-red-300",icon:"alert-circle",title:"Input Tidak Valid"},success:{bg:"bg-emerald-950/40 border-emerald-800/60 text-emerald-300",icon:"check-circle-2",title:"Siap Disimulasikan"},info:{bg:"bg-blue-950/40 border-blue-800/60 text-blue-300",icon:"info",title:"Informasi"}},a=i[t]||i.info;r.innerHTML=`
      <div class="p-3 rounded-xl border ${a.bg} text-xs space-y-1.5 fade-in">
        <div class="flex items-center space-x-1.5 font-bold">
          <i data-lucide="${a.icon}" class="w-4 h-4 shrink-0"></i>
          <span>${a.title}</span>
        </div>
        <ul class="list-disc list-inside space-y-1 pl-1 text-[11px] leading-relaxed">
          ${s.map(n=>`<li>${n}</li>`).join("")}
        </ul>
      </div>
    `,I()},clearAlert(e){const t=e.querySelector("#process-alert-container");t&&(t.innerHTML="")}},X={chartInstances:{},defaultBenchmarkData:[{pid:"P1",arrivalTime:0,burstTime:6,priority:3},{pid:"P2",arrivalTime:1,burstTime:4,priority:1},{pid:"P3",arrivalTime:2,burstTime:2,priority:2},{pid:"P4",arrivalTime:3,burstTime:5,priority:4}],runAllBenchmarks(e,t=2){const s=q(e),r=H(e),i=O(e),a=G(e,t),n=V(e);return[{key:"fcfs",name:"FCFS (FIFO)",type:"Non-Preemptive",special:"Urutan Kedatangan",result:s},{key:"sjf",name:"SJF Non-Preemptive",type:"Non-Preemptive",special:"Burst Time Terkecil",result:r},{key:"priority",name:"Priority Scheduling",type:"Non-Preemptive",special:"Angka Prioritas",result:i},{key:"round-robin",name:`Round Robin (q=${t})`,type:"Preemptive",special:`Time Quantum = ${t}`,result:a},{key:"hrn",name:"HRN",type:"Non-Preemptive",special:"Highest Response Ratio",result:n}]},render(e,t,s={}){const r=typeof e=="string"?document.getElementById(e):e;if(!r)return;let i=t.processes;(!i||i.length===0)&&(i=this.defaultBenchmarkData,t.processes=JSON.parse(JSON.stringify(this.defaultBenchmarkData)));const a=Math.max(1,parseInt(t.timeQuantum,10)||2),n=this.runAllBenchmarks(i,a),l=Math.min(...n.map(u=>u.result.averageWaitingTime)),m=Math.min(...n.map(u=>u.result.averageTurnaroundTime)),o=Math.min(...n.map(u=>u.result.averageResponseTime)),b=n.filter(u=>u.result.averageWaitingTime===l).map(u=>u.name).join(", "),d=n.filter(u=>u.result.averageTurnaroundTime===m).map(u=>u.name).join(", "),c=n.filter(u=>u.result.averageResponseTime===o).map(u=>u.name).join(", ");r.innerHTML=`
      <!-- Header Section -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div class="flex items-center space-x-2">
            <span class="px-2.5 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-[11px] font-semibold uppercase">
              Benchmarking Engine
            </span>
            <span class="text-xs text-slate-400">• 5 Algoritma Unik</span>
          </div>
          <h2 class="text-xl md:text-2xl font-bold text-white mt-1">Algorithm Comparison</h2>
          <p class="text-xs text-slate-400">Evaluasi performa FCFS, SJF, Priority, Round Robin, dan HRN pada dataset proses yang identik</p>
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
            ${i.map(u=>`
              <span class="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-xs font-mono text-slate-200">
                <strong class="text-blue-400">${u.pid}</strong>
                <span class="text-slate-400 text-[11px]">(AT:${u.arrivalTime}, BT:${u.burstTime}, Prio:${u.priority??1})</span>
              </span>
            `).join("")}
          </div>
        </div>

        <!-- Parameter Time Quantum Control untuk Round Robin -->
        <div class="flex items-center space-x-2 shrink-0 bg-slate-800/80 p-2 rounded-xl border border-slate-700">
          <label for="compare-input-tq" class="text-xs font-semibold text-blue-300">Time Quantum (RR):</label>
          <input 
            type="number" 
            id="compare-input-tq" 
            min="1" 
            step="1" 
            value="${a}" 
            class="w-16 bg-slate-900 border border-slate-600 rounded px-2 py-1 text-xs text-white font-mono text-center focus:outline-none focus:border-blue-500"
          >
          <button id="btn-update-tq" class="px-2 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs font-medium">Update</button>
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
            <p class="text-xs text-slate-400">Rata-rata Waktu Tunggu: <strong class="text-amber-400 font-mono text-sm">${l}</strong> unit waktu</p>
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
            <h4 class="text-base font-extrabold text-white group-hover:text-emerald-400 transition-colors">${d}</h4>
            <p class="text-xs text-slate-400">Rata-rata Turnaround Time: <strong class="text-emerald-400 font-mono text-sm">${m}</strong> unit waktu</p>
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
            <span>Tabel Perbandingan 5 Algoritma</span>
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
                <th class="py-3 px-3 text-amber-400 text-center">Avg Waiting Time (AWT)</th>
                <th class="py-3 px-3 text-emerald-400 text-center">Avg Turnaround Time (ATAT)</th>
                <th class="py-3 px-3 text-blue-400 text-center">Avg Response Time (ART)</th>
                <th class="py-3 px-3 text-slate-300 text-center">Total Durasi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/60 text-slate-200 text-xs">
              ${n.map(u=>{const w=u.result.averageWaitingTime===l,p=u.result.averageTurnaroundTime===m,h=u.result.averageResponseTime===o;return`
                  <tr class="hover:bg-slate-800/40 transition-colors">
                    <td class="py-3 px-4 font-bold text-white flex items-center space-x-2">
                      <span>${u.name}</span>
                    </td>
                    <td class="py-3 px-3">
                      <span class="badge-pill ${u.type==="Preemptive"?"bg-blue-950 text-blue-400 border border-blue-800/40":"bg-slate-800 text-slate-400 border border-slate-700/60"} text-[10px]">
                        ${u.type}
                      </span>
                    </td>
                    <td class="py-3 px-3 text-slate-400 text-[11px]">${u.special}</td>
                    <td class="py-3 px-3 font-mono text-center ${w?"text-amber-400 font-bold bg-amber-500/10 rounded-lg":"text-slate-300"}">
                      <span>${u.result.averageWaitingTime}</span>
                      ${w?'<span class="text-[9px] ml-1 bg-amber-500/20 text-amber-300 px-1 py-0.5 rounded font-sans">Terbaik</span>':""}
                    </td>
                    <td class="py-3 px-3 font-mono text-center ${p?"text-emerald-400 font-bold bg-emerald-500/10 rounded-lg":"text-slate-300"}">
                      <span>${u.result.averageTurnaroundTime}</span>
                      ${p?'<span class="text-[9px] ml-1 bg-emerald-500/20 text-emerald-300 px-1 py-0.5 rounded font-sans">Terbaik</span>':""}
                    </td>
                    <td class="py-3 px-3 font-mono text-center ${h?"text-blue-400 font-bold bg-blue-500/10 rounded-lg":"text-slate-300"}">
                      <span>${u.result.averageResponseTime}</span>
                      ${h?'<span class="text-[9px] ml-1 bg-blue-500/20 text-blue-300 px-1 py-0.5 rounded font-sans">Terbaik</span>':""}
                    </td>
                    <td class="py-3 px-3 font-mono text-center text-slate-400">${u.result.totalExecutionTime}u</td>
                  </tr>
                `}).join("")}
            </tbody>
          </table>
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
            <div class="flex items-center space-x-3 text-[11px] font-mono">
              <span class="flex items-center space-x-1 text-amber-400"><span class="w-2.5 h-2.5 rounded bg-amber-500 inline-block"></span><span>Avg WT</span></span>
              <span class="flex items-center space-x-1 text-emerald-400"><span class="w-2.5 h-2.5 rounded bg-emerald-500 inline-block"></span><span>Avg TAT</span></span>
              <span class="flex items-center space-x-1 text-blue-400"><span class="w-2.5 h-2.5 rounded bg-blue-500 inline-block"></span><span>Avg RT</span></span>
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
      </div>
    `,this.attachEventListeners(r,t,s),this.renderCharts(n),I()},renderCharts(e){if(typeof Chart>"u"){console.warn("Library Chart.js tidak ditemukan, grafik dilewati.");return}Object.values(this.chartInstances).forEach(b=>{b&&typeof b.destroy=="function"&&b.destroy()}),this.chartInstances={};const t=e.map(b=>b.name),s=e.map(b=>b.result.averageWaitingTime),r=e.map(b=>b.result.averageTurnaroundTime),i=e.map(b=>b.result.averageResponseTime),a={responsive:!0,maintainAspectRatio:!1,plugins:{legend:{labels:{color:"#94A3B8",font:{family:"Poppins",size:11}}},tooltip:{backgroundColor:"#1E293B",titleColor:"#F8FAFC",bodyColor:"#94A3B8",borderColor:"#334155",borderWidth:1,padding:10}},scales:{x:{grid:{color:"rgba(51, 65, 85, 0.4)"},ticks:{color:"#94A3B8",font:{family:"Poppins",size:10}}},y:{beginAtZero:!0,grid:{color:"rgba(51, 65, 85, 0.4)"},ticks:{color:"#94A3B8",font:{family:"Poppins",size:10}}}}},n=document.getElementById("consolidated-comparison-chart");n&&(this.chartInstances.consolidated=new Chart(n,{type:"bar",data:{labels:t,datasets:[{label:"Avg Waiting Time (AWT)",data:s,backgroundColor:"rgba(245, 158, 11, 0.75)",borderColor:"#F59E0B",borderWidth:1.5,borderRadius:6},{label:"Avg Turnaround Time (ATAT)",data:r,backgroundColor:"rgba(16, 185, 129, 0.75)",borderColor:"#10B981",borderWidth:1.5,borderRadius:6},{label:"Avg Response Time (ART)",data:i,backgroundColor:"rgba(59, 130, 246, 0.75)",borderColor:"#3B82F6",borderWidth:1.5,borderRadius:6}]},options:a}));const l=document.getElementById("chart-awt");l&&(this.chartInstances.awt=new Chart(l,{type:"bar",data:{labels:["FCFS","SJF","Priority","RR","HRN"],datasets:[{label:"AWT",data:s,backgroundColor:"#F59E0BDD",borderRadius:6}]},options:{...a,plugins:{...a.plugins,legend:{display:!1}}}}));const m=document.getElementById("chart-atat");m&&(this.chartInstances.atat=new Chart(m,{type:"bar",data:{labels:["FCFS","SJF","Priority","RR","HRN"],datasets:[{label:"ATAT",data:r,backgroundColor:"#10B981DD",borderRadius:6}]},options:{...a,plugins:{...a.plugins,legend:{display:!1}}}}));const o=document.getElementById("chart-art");o&&(this.chartInstances.art=new Chart(o,{type:"bar",data:{labels:["FCFS","SJF","Priority","RR","HRN"],datasets:[{label:"ART",data:i,backgroundColor:"#3B82F6DD",borderRadius:6}]},options:{...a,plugins:{...a.plugins,legend:{display:!1}}}}))},attachEventListeners(e,t,s={}){const r=this,i=e.querySelector("#btn-compare-edit-data");i&&i.addEventListener("click",()=>{typeof s.onEditData=="function"&&s.onEditData()});const a=e.querySelector("#btn-compare-re-run");a&&a.addEventListener("click",()=>{r.render(e,t,s)});const n=e.querySelector("#btn-update-tq"),l=e.querySelector("#compare-input-tq");n&&l&&n.addEventListener("click",()=>{const m=parseInt(l.value,10);!isNaN(m)&&m>0&&(t.timeQuantum=m,r.render(e,t,s))})}},Q={modules:[{id:"basics",code:"A",title:"Dasar CPU Scheduling",subtitle:"Konsep fundamental penjadwalan prosesor",badge:"Konsep Dasar",accentColor:"blue",isImplemented:!1,phaseLabel:"Tahap 2",algorithmKey:null,topics:["Pengertian CPU Scheduling","Tujuan & Fungsi CPU Scheduling","Process, CPU Burst, dan I/O Burst","Ready Queue & Dispatcher","Perbedaan Preemptive & Non-Preemptive"]},{id:"metrics",code:"B",title:"Parameter dan Metrik",subtitle:"Variabel waktu dan rumus evaluasi performa",badge:"Rumus & Metrik",accentColor:"emerald",isImplemented:!1,phaseLabel:"Tahap 2",algorithmKey:null,topics:["Arrival Time (AT) & Burst Time (BT)","Completion Time (CT)","Turnaround Time (TAT = CT - AT)","Waiting Time (WT = TAT - BT)","Response Time (RT = First Start - AT)"]},{id:"fcfs",code:"C",title:"FCFS / FIFO Scheduling",subtitle:"First-Come, First-Served (First-In, First-Out)",badge:"Non-Preemptive",accentColor:"blue",isImplemented:!0,phaseLabel:"Tersedia",algorithmKey:"fcfs",estimatedMinutes:10,topics:["Pengertian & Prinsip Antrean FIFO","Aturan Tie-Breaker & Penanganan CPU IDLE","Rumus CT, TAT, WT, RT","Contoh Soal Lengkap & Gantt Chart","Convoy Effect, Kelebihan, Kekurangan & Kesalahan Umum"],content:{definition:"First-Come, First-Served (FCFS), atau dikenal juga sebagai First-In, First-Out (FIFO), adalah algoritma penjadwalan CPU paling sederhana yang mengalokasikan prosesor kepada proses berdasarkan urutan waktu kedatangannya di Ready Queue. Proses yang tiba lebih dahulu akan dilayani dan dieksekusi lebih dahulu sampai selesai.",howItWorks:["Setiap proses yang masuk ke sistem dan siap dieksekusi ditempatkan di ekor antrean FIFO (Ready Queue).","Proses diurutkan berdasarkan Arrival Time (AT) dari nilai terkecil ke terbesar. Jika dua atau lebih proses tiba pada waktu yang sama (AT identik), aturan tie-breaker menggunakan urutan kedatangan/input lebih awal.","Ketika CPU bebas (idle), proses paling depan di Ready Queue diambil untuk dieksekusi.","Karena bersifat Non-Preemptive, proses yang sedang memegang CPU tidak dapat dihentikan atau disela oleh proses baru hingga seluruh Burst Time (BT) proses tersebut tuntas.","Apabila pada waktu tertentu belum ada proses yang tiba di Ready Queue sementara masih ada proses yang dijadwalkan datang, CPU berada dalam status IDLE hingga waktu kedatangan proses berikutnya."],characteristics:[{label:"Sifat Eksekusi",value:"Non-Preemptive (berjalan hingga selesai tanpa interupsi)"},{label:"Struktur Antrean",value:"FIFO Queue (First-In, First-Out)"},{label:"Kriteria Pemilihan",value:"Arrival Time (AT) terkecil"},{label:"Risiko Starvation",value:"Tidak ada (setiap proses pasti mendapat giliran)"}],formulas:[{name:"Completion Time (CT)",formula:"CT = Waktu Mulai Eksekusi + Burst Time (BT)",note:"Titik waktu saat proses selesai dieksekusi seluruhnya oleh CPU."},{name:"Turnaround Time (TAT)",formula:"TAT = CT − AT",note:"Total durasi proses berada di dalam sistem sejak tiba hingga selesai."},{name:"Waiting Time (WT)",formula:"WT = TAT − BT",note:"Total waktu proses menunggu di Ready Queue (pada FCFS Non-Preemptive juga sama dengan Waktu Mulai − AT)."},{name:"Response Time (RT)",formula:"RT = First Start Time − AT",note:"Selisih waktu pertama kali proses mendapat CPU dengan waktu kedatangannya. Pada algoritma Non-Preemptive seperti FCFS, nilai RT selalu sama dengan WT."}],exampleCase:{description:"Diketahui 3 buah proses dengan data waktu kedatangan (Arrival Time) dan lama eksekusi (Burst Time) sebagai berikut:",processes:[{pid:"P1",arrivalTime:0,burstTime:5,priority:2},{pid:"P2",arrivalTime:1,burstTime:3,priority:1},{pid:"P3",arrivalTime:2,burstTime:4,priority:3}],steps:[{time:0,title:"t = 0: Memilih Proses Pertama (P1)",readyQueue:["P1 (AT=0, BT=5)"],detail:"Pada t=0, hanya proses P1 yang sudah tiba di Ready Queue. CPU mengalokasikan eksekusi kepada P1 selama Burst Time-nya (5 satuan waktu). P1 berjalan non-preemptive dari t=0 hingga t=5."},{time:5,title:"t = 5: P1 Selesai, Memilih P2",readyQueue:["P2 (AT=1, BT=3)","P3 (AT=2, BT=4)"],detail:"Saat P1 selesai pada t=5, proses P2 (tiba di t=1) dan P3 (tiba di t=2) sudah mengantre di Ready Queue. Berdasarkan prinsip FCFS, P2 dipilih karena tiba lebih awal daripada P3 (AT 1 < AT 2). P2 dieksekusi dari t=5 hingga t=8."},{time:8,title:"t = 8: P2 Selesai, Memilih P3",readyQueue:["P3 (AT=2, BT=4)"],detail:"Setelah P2 selesai pada t=8, tersisa proses P3 di Ready Queue. P3 mulai dieksekusi pada t=8 selama 4 satuan waktu hingga selesai pada t=12."}],ganttChart:[{pid:"P1",start:0,end:5,duration:5,color:"#3B82F6"},{pid:"P2",start:5,end:8,duration:3,color:"#10B981"},{pid:"P3",start:8,end:12,duration:4,color:"#F59E0B"}],totalTime:12,results:[{pid:"P1",at:0,bt:5,firstStart:0,ct:5,tat:5,tatCalc:"5 − 0 = 5",wt:0,wtCalc:"5 − 5 = 0",rt:0,rtCalc:"0 − 0 = 0"},{pid:"P2",at:1,bt:3,firstStart:5,ct:8,tat:7,tatCalc:"8 − 1 = 7",wt:4,wtCalc:"7 − 3 = 4",rt:4,rtCalc:"5 − 1 = 4"},{pid:"P3",at:2,bt:4,firstStart:8,ct:12,tat:10,tatCalc:"12 − 2 = 10",wt:6,wtCalc:"10 − 4 = 6",rt:6,rtCalc:"8 − 2 = 6"}],averages:{awt:3.33,awtFormula:"(0 + 4 + 6) / 3 = 10 / 3 = 3.33",atat:7.33,atatFormula:"(5 + 7 + 10) / 3 = 22 / 3 = 7.33",art:3.33,artFormula:"(0 + 4 + 6) / 3 = 10 / 3 = 3.33"}},pros:["Sangat mudah dipahami dan diimplementasikan menggunakan struktur data antrean (queue) sederhana.","Overhead penjadwalan minimal karena tidak memerlukan perhitungan ulang prioritas atau pemindahan konteks (context switch) di tengah eksekusi.","Bebas dari masalah starvation karena setiap proses yang masuk antrean pasti akan mendapatkan CPU pada gilirannya."],cons:["Rentan terhadap Convoy Effect: proses dengan Burst Time kecil harus menunggu sangat lama apabila berada di belakang proses berdurasi Burst Time besar.","Average Waiting Time (AWT) umumnya tidak optimal dibandingkan algoritma SJF.","Kurang cocok untuk sistem interaktif atau time-sharing yang membutuhkan Response Time cepat bagi banyak pengguna sekaligus."],commonMistakes:["Lupa mengurutkan tabel soal berdasarkan Arrival Time terlebih dahulu (langsung mengeksekusi sesuai urutan baris tabel padahal Arrival Time acak).","Menganggap waktu mulai selalu t=0 meskipun proses paling awal tiba pada AT > 0 (seharusnya ada blok CPU IDLE terlebih dahulu).","Keliru menghitung Turnaround Time dengan langsung menggunakan nilai CT tanpa dikurangi Arrival Time (TAT = CT − AT, bukan TAT = CT).","Tertukar antara Waiting Time (WT) dan Completion Time (CT), atau lupa mengurangkan Burst Time dari TAT (WT = TAT − BT)."],simulatorPreset:{algorithm:"fcfs",timeQuantum:2,processes:[{pid:"P1",arrivalTime:0,burstTime:5,priority:2},{pid:"P2",arrivalTime:1,burstTime:3,priority:1},{pid:"P3",arrivalTime:2,burstTime:4,priority:3}]}}},{id:"sjf",code:"D",title:"SJF Non-Preemptive",subtitle:"Shortest Job First Scheduling",badge:"Non-Preemptive",accentColor:"emerald",isImplemented:!1,phaseLabel:"Tahap 2",algorithmKey:"sjf",topics:["Pengertian Shortest Job First","Cara Memilih Burst Time Terkecil dari Ready Queue","Sifat Non-Preemptive & Tie-Breaker","Contoh Perhitungan & Gantt Chart","Kelebihan, Kekurangan & Starvation"]},{id:"priority",code:"E",title:"Priority Scheduling",subtitle:"Penjadwalan Berbasis Prioritas Non-Preemptive",badge:"Non-Preemptive",accentColor:"amber",isImplemented:!1,phaseLabel:"Tahap 2",algorithmKey:"priority",topics:["Pengertian & Konvensi Nilai Priority","Aturan Pemilihan Proses yang Sudah Tiba","Contoh Perhitungan Lengkap","Masalah Starvation & Solusi Aging","Kelebihan & Kekurangan"]},{id:"round-robin",code:"F",title:"Round Robin Scheduling",subtitle:"Time-Sharing Preemptive dengan Time Quantum",badge:"Preemptive",accentColor:"blue",isImplemented:!1,phaseLabel:"Tahap 2",algorithmKey:"round-robin",topics:["Konsep Preemptive & Time Quantum","Mekanisme Ready Queue Sirkular","Pelacakan Remaining Burst Time","Aturan Kedatangan Proses Baru vs Preemption","Contoh Perhitungan & Perbedaan WT dengan RT"]},{id:"hrn",code:"G",title:"HRN Scheduling",subtitle:"Highest Response Ratio Next",badge:"Non-Preemptive",accentColor:"indigo",isImplemented:!1,phaseLabel:"Tahap 2",algorithmKey:"hrn",topics:["Pengertian & Motivasi HRN (Dynamic Aging)","Rumus Response Ratio RR = (WT + BT) / BT","Perhitungan Ulang RR Setiap Keputusan CPU","Contoh Soal Lengkap & Gantt Chart","Kelebihan, Kekurangan & Pencegahan Starvation"]}],getAllModules(){return this.modules},getModuleById(e){return this.modules.find(t=>t.id===e)||null}},E={STORAGE_KEY:"cpu_scheduling_learning_progress_v1",getDefaultState(){return{completedModules:[],quizStats:{},lastVisitedModule:null,updatedAt:null}},getProgress(){try{const e=typeof globalThis<"u"?globalThis.localStorage:null;if(!e)return this.getDefaultState();const t=e.getItem(this.STORAGE_KEY);if(!t)return this.getDefaultState();const s=JSON.parse(t);return{completedModules:Array.isArray(s.completedModules)?s.completedModules:[],quizStats:s.quizStats&&typeof s.quizStats=="object"?s.quizStats:{},lastVisitedModule:s.lastVisitedModule||null,updatedAt:s.updatedAt||null}}catch(e){return console.warn("Gagal membaca progress belajar dari LocalStorage:",e),this.getDefaultState()}},saveProgress(e){try{const t=typeof globalThis<"u"?globalThis.localStorage:null;if(!t)return!1;const s={...e,updatedAt:new Date().toISOString()};return t.setItem(this.STORAGE_KEY,JSON.stringify(s)),!0}catch(t){return console.warn("Gagal menyimpan progress belajar ke LocalStorage:",t),!1}},isModuleCompleted(e){return this.getProgress().completedModules.includes(e)},markModuleCompleted(e){if(!e)return this.getProgress();const t=this.getProgress();return t.completedModules.includes(e)||t.completedModules.push(e),t.lastVisitedModule=e,this.saveProgress(t),t},toggleModuleCompleted(e){if(!e)return this.getProgress();const t=this.getProgress(),s=t.completedModules.indexOf(e);return s===-1?t.completedModules.push(e):t.completedModules.splice(s,1),t.lastVisitedModule=e,this.saveProgress(t),t},setLastVisitedModule(e){const t=this.getProgress();return t.lastVisitedModule=e,this.saveProgress(t),t},saveQuizScore(e,t,s,r){if(!e)return this.getProgress();const i=this.getProgress(),a=i.quizStats[e]||{bestScore:0,attempts:0},n=Math.max(0,Math.min(100,Math.round(t)));return i.quizStats[e]={lastScore:n,bestScore:Math.max(a.bestScore||0,n),correctCount:s,totalQuestions:r,attempts:(a.attempts||0)+1,lastAttemptAt:new Date().toISOString()},this.saveProgress(i),i},getOverallStats(e=7){const t=this.getProgress(),s=t.completedModules.length,r=e>0?Math.round(s/e*100):0,i=Object.values(t.quizStats||{}),a=i.length,n=i.length>0?Math.max(...i.map(m=>m.bestScore||0)):0,l=i.length>0?i[i.length-1].lastScore:null;return{completedCount:s,totalModules:e,percentage:r,quizzesCompleted:a,bestQuizScore:n,lastQuizScore:l,lastVisitedModule:t.lastVisitedModule}},resetProgress(){const e=this.getDefaultState();return this.saveProgress(e),e}},Y={internalState:{subView:"dashboard",activeModuleId:"fcfs"},render(e,t,s={}){const r=typeof e=="string"?document.getElementById(e):e;if(!r)return;const i=Q.getAllModules(),a=E.getProgress(),n=E.getOverallStats(i.length);r.innerHTML=`
      ${this.renderSubNavBar()}
      <div id="learning-subview-content" class="space-y-6 fade-in">
        ${this.renderSubViewContent(i,a,n,t)}
      </div>
    `,this.attachEventListeners(r,t,s),I()},renderSubNavBar(){const e=this.internalState.subView;return`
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
          ${[{id:"dashboard",label:"Beranda Belajar",icon:"compass"},{id:"materials",label:"Materi Dasar",icon:"book-open"},{id:"tips",label:"Tips & Trik",icon:"lightbulb"},{id:"quiz",label:"Latihan Soal",icon:"clipboard-check"},{id:"step-learning",label:"Step-by-Step",icon:"footprints"}].map(s=>{const r=e===s.id;return`
              <button 
                data-learning-subview="${s.id}" 
                class="px-3 py-1.5 rounded-lg font-medium flex items-center space-x-1.5 transition-all ${r?"bg-blue-600 text-white shadow-sm":"text-slate-400 hover:text-white hover:bg-slate-800/70"}"
              >
                <i data-lucide="${s.icon}" class="w-3.5 h-3.5"></i>
                <span>${s.label}</span>
              </button>
            `}).join("")}
        </div>
      </div>
    `},renderSubViewContent(e,t,s,r){switch(this.internalState.subView){case"materials":return this.renderMaterialsView(e,t);case"tips":return this.renderUpcomingSection({icon:"lightbulb",color:"amber",phase:"Tahap 3",title:"Tips & Trik Pengerjaan Soal CPU Scheduling",description:"Panduan praktis menyusun Gantt Chart, menentukan proses siap di Ready Queue, rumus cepat CT/TAT/WT/RT, penanganan CPU IDLE, strategi ujian manual, dan pengecekan kesalahan umum.",plannedTopics:["Cara Cepat Menyusun Gantt Chart Tanpa Salah Garis Waktu","Strategi Menentukan Proses Siap (Arrival Time vs Current Time)","Tips Khusus FCFS, SJF, Priority, Round Robin, & HRN","Cara Mengatasi Celah CPU IDLE & Tie-Breaker Saat Ujian","Daftar Kesalahan Umum Mahasiswa dan Cara Memverifikasi Hasil Akhir"]});case"quiz":return this.renderUpcomingSection({icon:"clipboard-check",color:"emerald",phase:"Tahap 4",title:"Latihan Soal Interaktif & Evaluasi Pemahaman",description:"Uji penguasaan materi melalui soal pilihan ganda, perhitungan CT/TAT/WT/RT, penentuan urutan eksekusi, penyusunan Gantt Chart, dan koreksi kesalahan hitung dengan pembahasan lengkap.",plannedTopics:["7 Kategori Latihan: Konsep, FCFS, SJF, Priority, Round Robin, HRN, & Metrik","3 Tingkat Kesulitan: Dasar, Menengah, dan Lanjutan","Minimal 5 Soal Terverifikasi per Algoritma","Pemeriksaan Jawaban Otomatis, Skor & Riwayat Skor Terbaik di LocalStorage","Pembahasan Lengkap Mengapa Jawaban Benar atau Salah"]});case"step-learning":return this.renderUpcomingSection({icon:"footprints",color:"purple",phase:"Tahap 5",title:"Step-by-Step Interactive Learning",description:"Pelajari eksekusi CPU detik demi detik secara interaktif. Amati perubahan Ready Queue, Remaining Burst Time, dan pembentukan Gantt Chart blok demi blok.",plannedTopics:["Kontrol Penuh: Langkah Berikutnya, Langkah Sebelumnya, Reset & Mulai dari Awal","Visualisasi Pembentukan Gantt Chart secara Bertahap","Pemantauan Ready Queue & Remaining Burst Time Tiap Transisi","Penjelasan Keputusan CPU di Setiap Titik Waktu",'Mode "Coba Data Sendiri" Menggunakan Engine Algoritma Asli']});case"dashboard":default:return this.renderDashboardView(e,t,s)}},renderDashboardView(e,t,s){return`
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
              <span class="text-xs font-mono font-bold text-blue-400">${s.percentage}%</span>
            </div>

            <!-- Progress Bar -->
            <div class="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700/60">
              <div 
                class="h-full bg-gradient-to-r from-blue-600 to-emerald-500 rounded-full transition-all duration-500"
                style="width: ${s.percentage}%"
              ></div>
            </div>

            <div class="grid grid-cols-2 gap-2.5 text-[11px]">
              <div class="p-2.5 rounded-lg bg-slate-800/70 border border-slate-700/40">
                <span class="text-slate-400 block">Materi Selesai</span>
                <span class="text-sm font-bold font-mono text-white">${s.completedCount} / ${s.totalModules}</span>
              </div>
              <div class="p-2.5 rounded-lg bg-slate-800/70 border border-slate-700/40">
                <span class="text-slate-400 block">Skor Terbaik Kuis</span>
                <span class="text-sm font-bold font-mono text-emerald-400">${s.bestQuizScore>0?s.bestQuizScore+"%":"Belum Ada"}</span>
              </div>
            </div>

            <div class="flex items-center justify-between pt-1 text-[10px] text-slate-400 border-t border-slate-800">
              <span>Tersimpan otomatis di browser</span>
              ${s.completedCount>0||s.quizzesCompleted>0?`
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
                  Modul FCFS Aktif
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
                <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                  Tahap 3
                </span>
              </div>
              <h4 class="text-sm font-bold text-white group-hover:text-amber-400 transition-colors">Tips & Trik Ujian</h4>
              <p class="text-xs text-slate-400 leading-relaxed">
                Strategi menyusun Gantt Chart manual, mengatasi CPU IDLE, dan memverifikasi hitungan secara cepat.
              </p>
            </div>
            <div class="flex items-center justify-between text-xs font-semibold text-amber-400 pt-2 border-t border-slate-800">
              <span>Lihat Rencana Tips</span>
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
                <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                  Tahap 4
                </span>
              </div>
              <h4 class="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">Latihan Soal</h4>
              <p class="text-xs text-slate-400 leading-relaxed">
                Bank soal interaktif per algoritma dan metrik dengan penilaian otomatis serta pembahasan lengkap.
              </p>
            </div>
            <div class="flex items-center justify-between text-xs font-semibold text-emerald-400 pt-2 border-t border-slate-800">
              <span>Lihat Rencana Kuis</span>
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
                <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                  Tahap 5
                </span>
              </div>
              <h4 class="text-sm font-bold text-white group-hover:text-purple-400 transition-colors">Step-by-Step Learning</h4>
              <p class="text-xs text-slate-400 leading-relaxed">
                Simulasi bertahap tombol demi tombol untuk melihat Ready Queue, Remaining BT, dan Gantt Chart tumbuh.
              </p>
            </div>
            <div class="flex items-center justify-between text-xs font-semibold text-purple-400 pt-2 border-t border-slate-800">
              <span>Lihat Rencana Simulasi</span>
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
            ${s.completedCount} dari ${s.totalModules} Modul Selesai
          </span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          ${e.map(i=>{const a=t.completedModules.includes(i.id),n=i.isImplemented;return`
              <div 
                data-open-module="${i.id}" 
                class="dashboard-card p-5 flex flex-col justify-between space-y-4 cursor-pointer relative group ${n?"border-blue-500/30":"opacity-90"}"
              >
                <div class="space-y-3">
                  <div class="flex items-center justify-between gap-2">
                    <div class="flex items-center space-x-2">
                      <span class="w-7 h-7 rounded-lg font-mono text-xs font-bold flex items-center justify-center ${a?"bg-emerald-500/20 text-emerald-400 border border-emerald-500/40":n?"bg-blue-600/20 text-blue-400 border border-blue-500/40":"bg-slate-800 text-slate-400 border border-slate-700"}">
                        ${i.code}
                      </span>
                      <span class="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                        ${i.badge}
                      </span>
                    </div>

                    ${a?`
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
                        ${i.phaseLabel}
                      </span>
                    `}
                  </div>

                  <div>
                    <h4 class="text-sm font-bold text-white group-hover:text-blue-400 transition-colors">${i.title}</h4>
                    <p class="text-[11px] text-slate-400">${i.subtitle}</p>
                  </div>

                  <ul class="space-y-1 text-[11px] text-slate-300">
                    ${i.topics.slice(0,3).map(l=>`
                      <li class="flex items-start space-x-1.5">
                        <i data-lucide="chevron-right" class="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5"></i>
                        <span class="line-clamp-1">${l}</span>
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
    `},renderMaterialsView(e,t){const s=e.find(r=>r.id===this.internalState.activeModuleId)||e[2];return`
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
            ${e.map(r=>{const i=r.id===s.id,a=t.completedModules.includes(r.id);return`
                <button 
                  data-select-module="${r.id}" 
                  class="w-full text-left p-2.5 rounded-xl border transition-all flex items-center justify-between gap-2 ${i?"bg-blue-600/15 border-blue-500/50 text-white":"bg-slate-900/40 border-slate-800/80 text-slate-300 hover:bg-slate-800/70"}"
                >
                  <div class="flex items-center space-x-2.5 min-w-0">
                    <span class="w-6 h-6 rounded-md font-mono text-[11px] font-bold flex items-center justify-center shrink-0 ${i?"bg-blue-600 text-white":a?"bg-emerald-500/20 text-emerald-400":"bg-slate-800 text-slate-400"}">
                      ${r.code}
                    </span>
                    <div class="min-w-0">
                      <p class="text-xs font-semibold truncate">${r.title}</p>
                      <p class="text-[10px] ${r.isImplemented?"text-blue-400":"text-slate-500"}">
                        ${r.isImplemented?"Materi Lengkap":r.phaseLabel}
                      </p>
                    </div>
                  </div>
                  ${a?`
                    <i data-lucide="check-circle-2" class="w-4 h-4 text-emerald-400 shrink-0"></i>
                  `:""}
                </button>
              `}).join("")}
          </div>
        </aside>

        <!-- Konten Detail Modul Aktif -->
        <div class="lg:col-span-8 xl:col-span-9 space-y-6">
          ${s.isImplemented&&s.content?this.renderFullModuleContent(s,t):this.renderModuleScaffold(s)}
        </div>
      </div>
    `},renderFullModuleContent(e,t){const s=e.content,r=s.exampleCase,i=t.completedModules.includes(e.id);return`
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
          <p class="text-xs md:text-sm text-slate-300 leading-relaxed">${s.definition}</p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800">
          ${s.characteristics.map(a=>`
            <div class="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <span class="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">${a.label}</span>
              <span class="text-xs font-medium text-slate-200 mt-0.5 block">${a.value}</span>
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
          ${s.howItWorks.map((a,n)=>`
            <li class="flex items-start space-x-3 p-2.5 rounded-lg bg-slate-900/40 border border-slate-800/70">
              <span class="w-5 h-5 rounded-full bg-blue-600/20 text-blue-400 border border-blue-500/30 font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                ${n+1}
              </span>
              <span class="leading-relaxed">${a}</span>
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
          ${s.formulas.map(a=>`
            <div class="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 space-y-1.5">
              <span class="text-xs font-bold text-white block">${a.name}</span>
              <code class="block font-mono text-xs text-blue-400 bg-slate-950/70 px-2.5 py-1.5 rounded-lg border border-slate-800">${a.formula}</code>
              <p class="text-[11px] text-slate-400 leading-relaxed">${a.note}</p>
            </div>
          `).join("")}
        </div>
      </div>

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
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/60 text-slate-200">
                ${r.processes.map(a=>`
                  <tr>
                    <td class="py-2 px-4 font-bold text-blue-400">${a.pid}</td>
                    <td class="py-2 px-4">${a.arrivalTime}</td>
                    <td class="py-2 px-4">${a.burstTime}</td>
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
            ${r.steps.map((a,n)=>`
              <div class="p-3.5 rounded-xl bg-slate-900/50 border border-slate-800 space-y-1.5">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="text-xs font-bold text-white">${n+1}. ${a.title}</span>
                  <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-950 text-blue-400 border border-blue-800/40">
                    Ready Queue: ${a.readyQueue.join(" → ")}
                  </span>
                </div>
                <p class="text-xs text-slate-300 leading-relaxed">${a.detail}</p>
              </div>
            `).join("")}
          </div>
        </div>

        <!-- Gantt Chart Contoh -->
        <div class="space-y-2.5">
          <h4 class="text-xs font-bold uppercase tracking-wider text-slate-300">C. Gantt Chart Contoh</h4>
          <div class="overflow-x-auto pb-2">
            <div class="min-w-[420px]">
              <div class="flex items-stretch h-12 w-full rounded-xl overflow-hidden border border-slate-700/80 bg-slate-900">
                ${r.ganttChart.map(a=>`
                  <div 
                    class="flex flex-col items-center justify-center border-r border-slate-900/60 text-white font-mono"
                    style="flex: ${a.duration} 0 auto; min-width: 70px; background: linear-gradient(180deg, ${a.color}DD 0%, ${a.color} 100%);"
                  >
                    <span class="text-xs font-bold">${a.pid}</span>
                    <span class="text-[10px] opacity-85">${a.duration}u</span>
                  </div>
                `).join("")}
              </div>
              <div class="flex w-full pt-1.5 font-mono text-[11px] text-slate-400">
                ${r.ganttChart.map((a,n)=>{const l=n===r.ganttChart.length-1;return`
                    <div class="flex justify-between" style="flex: ${a.duration} 0 auto; min-width: 70px;">
                      <span class="font-semibold">${a.start}</span>
                      ${l?`<span class="font-bold text-emerald-400">${a.end}</span>`:""}
                    </div>
                  `}).join("")}
              </div>
            </div>
          </div>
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
                ${r.results.map(a=>`
                  <tr>
                    <td class="py-2.5 px-3 font-bold text-white">${a.pid}</td>
                    <td class="py-2.5 px-3">${a.at}</td>
                    <td class="py-2.5 px-3">${a.bt}</td>
                    <td class="py-2.5 px-3 font-bold text-blue-400">${a.ct}</td>
                    <td class="py-2.5 px-3 text-emerald-400">${a.tatCalc}</td>
                    <td class="py-2.5 px-3 text-amber-400">${a.wtCalc}</td>
                    <td class="py-2.5 px-3 text-purple-400">${a.rtCalc}</td>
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

      <!-- 5. Kelebihan & Kekurangan -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="dashboard-card p-5 space-y-3 border-t-2 border-t-emerald-500">
          <h3 class="text-sm font-bold text-emerald-400 flex items-center space-x-2">
            <i data-lucide="thumbs-up" class="w-4 h-4"></i>
            <span>5. Kelebihan ${e.title}</span>
          </h3>
          <ul class="space-y-2 text-xs text-slate-300">
            ${s.pros.map(a=>`
              <li class="flex items-start space-x-2">
                <i data-lucide="check" class="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5"></i>
                <span class="leading-relaxed">${a}</span>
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
            ${s.cons.map(a=>`
              <li class="flex items-start space-x-2">
                <i data-lucide="x" class="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5"></i>
                <span class="leading-relaxed">${a}</span>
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
          ${s.commonMistakes.map(a=>`
            <li class="flex items-start space-x-2 p-2.5 rounded-lg bg-slate-900/60 border border-amber-900/30">
              <i data-lucide="alert-circle" class="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5"></i>
              <span class="leading-relaxed">${a}</span>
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
            ${e.topics.map((t,s)=>`
              <div class="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center space-x-2.5 text-xs text-slate-300">
                <span class="w-5 h-5 rounded-md bg-slate-800 text-slate-400 font-mono text-[10px] font-bold flex items-center justify-center shrink-0">
                  ${s+1}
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
    `},renderUpcomingSection({icon:e,color:t,phase:s,title:r,description:i,plannedTopics:a}){const n={amber:"border-t-amber-500 text-amber-400 bg-amber-500/10 border-amber-500/30",emerald:"border-t-emerald-500 text-emerald-400 bg-emerald-500/10 border-emerald-500/30",purple:"border-t-purple-500 text-purple-400 bg-purple-500/10 border-purple-500/30"},l=n[t]||n.amber;return`
      <div class="dashboard-card p-6 md:p-8 space-y-6 border-t-2 ${l.split(" ")[0]}">
        <div class="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-800">
          <div class="flex items-start space-x-3.5">
            <div class="w-11 h-11 rounded-xl ${l.split(" ").slice(1).join(" ")} border flex items-center justify-center shrink-0">
              <i data-lucide="${e}" class="w-6 h-6"></i>
            </div>
            <div class="space-y-1">
              <span class="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                Dijadwalkan pada ${s}
              </span>
              <h3 class="text-lg md:text-xl font-bold text-white">${r}</h3>
              <p class="text-xs text-slate-400 max-w-2xl leading-relaxed">${i}</p>
            </div>
          </div>

          <button data-learning-subview="dashboard" class="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center space-x-1.5">
            <i data-lucide="arrow-left" class="w-3.5 h-3.5"></i>
            <span>Kembali ke Beranda Belajar</span>
          </button>
        </div>

        <div class="space-y-3">
          <h4 class="text-xs font-bold uppercase tracking-wider text-slate-300">Cakupan Fitur yang Disiapkan</h4>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            ${a.map((m,o)=>`
              <div class="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-start space-x-3 text-xs text-slate-300">
                <span class="w-5 h-5 rounded-full bg-slate-800 text-slate-400 font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  ${o+1}
                </span>
                <span>${m}</span>
              </div>
            `).join("")}
          </div>
        </div>

        <div class="pt-2 flex flex-wrap items-center gap-3">
          <button data-open-module="fcfs" class="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center space-x-1.5">
            <i data-lucide="book-open" class="w-3.5 h-3.5"></i>
            <span>Pelajari Modul FCFS Sekarang</span>
          </button>
        </div>
      </div>
    `},attachEventListeners(e,t,s={}){const r=this;e.querySelectorAll("[data-learning-subview]").forEach(a=>{a.addEventListener("click",n=>{n.preventDefault();const l=a.getAttribute("data-learning-subview");l&&(r.internalState.subView=l,r.render(e,t,s))})}),e.querySelectorAll("[data-open-module]").forEach(a=>{a.addEventListener("click",n=>{n.preventDefault();const l=a.getAttribute("data-open-module");l&&(r.internalState.subView="materials",r.internalState.activeModuleId=l,E.setLastVisitedModule(l),r.render(e,t,s))})}),e.querySelectorAll("[data-select-module]").forEach(a=>{a.addEventListener("click",n=>{n.preventDefault();const l=a.getAttribute("data-select-module");l&&(r.internalState.activeModuleId=l,E.setLastVisitedModule(l),r.render(e,t,s))})}),e.querySelectorAll("[data-toggle-complete]").forEach(a=>{a.addEventListener("click",n=>{n.preventDefault();const l=a.getAttribute("data-toggle-complete");l&&(E.toggleModuleCompleted(l),r.render(e,t,s))})}),e.querySelectorAll("[data-try-simulator]").forEach(a=>{a.addEventListener("click",n=>{var b;n.preventDefault();const l=a.getAttribute("data-try-simulator"),m=Q.getModuleById(l),o=(b=m==null?void 0:m.content)==null?void 0:b.simulatorPreset;o&&typeof s.onTrySimulator=="function"&&s.onTrySimulator(o)})});const i=e.querySelector("#btn-reset-learning-progress");i&&i.addEventListener("click",a=>{a.preventDefault(),E.resetProgress(),r.render(e,t,s)})}},C={currentView:"dashboard",selectedAlgorithm:"fcfs",timeQuantum:2,processes:[{pid:"P1",arrivalTime:0,burstTime:5,priority:2},{pid:"P2",arrivalTime:1,burstTime:3,priority:1},{pid:"P3",arrivalTime:2,burstTime:4,priority:3}],simulationResult:null};function B(e){if(!e)return;C.currentView=e;const t=document.querySelectorAll(".view-panel");let s=!1;t.forEach(a=>{a.id===`view-${e}`?(a.classList.remove("hidden"),a.classList.add("fade-in"),s=!0):(a.classList.add("hidden"),a.classList.remove("fade-in"))}),s||console.warn(`View dengan ID 'view-${e}' tidak ditemukan.`),document.querySelectorAll(".nav-link").forEach(a=>{a.getAttribute("data-view")===e?a.classList.add("active"):a.classList.remove("active")});const i=document.getElementById("breadcrumb-current");if(i){const a={dashboard:"Dashboard Pembelajaran",simulation:"Simulation Workspace",comparison:"Algorithm Comparison",learning:"Media Pembelajaran"};i.textContent=a[e]||"Dashboard"}e==="simulation"&&W.render("process-input-container",C),e==="comparison"&&X.render("view-comparison",C,{onEditData:()=>B("simulation")}),e==="learning"&&Y.render("view-learning",C,{onTrySimulator:a=>z(a)}),K(),window.scrollTo({top:0,behavior:"smooth"}),I()}function N(e){if(!e)return;if(C.selectedAlgorithm=e,document.querySelectorAll(".algo-tab").forEach(s=>{s.getAttribute("data-algo-tab")===e?(s.classList.add("active","bg-blue-600","text-white"),s.classList.remove("text-slate-400")):(s.classList.remove("active","bg-blue-600","text-white"),s.classList.add("text-slate-400"))}),W.render("process-input-container",C),C.simulationResult&&C.simulationResult.algorithm===e){const s=C.simulationResult;L.render("gantt-chart-container",s.ganttChart,s.totalExecutionTime),D.render("results-table-container",s),F.render("step-explanation-container",s.steps,s.algorithmName)}else L.renderPlaceholder("gantt-chart-container"),D.renderPlaceholder("results-table-container"),F.renderPlaceholder("step-explanation-container")}function z(e){if(!e||!Array.isArray(e.processes))return;C.processes=JSON.parse(JSON.stringify(e.processes)),e.timeQuantum!==void 0&&e.timeQuantum!==null&&(C.timeQuantum=Number(e.timeQuantum)||2),C.simulationResult=null;const t=e.algorithm||"fcfs";N(t),B("simulation");const s=document.getElementById("process-input-container");e.autoRun!==!1&&s&&W.handleRunSimulation(s,C)}function J(){const e=document.getElementById("sidebar"),t=document.getElementById("sidebar-overlay");e==null||e.classList.remove("-translate-x-full"),t==null||t.classList.remove("hidden")}function K(){const e=document.getElementById("sidebar"),t=document.getElementById("sidebar-overlay");e==null||e.classList.add("-translate-x-full"),t==null||t.classList.add("hidden")}function Z(){document.addEventListener("click",e=>{const t=e.target.closest("[data-view]");if(t){e.preventDefault();const i=t.getAttribute("data-view");i&&B(i);return}const s=e.target.closest("[data-algo]");if(s){e.preventDefault();const i=s.getAttribute("data-algo");i&&(N(i),B("simulation"));return}const r=e.target.closest("[data-algo-tab]");if(r){e.preventDefault();const i=r.getAttribute("data-algo-tab");i&&N(i);return}if(e.target.closest("#mobile-menu-btn")){e.preventDefault(),J();return}if(e.target.closest("#sidebar-close-btn")||e.target.closest("#sidebar-overlay")){e.preventDefault(),K();return}if(e.target.closest("#hero-start-btn")||e.target.closest(".nav-switch-to-sim")){e.preventDefault(),B("simulation");return}if(e.target.closest("#hero-compare-btn")){e.preventDefault(),B("comparison");return}})}function U(){Z(),W.render("process-input-container",C),L.renderPlaceholder("gantt-chart-container"),D.renderPlaceholder("results-table-container"),F.renderPlaceholder("step-explanation-container"),I()}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",U):U();typeof window<"u"&&(window.CPUSimulator={AppState:C,switchView:B,selectAlgorithm:N,loadExampleIntoSimulator:z,openMobileSidebar:J,closeMobileSidebar:K});
