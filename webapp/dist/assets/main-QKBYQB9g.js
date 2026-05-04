import"./modulepreload-polyfill-B5Qt9EMX.js";const k=[{id:"transformer_retrained_augmented",name:"Transformer (Augmented + Chr22)",family:"transformer",icon:"🔮",desc:"Retrained Mendelian Transformer. Used synthetic In-Silico meiosis data to balance classes. Cross-verified on Chromosome 22.",specs:{d_model:"64",Heads:"2",Layers:"1","Train Samples":"633 families"},macroF1:.801,accuracy:.982,nSamples:917064,classification:{0:{precision:1,recall:.98,f1:.99,support:879976},1:{precision:.58,recall:.84,f1:.69,support:28924},2:{precision:.69,recall:.77,f1:.73,support:8164}},confusionMatrix:null,whyGood:"Training with synthetic In-Silico trio data helped the model understand rare Mendelian inheritance loops. Evaluating on an entirely new chromosome (Chr 22) proves cross-chromosome generalization. It trades a tiny bit of training score for real-world robustness."},{id:"transformer_fixedsplit",name:"Transformer (Base - Chr21)",family:"transformer",icon:"🤖",desc:"Original MendelianTransformer trained only on genuine Chromosome 21 trios.",specs:{d_model:"64",Heads:"2",Layers:"1-2",Window:"1024"},macroF1:.8279,accuracy:.9744,nSamples:179196,classification:{0:{precision:.998,recall:.982,f1:.99,support:170325},1:{precision:.584,recall:.814,f1:.68,support:5829},2:{precision:.752,recall:.887,f1:.813,support:3042}},confusionMatrix:[[167178,3042,105],[302,4742,785],[14,331,2697]],whyGood:"Self-attention allows each SNP to dynamically attend to all other SNPs in the window, capturing complex linkage disequilibrium patterns that local convolutions cannot see. The positional encoding preserves physical DNA distance information."},{id:"mendelianssm_1",name:"Mamba SSM (Sequence Scan)",family:"mamba",icon:"🐍",desc:"State-Space Model based on Mamba architecture. Uses bidirectional scanning to process the sequence progressively without quadratic attention cost.",specs:{d_model:"64",Expand:"2",Blocks:"3",Window:"1024"},macroF1:.5994,accuracy:null,nSamples:872,classification:null,confusionMatrix:null,whyGood:`Mamba uses a Selective State-Space approach where it "scans" the genetic sequence from left-to-right and right-to-left. It remembers important inherited context (like long LD blocks) while forgetting irrelevant reference SNPs, leading to linear scaling instead of the Transformer's quadratic memory limit.`},{id:"mendeliancnn_1",name:"MendelianCNN",family:"cnn",icon:"📐",desc:"2-channel Conv1D treating father and mother as separate input channels.",specs:{"In/Out":"2→16→32→3",Kernel:"3",Type:"Conv1D"},macroF1:.8062,accuracy:null,nSamples:null,classification:null,confusionMatrix:null,whyGood:"Treats parental genomes as a stereo signal. Learns joint probabilities within short (kernel_size=3) positional windows."},{id:"xgboost_1",name:"XGBoost (5K window)",family:"xgboost",icon:"🌲",desc:"Baseline gradient-boosted tree with manual 5,000-SNP sliding windows.",specs:{Method:"hist",Depth:"4",Rounds:"100"},macroF1:.9976,accuracy:1,nSamples:433,classification:null,confusionMatrix:null,note:"Training data evaluation (massive overfitting)",whyGood:"Can memorize exact genotype combinations for seen parents, but drops to ~0.46 F1 on unseen families. Serves to highlight the necessity of generalized deep learning."}],M={families:"542 + In-Silico",individuals:1617,snpsPerChrom:"1.68M (Chr 21/22)",chromosome:"21 & 22",bestMacroF1:.8279,bestModel:"MendelianTransformer",splitRatio:"80/20 Family-Level",windowSize:1024},R={emerald:{father:["#10b981","#34d399"],mother:["#059669","#047857"],bond:"#6ee7b7",particle:"#a7f3d0",glow:.8},neon:{father:["#A855F7","#C084FC"],mother:["#9333EA","#7E22CE"],bond:"#D8B4FE",particle:"#E9D5FF",glow:.7},sunset:{father:["#ff6b6b","#ee5a24"],mother:["#686de0","#4834d4"],bond:"#f9ca24",particle:"#ff9f43",glow:.5},cyber:{father:["#0abde3","#48dbfb"],mother:["#ff9ff3","#f368e0"],bond:"#feca57",particle:"#54a0ff",glow:.9},poster:{father:["#2dd4bf","#14b8a6"],mother:["#a78bfa","#8b5cf6"],bond:"#5de5d5",particle:"#7c3aed",glow:.8}};class D{constructor(e){this.canvas=e,this.ctx=e.getContext("2d"),this.running=!0,this.time=0,this.speed=1,this.scheme="poster",this.particles=[],this.mouseX=-1,this.mouseY=-1,this._initParticles(),this._resize(),window.addEventListener("resize",()=>this._resize()),e.addEventListener("mousemove",t=>{const n=e.getBoundingClientRect();this.mouseX=(t.clientX-n.left)*(e.width/n.width),this.mouseY=(t.clientY-n.top)*(e.height/n.height)}),e.addEventListener("mouseleave",()=>{this.mouseX=-1,this.mouseY=-1}),this._loop()}_resize(){const e=this.canvas.parentElement.getBoundingClientRect(),t=Math.min(window.devicePixelRatio||1,2);this.w=e.width,this.h=window.innerWidth<768?240:420,this.canvas.width=this.w*t,this.canvas.height=this.h*t,this.canvas.style.width=this.w+"px",this.canvas.style.height=this.h+"px",this.ctx.setTransform(t,0,0,t,0,0)}_initParticles(){this.particles=[];for(let e=0;e<40;e++)this.particles.push({x:Math.random(),y:Math.random(),size:Math.random()*2+.5,speed:Math.random()*.3+.1,opacity:Math.random()*.4+.1})}setSpeed(e){this.speed=e}setScheme(e){this.scheme=e}toggle(){return this.running=!this.running,this.running}_loop(){this.running&&(this._draw(),this.time+=.018*this.speed),requestAnimationFrame(()=>this._loop())}_draw(){const{ctx:e,w:t,h:n}=this,o=R[this.scheme];e.clearRect(0,0,t,n),this._drawParticles(o);const s=n/2,i=n*.32,c=160,h=t/c,r=.11,l=[],v=[];for(let d=0;d<=c;d++){const m=d*h,p=d*r+this.time,g=Math.sin(p),u=Math.cos(p),y=s+g*i,b=u,x=s-g*i,w=-u;l.push({x:m,y,z:b,angle:p}),v.push({x:m,y:x,z:w,angle:p})}for(let d=0;d<l.length;d+=3){const m=l[d],p=v[d],g=Math.abs(m.y-p.y);if(g<i*1.9){const u=Math.max(.04,1-g/(i*2)),y=e.createLinearGradient(m.x,m.y,p.x,p.y);y.addColorStop(0,this._rgba(o.father[0],u*.4)),y.addColorStop(.5,this._rgba(o.bond,u*.7)),y.addColorStop(1,this._rgba(o.mother[0],u*.4)),e.beginPath(),e.moveTo(m.x,m.y),e.lineTo(p.x,p.y),e.strokeStyle=y,e.lineWidth=1.5+u,e.stroke();const b=(m.y+p.y)/2,x=g*.2;e.beginPath(),e.arc(m.x,b-x,2.5*u,0,Math.PI*2),e.fillStyle=this._rgba(o.bond,u*.6),e.fill(),e.beginPath(),e.arc(m.x,b+x,2.5*u,0,Math.PI*2),e.fillStyle=this._rgba(o.bond,u*.6),e.fill()}}const f=[];for(let d=0;d<l.length;d++)f.push({type:"father",idx:d,z:l[d].z}),f.push({type:"mother",idx:d,z:v[d].z});f.sort((d,m)=>d.z-m.z),this._drawStrand(l,o.father,o.glow),this._drawStrand(v,o.mother,o.glow);for(const d of f){if(d.idx%4!==0)continue;const m=d.type==="father"?l:v,p=d.type==="father"?o.father:o.mother,g=m[d.idx],u=(g.z+1)/2;if(u<.1)continue;const y=2+u*5,b=.2+u*.8;let x=!1;if(this.mouseX>0){const S=g.x-this.mouseX/(this.canvas.width/this.w),A=g.y-this.mouseY/(this.canvas.height/this.h);Math.sqrt(S*S+A*A)<20&&(x=!0)}const w=e.createRadialGradient(g.x-1,g.y-1,0,g.x,g.y,y);w.addColorStop(0,this._rgba(p[1],b)),w.addColorStop(1,this._rgba(p[0],b*.8)),e.beginPath(),e.arc(g.x,g.y,y,0,Math.PI*2),e.fillStyle=w,x?(e.shadowBlur=20,e.shadowColor=p[0]):(e.shadowBlur=6*o.glow*u,e.shadowColor=p[0]),e.fill(),e.shadowBlur=0,u>.5&&(e.beginPath(),e.arc(g.x-2,g.y,y*.5,0,Math.PI*2),e.fillStyle=this._rgba(p[0],b*.15),e.fill())}}_drawStrand(e,t,n){const{ctx:o,w:s}=this;o.beginPath();for(let c=0;c<e.length;c++){const h=e[c];c===0?o.moveTo(h.x,h.y):o.lineTo(h.x,h.y)}const i=o.createLinearGradient(0,0,s,0);i.addColorStop(0,t[0]),i.addColorStop(.5,t[1]),i.addColorStop(1,t[0]),o.strokeStyle=i,o.lineWidth=2.5,o.lineCap="round",o.lineJoin="round",o.shadowBlur=10*n,o.shadowColor=t[0],o.stroke(),o.shadowBlur=0}_drawParticles(e){const{ctx:t,w:n,h:o}=this;for(const s of this.particles){s.y-=s.speed*.002*this.speed,s.y<0&&(s.y=1,s.x=Math.random());const i=s.x*n,c=s.y*o;t.beginPath(),t.arc(i,c,s.size,0,Math.PI*2),t.fillStyle=this._rgba(e.particle,s.opacity*.4),t.fill()}}_rgba(e,t){const n=parseInt(e.slice(1,3),16),o=parseInt(e.slice(3,5),16),s=parseInt(e.slice(5,7),16);return`rgba(${n},${o},${s},${t})`}}const P=[{title:"Load Genotype Data",desc:"PLINK BED binary matrices",detail:`The project starts with <strong>PLINK BED files</strong> containing binary genotype data from the <strong>1000 Genomes Project</strong>. Each individual has ${M.snpsPerChrom.toLocaleString()} biallelic SNP positions on Chromosome ${M.chromosome}. Genotypes are encoded as integers: <strong>0</strong> = homozygous reference (AA), <strong>1</strong> = heterozygous (AT), <strong>2</strong> = homozygous alternate (TT).`},{title:"Recover Trios",desc:"Match Father-Mother-Child",detail:`Using the 1000 Genomes pedigree file, we match <strong>${M.families} confirmed parent-child trios</strong> across ${M.individuals} individuals. Each trio gives us a father genotype array, a mother genotype array, and the child's true genotype — this is our training signal.`},{title:"Family-Level Split",desc:"80/20 with no data leakage",detail:"We split at the <strong>family level</strong>, not the SNP level. This prevents data leakage — if a family appears in training, none of their SNPs appear in test. This gives us <strong>433 training families</strong> and <strong>109 test families</strong>. This is critical for honest evaluation."},{title:"Sliding Windows",desc:"1024-SNP windows + augmentation",detail:`For the Transformer model, we create <strong>${M.windowSize}-SNP sliding windows</strong> across the genome. The father and mother are stacked as 2 input channels (like stereo audio). We also use <strong>parent-swap augmentation</strong> — randomly flipping father/mother channels — since inheritance is symmetric.`},{title:"Train & Predict",desc:"Mendelian Violation Loss",detail:"The models predict the child's genotype (0, 1, or 2) at the center SNP of each window. A custom <strong>Mendelian Violation Loss</strong> penalizes biologically impossible predictions 5× more — e.g., if both parents are homozygous reference (0), the child <em>cannot</em> be homozygous alternate (2). This improves biological plausibility."}];function G(a){const e=M;a.innerHTML=`
    <div class="view">
      <div class="view-header">
        <h2>Project Dashboard</h2>
        <p>Predicting child genotypes from parental DNA using deep learning on the 1000 Genomes Project.</p>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">Family Trios</div>
          <div class="kpi-value">${e.families}</div>
          <div class="kpi-note">Parent-child groups</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">SNPs per Chromosome</div>
          <div class="kpi-value">1.68M</div>
          <div class="kpi-note">Chromosome ${e.chromosome}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Best Macro F1</div>
          <div class="kpi-value">${(e.bestMacroF1*100).toFixed(1)}%</div>
          <div class="kpi-note">${e.bestModel}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Split Strategy</div>
          <div class="kpi-value">${e.splitRatio}</div>
          <div class="kpi-note">Family-level holdout</div>
        </div>
      </div>

      <!-- DNA Animation -->
      <div class="card" style="margin-bottom:24px; padding:0; overflow:hidden;">
        <div class="dna-container">
          <canvas class="dna-canvas" id="dash-dna-canvas"></canvas>
        </div>
      </div>

      <!-- Interactive Pipeline Explanation -->
      <div class="card" style="margin-bottom:24px;">
        <h3>How It Works — Interactive Pipeline</h3>
        <p style="color:var(--text-secondary); font-size:0.88rem; margin-bottom:16px;">Click each step to learn more about the data processing pipeline.</p>
        <div class="pipeline-steps" id="pipeline-steps">
          ${P.map((s,i)=>`
            <div class="pipeline-step ${i===0?"active":""}" data-step="${i}">
              <div class="step-num">${i+1}</div>
              <div class="step-title">${s.title}</div>
              <div class="step-desc">${s.desc}</div>
            </div>
          `).join("")}
        </div>
        <div class="step-detail visible" id="step-detail">
          <p>${P[0].detail}</p>
        </div>
      </div>

      <!-- What is a Genotype? -->
      <div class="grid-2">
        <div class="card">
          <h3>What is a Genotype?</h3>
          <p style="color:var(--text-secondary); font-size:0.88rem; line-height:1.7; margin-bottom:16px;">
            At each position on a chromosome, a person has two copies of DNA — one from each parent. The <strong style="color:var(--accent-cyan);">genotype</strong> describes which alleles are present:
          </p>
          <div style="display:flex; gap:12px; flex-wrap:wrap;">
            <div style="flex:1; min-width:120px; background:var(--bg-card); border-radius:var(--radius-md); padding:16px; text-align:center;">
              <div style="font-family:'IBM Plex Mono',monospace; font-size:1.6rem; font-weight:700; color:var(--accent-blue);">0</div>
              <div style="font-size:0.75rem; color:var(--text-muted); margin-top:4px;">A/A — Hom Ref</div>
              <div style="font-size:0.7rem; color:var(--text-muted);">~95% of positions</div>
            </div>
            <div style="flex:1; min-width:120px; background:var(--bg-card); border-radius:var(--radius-md); padding:16px; text-align:center;">
              <div style="font-family:'IBM Plex Mono',monospace; font-size:1.6rem; font-weight:700; color:var(--accent-gold);">1</div>
              <div style="font-size:0.75rem; color:var(--text-muted); margin-top:4px;">A/T — Heterozygous</div>
              <div style="font-size:0.7rem; color:var(--text-muted);">~3.3% of positions</div>
            </div>
            <div style="flex:1; min-width:120px; background:var(--bg-card); border-radius:var(--radius-md); padding:16px; text-align:center;">
              <div style="font-family:'IBM Plex Mono',monospace; font-size:1.6rem; font-weight:700; color:var(--accent-orange);">2</div>
              <div style="font-size:0.75rem; color:var(--text-muted); margin-top:4px;">T/T — Hom Alt</div>
              <div style="font-size:0.7rem; color:var(--text-muted);">~1.7% of positions</div>
            </div>
          </div>
        </div>
        <div class="card">
          <h3>Why This Matters</h3>
          <p style="color:var(--text-secondary); font-size:0.88rem; line-height:1.7;">
            Predicting a child's genotype from parental DNA has applications in:
          </p>
          <ul style="color:var(--text-secondary); font-size:0.85rem; line-height:2; padding-left:20px; margin-top:8px;">
            <li><strong style="color:var(--accent-cyan);">Genetic counseling</strong> — estimating carrier risk for Mendelian diseases</li>
            <li><strong style="color:var(--accent-magenta);">Population genetics</strong> — modeling inheritance patterns at scale</li>
            <li><strong style="color:var(--accent-purple);">Variant imputation</strong> — filling in missing genotype data</li>
            <li><strong style="color:var(--accent-gold);">Quality control</strong> — detecting pedigree errors and sample swaps</li>
          </ul>
        </div>
      </div>
    </div>
  `;const t=document.getElementById("dash-dna-canvas");t&&new D(t);const n=document.querySelectorAll(".pipeline-step"),o=document.getElementById("step-detail");n.forEach(s=>{s.addEventListener("click",()=>{n.forEach(c=>c.classList.remove("active")),s.classList.add("active");const i=parseInt(s.dataset.step);o.innerHTML=`<p>${P[i].detail}</p>`,o.classList.add("visible")})})}function C(a){return a>=.82?"var(--accent-green)":a>=.7?"var(--accent-cyan)":a>=.5?"var(--accent-gold)":"var(--accent-red)"}function O(a,e){const t=e>0?a/e:0;return t>.7?`rgba(0,240,208, ${.15+t*.5})`:t>.3?`rgba(255,209,102, ${.1+t*.3})`:t>0?`rgba(247,37,133, ${.05+t*.2})`:"rgba(255,255,255,0.02)"}function $(a){let e=`
    <div class="grid-2" style="margin-bottom:24px;">
      <div>
        <div class="model-arch-card">
          <div class="model-arch-icon">${a.icon}</div>
          <h3>${a.name}</h3>
          <div class="model-arch-desc">${a.desc}</div>
          <div class="model-specs">
            ${Object.entries(a.specs).map(([t,n])=>`
              <div class="spec"><span class="spec-key">${t}</span><span class="spec-val">${n}</span></div>
            `).join("")}
          </div>
          <div class="model-score-bar">
            <span class="score-label">Macro F1</span>
            <span class="score-value">${(a.macroF1*100).toFixed(2)}%</span>
          </div>
          ${a.note?`<p style="font-size:0.75rem; color:var(--accent-gold); margin-top:10px;">⚠ ${a.note}</p>`:""}
        </div>
      </div>
      <div>
        <div class="card">
          <h3>Why This Model Performs Well</h3>
          <p style="color:var(--text-secondary); font-size:0.88rem; line-height:1.7;">${a.whyGood}</p>
        </div>
  `;if(a.classification&&(e+=`
        <div class="card" style="margin-top:16px;">
          <h3>Per-Class Metrics</h3>
          <table class="data-table">
            <thead><tr><th>Class</th><th>Precision</th><th>Recall</th><th>F1-Score</th><th>Support</th></tr></thead>
            <tbody>
              ${Object.entries(a.classification).map(([t,n])=>`
                <tr>
                  <td><span class="dot dot-${t}"></span> Class ${t}</td>
                  <td style="color:${C(n.precision)}">${(n.precision*100).toFixed(1)}%</td>
                  <td style="color:${C(n.recall)}">${(n.recall*100).toFixed(1)}%</td>
                  <td style="color:${C(n.f1)}">${(n.f1*100).toFixed(1)}%</td>
                  <td>${n.support.toLocaleString()}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
    `),e+="</div></div>",a.confusionMatrix){const t=a.confusionMatrix,n=Math.max(...t.flat());e+=`
      <div class="card" style="margin-bottom:24px;">
        <h3>Confusion Matrix</h3>
        <p style="font-size:0.78rem; color:var(--text-muted); margin-bottom:12px;">Rows = True Class, Columns = Predicted Class. Hover for details.</p>
        <div class="confusion-grid">
          <div class="confusion-header"></div>
          <div class="confusion-header">Pred 0</div>
          <div class="confusion-header">Pred 1</div>
          <div class="confusion-header">Pred 2</div>
          ${t.map((o,s)=>`
            <div class="confusion-header">True ${s}</div>
            ${o.map((i,c)=>`
              <div class="confusion-cell" style="background:${O(i,n)}; color:var(--text-primary);"
                   title="True ${s} → Predicted ${c}: ${i.toLocaleString()} samples">
                ${i.toLocaleString()}
              </div>
            `).join("")}
          `).join("")}
        </div>
      </div>
    `}return a.family==="transformer"&&(e+=`
      <div class="card" style="margin-bottom:24px; padding:20px;">
        <h3>Transformer Self-Attention</h3>
        <p style="font-size:0.78rem; color:var(--text-muted); margin-bottom:16px;">Visualizing how the prediction at the center attends to neighboring SNPs across the 1024-SNP window.</p>
        <div class="transformer-visual-container">
          <div class="transformer-sequence">
             <!-- Generating fake dots for a sequence -->
             ${Array(20).fill(0).map((t,n)=>`<div class="seq-dot ${n===10?"center-dot":""}"></div>`).join("")}
          </div>
          <svg class="attention-arcs" viewBox="0 0 1000 100" preserveAspectRatio="none">
             <path d="M500,80 Q250,-20 100,80" stroke="var(--accent-purple)" fill="none" stroke-width="2" opacity="0.4" class="arc-anim" style="animation-delay: 0s" />
             <path d="M500,80 Q350,10 200,80" stroke="var(--accent-purple)" fill="none" stroke-width="2" opacity="0.6" class="arc-anim" style="animation-delay: 0.5s" />
             <path d="M500,80 Q650,10 800,80" stroke="var(--accent-purple)" fill="none" stroke-width="2" opacity="0.6" class="arc-anim" style="animation-delay: 1s" />
             <path d="M500,80 Q750,-20 900,80" stroke="var(--accent-purple)" fill="none" stroke-width="2" opacity="0.4" class="arc-anim" style="animation-delay: 1.5s" />
          </svg>
        </div>
      </div>
    `,a.id==="transformer_fixedsplit"&&(e+=`
          <div class="card" style="margin-bottom:24px; border-color:#1e293b; background:#020617; padding:0; overflow:hidden;">
            <iframe src="/attribution.html" width="100%" height="450" style="border:none;"></iframe>
          </div>
        `)),a.id==="mendelianssm_1"&&(e+=`
      <div class="card" style="margin-bottom:24px; padding:20px;">
        <h3>Bidirectional Sequence Scanning</h3>
        <p style="font-size:0.78rem; color:var(--text-muted); margin-bottom:16px;">Mamba scans the sequence continuously in both directions, filtering relevant causal SNPs without full O(N²) attention.</p>
        
        <div class="mamba-visual-container">
          <div class="mamba-track">
             <div class="mamba-scan-forward"></div>
             <span style="position:relative; z-index:2; color:var(--text-inverse); font-size:0.75rem; font-weight:bold; letter-spacing:2px; margin-left:10px;">FORWARD SCAN &rarr;</span>
          </div>
          <div style="height:10px;"></div>
          <div class="mamba-track mamba-track-reverse">
             <div class="mamba-scan-backward"></div>
             <span style="position:relative; z-index:2; color:var(--text-inverse); font-size:0.75rem; font-weight:bold; letter-spacing:2px; margin-right:10px;">&larr; BACKWARD SCAN</span>
          </div>
        </div>
      </div>
    `),e}function q(a){const e=[...k].sort((s,i)=>i.macroF1-s.macroF1);a.innerHTML=`
    <div class="view">
      <div class="view-header">
        <h2>Model Performance</h2>
        <p>Training and evaluation metrics for all model architectures.</p>
      </div>

      <!-- Comparison Bar Chart -->
      <div class="card" style="margin-bottom:24px;">
        <h3>Model Comparison — Macro F1 Score</h3>
        <div id="comp-chart" style="margin-top:16px;">
          ${e.map(s=>{const i=(s.macroF1*100).toFixed(1),c=s.macroF1<.6;return`
              <div class="comp-item">
                <div class="comp-name">${s.icon} ${s.name}</div>
                <div class="comp-track">
                  <div class="comp-fill ${c?"comp-fill-low":""}" style="width:0%;" data-target="${i}">
                    <span>${i}%</span>
                  </div>
                </div>
              </div>
            `}).join("")}
        </div>
      </div>

      <!-- Model Tabs -->
      <div class="tab-bar" id="model-tabs">
        ${k.map((s,i)=>`
          <button class="tab-btn ${i===0?"active":""}" data-idx="${i}">${s.icon} ${s.name}</button>
        `).join("")}
      </div>

      <div id="model-detail">
        ${$(k[0])}
      </div>
    </div>
  `,requestAnimationFrame(()=>{setTimeout(()=>{document.querySelectorAll(".comp-fill").forEach(s=>{s.style.width=s.dataset.target+"%"})},200)});const t=document.querySelectorAll("#model-tabs .tab-btn"),n=document.getElementById("model-detail");function o(s){const i=k[s];n.innerHTML=$(i)}t.forEach(s=>{s.addEventListener("click",()=>{t.forEach(i=>i.classList.remove("active")),s.classList.add("active"),o(parseInt(s.dataset.idx))})}),o(0)}function B(a,e){const t=[a,e].sort().join("/");return t==="A/A"?{label:"A/A",cls:0}:t==="T/T"?{label:"T/T",cls:2}:{label:"A/T",cls:1}}function z(a){return a===0?0:a===2?1:Math.random()<.5?0:1}function W(a,e){const t=a===0?[0,0]:a===1?[0,1]:[1,1],n=e===0?[0,0]:e===1?[0,1]:[1,1],o=[0,0,0];for(const i of t)for(const c of n)o[i+c]++;const s=o.reduce((i,c)=>i+c,0);return o.map(i=>i/s)}function Y(a,e){const t=z(a),n=z(e);return t+n}function X(a){let e="A",t="T",n="A",o="A",s=[];function i(){const h=B(e,t),r=B(n,o),l=W(h.cls,r.cls),v=Y(h.cls,r.cls),d=["A/A","A/T","T/T"][v];document.getElementById("sim-father-alleles").textContent=h.label,document.getElementById("sim-father-alleles").className="geno-alleles father-allele",document.getElementById("sim-mother-alleles").textContent=r.label,document.getElementById("sim-mother-alleles").className="geno-alleles mother-allele",document.getElementById("sim-child-alleles").textContent=d;const m=document.getElementById("sim-child-alleles");m.style.transform="scale(1.2)",m.style.color="var(--accent-purple)",setTimeout(()=>{m.style.transform="scale(1)",m.className="geno-alleles child-allele"},200),document.getElementById("sim-father-class").textContent=`Class ${h.cls}`,document.getElementById("sim-mother-class").textContent=`Class ${r.cls}`,document.getElementById("sim-child-class").textContent=`Class ${v}`;const p=document.getElementById("sim-prob-bar");return p.innerHTML=`
      <div class="prob-seg prob-seg-0" style="width:${l[0]*100}%">${l[0]>.08?(l[0]*100).toFixed(0)+"%":""}</div>
      <div class="prob-seg prob-seg-1" style="width:${l[1]*100}%">${l[1]>.08?(l[1]*100).toFixed(0)+"%":""}</div>
      <div class="prob-seg prob-seg-2" style="width:${l[2]*100}%">${l[2]>.08?(l[2]*100).toFixed(0)+"%":""}</div>
    `,{father:h,mother:r,childLabel:d,childCls:v,probs:l}}a.innerHTML=`
    <div class="view">
      <div class="view-header">
        <h2>Mendelian Simulator</h2>
        <p>Set parental genotypes, visualize Mendelian probabilities, and generate offspring scenarios.</p>
      </div>

      <div class="grid-2">
        <!-- Genotype Selection -->
        <div class="card">
          <h3>Parental Genotypes</h3>
          <div class="grid-2" style="margin-bottom:16px;">
            <div class="form-group">
              <label class="form-label">Father Allele 1</label>
              <select class="form-input" id="sim-f-a1"><option value="A" selected>A (Ref)</option><option value="T">T (Alt)</option></select>
            </div>
            <div class="form-group">
              <label class="form-label">Father Allele 2</label>
              <select class="form-input" id="sim-f-a2"><option value="A">A (Ref)</option><option value="T" selected>T (Alt)</option></select>
            </div>
            <div class="form-group">
              <label class="form-label">Mother Allele 1</label>
              <select class="form-input" id="sim-m-a1"><option value="A" selected>A (Ref)</option><option value="T">T (Alt)</option></select>
            </div>
            <div class="form-group">
              <label class="form-label">Mother Allele 2</label>
              <select class="form-input" id="sim-m-a2"><option value="A" selected>A (Ref)</option><option value="T">T (Alt)</option></select>
            </div>
          </div>
          <div style="display:flex; gap:10px;">
            <button class="btn btn-primary" id="sim-generate">Generate In-Silico Child</button>
            <button class="btn btn-secondary" id="sim-save">Save Scenario</button>
          </div>
          <div style="margin-top:16px;">
            <button class="btn btn-secondary" id="sim-test-forward" style="width:100%; justify-content:center;">
              ▷ Use this Trio in Model Testing
            </button>
          </div>
        </div>

        <!-- Result Display -->
        <div class="card">
          <h3>Offspring Prediction</h3>
          <div class="geno-grid">
            <div class="geno-card">
              <h4>Father</h4>
              <div class="geno-alleles father-allele" id="sim-father-alleles">A/T</div>
              <div class="geno-label" id="sim-father-class">Class 1</div>
            </div>
            <div class="geno-cross">×</div>
            <div class="geno-card">
              <h4>Mother</h4>
              <div class="geno-alleles mother-allele" id="sim-mother-alleles">A/A</div>
              <div class="geno-label" id="sim-mother-class">Class 0</div>
            </div>
          </div>
          <div style="text-align:center; margin:12px 0;">
            <span style="font-size:1.2rem; color:var(--text-muted);">↓</span>
          </div>
          <div class="geno-card" style="margin-bottom:16px;">
            <h4>Predicted Child</h4>
            <div class="geno-alleles child-allele" id="sim-child-alleles">A/A</div>
            <div class="geno-label" id="sim-child-class">Class 0</div>
          </div>
          <div class="prob-bar-container">
            <div class="prob-bar" id="sim-prob-bar">
              <div class="prob-seg prob-seg-0" style="width:50%">50%</div>
              <div class="prob-seg prob-seg-1" style="width:50%">50%</div>
              <div class="prob-seg prob-seg-2" style="width:0%"></div>
            </div>
            <div class="prob-legend">
              <span><span class="prob-legend-dot" style="background:var(--accent-blue);"></span> Class 0 (A/A)</span>
              <span><span class="prob-legend-dot" style="background:var(--accent-gold);"></span> Class 1 (A/T)</span>
              <span><span class="prob-legend-dot" style="background:var(--accent-orange);"></span> Class 2 (T/T)</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Scenario Log -->
      <div class="card" style="margin-top:24px;">
        <h3>Scenario Log</h3>
        <table class="data-table">
          <thead><tr><th>#</th><th>Father</th><th>Mother</th><th>Child</th><th>P(0) / P(1) / P(2)</th></tr></thead>
          <tbody id="sim-log"></tbody>
        </table>
        <p id="sim-empty" style="color:var(--text-muted); font-size:0.82rem; text-align:center; padding:16px;">Generate and save scenarios to build a log.</p>
      </div>
    </div>
  `,["sim-f-a1","sim-f-a2","sim-m-a1","sim-m-a2"].forEach(h=>{document.getElementById(h).addEventListener("change",()=>{e=document.getElementById("sim-f-a1").value,t=document.getElementById("sim-f-a2").value,n=document.getElementById("sim-m-a1").value,o=document.getElementById("sim-m-a2").value,i()})}),document.getElementById("sim-generate").addEventListener("click",()=>{e=document.getElementById("sim-f-a1").value,t=document.getElementById("sim-f-a2").value,n=document.getElementById("sim-m-a1").value,o=document.getElementById("sim-m-a2").value,i()}),document.getElementById("sim-save").addEventListener("click",()=>{const h=i();s.push(h);const r=document.getElementById("sim-log"),l=document.getElementById("sim-empty");l&&(l.style.display="none"),r.innerHTML+=`
      <tr>
        <td>${s.length}</td>
        <td>${h.father.label}</td>
        <td>${h.mother.label}</td>
        <td>${h.childLabel}</td>
        <td>${h.probs.map(v=>(v*100).toFixed(0)+"%").join(" / ")}</td>
      </tr>
    `}),document.getElementById("sim-test-forward").addEventListener("click",()=>{const{father:h,mother:r}=i();sessionStorage.setItem("pendingTestTrio",JSON.stringify({father:h.cls,mother:r.cls})),window.location.hash="testing"}),i()}function L(){var a=window.location.hostname,e=a==="localhost"||a==="127.0.0.1"||a==="";return e?"http://localhost:8000":""}function F(a,e){const t=a===0?[0,0]:a===1?[0,1]:[1,1],n=e===0?[0,0]:e===1?[0,1]:[1,1],o=[0,0,0];for(const i of t)for(const c of n)o[i+c]++;const s=o.reduce((i,c)=>i+c,0);return o.map(i=>i/s)}function _(a,e,t,n){const o=n?"var(--accent-green)":"var(--accent-purple)",s=n?"var(--accent-green)":"var(--accent-purple)",i=n?"Live Backend":"Fallback: In-Browser Mock",c=n?"font-size:0.6rem; background:rgba(16,185,129,0.1); color:var(--accent-green);":"font-size:0.6rem;",h=n?"badge badge-cyan":"badge badge-magenta",r=n?"PyTorch Transformer (API)":"Transformer Prediction",l=a.map(function(v,f){const d=f===e?o:"var(--text-muted)";return'<div style="flex:1; text-align:center; padding:12px; background:rgba(0,0,0,0.02); border-radius:10px;"><div class="dot dot-'+f+`" style="margin-bottom:6px;"></div><div style="font-family:'IBM Plex Mono',monospace; font-size:1.2rem; font-weight:700; color:`+d+';">'+(v*100).toFixed(1)+'%</div><div style="font-size:0.7rem; color:var(--text-muted); margin-top:4px;">'+t[f]+"</div></div>"}).join("");return'<div class="card" style="background:var(--bg-card); border-color:'+s+';"><div style="display:flex; justify-content:space-between; align-items:center;"><h3 style="font-size:0.9rem; margin:0;">'+r+'</h3><span class="'+h+'" style="'+c+'">'+i+'</span></div><div style="display:flex; gap:10px; margin:12px 0;">'+l+'</div><p style="font-size:0.78rem; color:var(--text-muted); text-align:center;">Most likely: <strong style="color:'+o+';">Class '+e+" — "+t[e]+"</strong></p></div>"}function U(a){let e=1,t=0;const n=sessionStorage.getItem("pendingTestTrio");if(n)try{const r=JSON.parse(n);e=r.father,t=r.mother,sessionStorage.removeItem("pendingTestTrio")}catch{}const o=[0,1,2].map(function(r){const l=r===e?" selected":"",v=r===0?"0 — Hom Ref (A/A)":r===1?"1 — Het (A/T)":"2 — Hom Alt (T/T)";return'<option value="'+r+'"'+l+">"+v+"</option>"}).join(""),s=[0,1,2].map(function(r){const l=r===t?" selected":"",v=r===0?"0 — Hom Ref (A/A)":r===1?"1 — Het (A/T)":"2 — Hom Alt (T/T)";return'<option value="'+r+'"'+l+">"+v+"</option>"}).join("");a.innerHTML=['<div class="view">','  <div class="view-header">',"    <h2>Sample Testing</h2>","    <p>Upload or input parental genotype data to predict offspring genotypes via the Mendelian Transformer API.</p>","  </div>",'  <div class="grid-2">','    <div class="card">',"      <h3>Quick Test — Single SNP</h3>",'      <p style="color:var(--text-secondary); font-size:0.85rem; margin-bottom:16px;">Enter the father and mother genotype (0, 1, or 2) for a single position to see predicted child probabilities.</p>','      <div class="grid-2" style="margin-bottom:16px;">','        <div class="form-group">','          <label class="form-label">Father Genotype</label>','          <select class="form-input" id="test-father">'+o+"</select>","        </div>",'        <div class="form-group">','          <label class="form-label">Mother Genotype</label>','          <select class="form-input" id="test-mother">'+s+"</select>","        </div>","      </div>",'      <div class="form-group" style="margin-bottom:16px;">','        <label class="form-label">Model</label>','        <select class="form-input" id="test-model-select">','          <option value="transformer" selected>Transformer (Retrained + Augmented) ★</option>','          <option value="transformer_optuna">Transformer (Optuna Best)</option>','          <option value="transformer_base">Transformer (Base)</option>','          <option value="transformer_fixedsplit">Transformer (Fixed Split)</option>','          <option value="ssm_parity">SSM — Parity (8192 SNPs)</option>','          <option value="ssm_demo">SSM — Demo (8192 SNPs)</option>','          <option value="cnn">MendelianCNN</option>','          <option value="unet">MendelianUNet</option>','          <option value="xgboost_1">XGBoost Model 1</option>','          <option value="xgboost_2">XGBoost Model 2</option>','          <option value="xgboost_3">XGBoost Model 3</option>',"        </select>","      </div>",'      <button class="btn btn-primary" id="test-run-single">▶ Run Inference</button>','      <div id="test-single-result" style="margin-top:16px;"></div>',"    </div>",'    <div class="card">',"      <h3>Batch Upload</h3>",'      <p style="color:var(--text-secondary); font-size:0.85rem; margin-bottom:16px;">Upload a CSV file with columns: <code style="color:var(--accent-purple);">father_genotype</code>, <code style="color:var(--accent-purple);">mother_genotype</code></p>','      <div class="upload-area" id="upload-area">','        <div class="upload-icon">📁</div>','        <div class="upload-text">Drop CSV file here or click to browse</div>','        <div class="upload-sub">Supported: .csv with columns father_genotype, mother_genotype</div>','        <input type="file" id="test-file-input" accept=".csv" style="display:none;">',"      </div>",'      <div id="test-batch-result" style="margin-top:16px;"></div>',"    </div>","  </div>",'  <div class="placeholder-box" style="margin-top:24px; text-align:left; padding:24px; border-color:var(--accent-purple);">','    <h3 style="margin-bottom:12px; font-size:1.05rem;">ML Model Backend Status</h3>','    <div class="placeholder-desc" style="margin:0; margin-bottom:16px;">',"      The backend auto-detects the host. On HF Spaces requests go to the same origin. On localhost it uses port 8000. If unreachable, predictions fall back to in-browser Mendelian logic.","    </div>",'    <div id="backend-status" style="font-size:0.8rem; color:var(--text-muted);">Checking backend…</div>',"  </div>","</div>"].join(`
`),(async function(){var l=document.getElementById("backend-status");if(l)try{var v=await fetch(L()+"/health",{signal:AbortSignal.timeout(4e3)});if(!v.ok)throw new Error("HTTP "+v.status);var f=await v.json(),d=Object.entries(f.models).filter(function(p){return p[1]}).length,m=Object.keys(f.models).length;l.innerHTML='<span style="color:var(--accent-green);">✅ Backend online</span> — '+d+"/"+m+" models loaded &nbsp;|&nbsp; device: <code>"+f.device+"</code>"}catch(p){l.innerHTML='<span style="color:var(--accent-red);">⚠️ Backend unreachable</span> — predictions will use in-browser fallback logic. ('+p.message+")"}})(),document.getElementById("test-run-single").addEventListener("click",async function(){var r=parseInt(document.getElementById("test-father").value),l=parseInt(document.getElementById("test-mother").value),v=document.getElementById("test-model-select").value,f=L()+"/predict",d=document.getElementById("test-single-result"),m=["A/A (Hom Ref)","A/T (Het)","T/T (Hom Alt)"];d.innerHTML='<div style="padding:20px; text-align:center; color:var(--accent-purple);"><div style="font-size:1.5rem; margin-bottom:8px;">⚙️</div>Running inference via '+v+"…</div>";try{var p=await fetch(f,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({father:r,mother:l,model:v})});if(!p.ok){var g=await p.json().catch(function(){return{}});throw new Error(g.detail||"API returned "+p.status)}var u=await p.json();d.innerHTML=_(u.probabilities,u.predicted_class,m,!0)}catch(x){console.warn("FastAPI unreachable, falling back to mock:",x.message);var y=F(r,l);r===0&&l===0&&(y=[.998,.001,.001]),r===1&&l===1&&(y=[.24,.52,.24]);var b=y.indexOf(Math.max.apply(null,y));setTimeout(function(){d.innerHTML='<div style="padding:8px 0; font-size:0.75rem; color:var(--accent-orange); margin-bottom:8px;">⚠️ '+x.message+"</div>"+_(y,b,m,!1)},500)}});var i=document.getElementById("upload-area"),c=document.getElementById("test-file-input");i.addEventListener("click",function(){c.click()}),i.addEventListener("dragover",function(r){r.preventDefault(),i.style.borderColor="var(--accent-purple)"}),i.addEventListener("dragleave",function(){i.style.borderColor="var(--border-subtle)"}),i.addEventListener("drop",function(r){r.preventDefault(),i.style.borderColor="var(--border-subtle)",r.dataTransfer.files.length&&h(r.dataTransfer.files[0])}),c.addEventListener("change",function(){c.files.length&&h(c.files[0])});function h(r){var l=new FileReader;l.onload=function(v){var f=v.target.result.trim().split(`
`),d=f[0].toLowerCase().split(","),m=d.findIndex(function(T){return T.includes("father")}),p=d.findIndex(function(T){return T.includes("mother")});if(m===-1||p===-1){document.getElementById("test-batch-result").innerHTML='<p style="color:var(--accent-red);">Error: Could not find father_genotype and mother_genotype columns.</p>';return}for(var g=[],u=1;u<Math.min(f.length,101);u++){var y=f[u].split(","),b=parseInt(y[m]),x=parseInt(y[p]);if(!(isNaN(b)||isNaN(x))){var w=F(b,x),S=w.indexOf(Math.max.apply(null,w));g.push({row:u,father:b,mother:x,pred:S,probs:w})}}var A=g.slice(0,20).map(function(T){return"<tr><td>"+T.row+"</td><td>"+T.father+"</td><td>"+T.mother+'</td><td style="color:var(--accent-purple);">'+T.pred+"</td><td>"+T.probs.map(function(j){return(j*100).toFixed(0)+"%"}).join(" / ")+"</td></tr>"}).join(""),H=g.length>20?'<p style="font-size:0.78rem; color:var(--text-muted); text-align:center; margin-top:10px;">Showing first 20 of '+g.length+" results</p>":"";document.getElementById("test-batch-result").innerHTML=['<div class="card" style="background:var(--bg-card);">','  <h3 style="font-size:0.9rem;">Batch Results ('+g.length+" samples)</h3>",'  <table class="data-table">',"    <thead><tr><th>#</th><th>Father</th><th>Mother</th><th>Predicted</th><th>P(0)/P(1)/P(2)</th></tr></thead>","    <tbody>"+A+"</tbody>","  </table>","  "+H,"</div>"].join(`
`)},l.readAsText(r)}}const E={dashboard:G,performance:q,simulator:X,testing:U};let N="dashboard";function I(a){if(!E[a])return;N=a;const e=document.getElementById("view-root");e.style.opacity="0",e.style.transform="translateY(8px)",setTimeout(()=>{E[a](e),requestAnimationFrame(()=>{e.style.transition="opacity 0.35s ease, transform 0.35s ease",e.style.opacity="1",e.style.transform="translateY(0)"}),document.querySelectorAll(".nav-item").forEach(t=>{t.classList.toggle("active",t.dataset.view===a)}),window.location.hash=a},150)}document.addEventListener("DOMContentLoaded",()=>{const a=window.location.hash.slice(1),e=E[a]?a:"dashboard";document.querySelectorAll(".nav-item[data-view]").forEach(t=>{t.addEventListener("click",()=>I(t.dataset.view))}),window.addEventListener("hashchange",()=>{const t=window.location.hash.slice(1);E[t]&&t!==N&&I(t)}),I(e)});
