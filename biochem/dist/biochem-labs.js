/* Interactive labs for Chemistry Atlas Biochemistry */
(function () {
  function el(tag, attrs, html) {
    const n = document.createElement(tag);
    if (attrs) Object.entries(attrs).forEach(([k, v]) => (k === 'class' ? (n.className = v) : n.setAttribute(k, v)));
    if (html !== undefined) n.innerHTML = html;
    return n;
  }

  // 1. Chapter 02: Amino Acid Titration & pI Simulator
  function mountAATitration(host) {
    const AA_DATA = {
      Gly: { name: '甘氨酸 Gly', pka1: 2.34, pka2: 9.60, pkr: null, type: 'neutral', note: '无手性中心；无可电离侧链，pI = (2.34 + 9.60)/2 = 5.97。' },
      Ala: { name: '丙氨酸 Ala', pka1: 2.34, pka2: 9.69, pkr: null, type: 'neutral', note: '中性非极性侧链；等电点 pI = 6.02，生理 pH 7.4 时净电荷接近 0。' },
      Cys: { name: '半胱氨酸 Cys', pka1: 1.96, pka2: 10.28, pkr: 8.18, type: 'acid', note: '巯基 pKa≈8.18，低于 α-NH₃⁺；等电点夹在中性两性离子两侧（pKa1 与 pKaR）：pI = 5.07。' },
      Tyr: { name: '酪氨酸 Tyr', pka1: 2.20, pka2: 9.11, pkr: 10.07, type: 'acid', note: '酚羟基 pKa≈10.07 高于 α-NH₃⁺；生理 pH 下仍保持质子化，pI = (2.20+9.11)/2 = 5.66。' },
      Asp: { name: '天冬氨酸 Asp', pka1: 1.88, pka2: 9.60, pkr: 3.65, type: 'acid', note: '两个羧基夹住净电荷 0 的单阴-两性态：pI = (1.88 + 3.65)/2 = 2.77，pH 7 时带 -1 电荷。' },
      Glu: { name: '谷氨酸 Glu', pka1: 2.19, pka2: 9.67, pkr: 4.25, type: 'acid', note: '侧链 γ-羧基比 Asp 多一个 –CH₂–，去质子化稍弱（pKaR 4.25），pI = 3.22。' },
      His: { name: '组氨酸 His', pka1: 1.82, pka2: 9.17, pkr: 6.00, type: 'base', note: '咪唑环 pKaR = 6.00 最接近生理 pH，可在 pH 6–7.4 之间快速在 +1 与 0 之间切换，充当质子中继。' },
      Lys: { name: '赖氨酸 Lys', pka1: 2.18, pka2: 8.95, pkr: 10.53, type: 'base', note: 'ε-氨基（pKaR 10.53）与 α-氨基（8.95）夹住净电荷 0 状态：pI = (8.95 + 10.53)/2 = 9.74。' },
      Arg: { name: '精氨酸 Arg', pka1: 2.17, pka2: 9.04, pkr: 12.48, type: 'base', note: '胍基（pKaR 12.48）共轭稳定，几乎在一切生理条件下都稳定带 +1 电荷，pI = 10.76。' }
    };
    function netZ(aa, pH) {
      const f1 = 1 / (1 + Math.pow(10, pH - aa.pka1)); // fraction protonated COOH (0 vs -1) -> - (1 - f1)
      const f2 = 1 / (1 + Math.pow(10, pH - aa.pka2)); // fraction NH3+ (+1)
      let z = -(1 - f1) + f2;
      if (aa.pkr !== null) {
        const fr = 1 / (1 + Math.pow(10, pH - aa.pkr));
        z += aa.type === 'acid' ? -(1 - fr) : fr;
      }
      return z;
    }
    function calcPI(aa) {
      if (aa.pkr === null) return (aa.pka1 + aa.pka2) / 2;
      if (aa.type === 'acid') return (Math.min(aa.pka1, aa.pka2, aa.pkr) + [aa.pka1, aa.pka2, aa.pkr].sort((a, b) => a - b)[1]) / 2;
      const s = [aa.pka1, aa.pka2, aa.pkr].sort((a, b) => a - b);
      return (s[1] + s[2]) / 2;
    }
    host.innerHTML = `<div class="lab-head"><h3>交互滴定台：氨基酸 pKa、净电荷与等电点 pI</h3><span>HENDERSON–HASSELBALCH</span></div>
      <div class="lab-controls">
        <div class="lab-ctrl"><label>选择氨基酸</label><select data-aa>${Object.entries(AA_DATA).map(([k, v]) => `<option value="${k}" ${k === 'His' ? 'selected' : ''}>${v.name}</option>`).join('')}</select></div>
        <div class="lab-ctrl"><label>溶液 pH <b data-ph-val>7.0</b></label><input type="range" min="0" max="14" step="0.1" value="7.0" data-ph></div>
      </div>
      <div class="lab-readout" data-out></div>
      <div class="lab-svg-wrap" data-svg></div>
      <div class="lab-note" data-note></div>`;
    const sel = host.querySelector('[data-aa]');
    const rng = host.querySelector('[data-ph]');
    const phVal = host.querySelector('[data-ph-val]');
    const out = host.querySelector('[data-out]');
    const svgWrap = host.querySelector('[data-svg]');
    const noteEl = host.querySelector('[data-note]');
    function draw() {
      const aa = AA_DATA[sel.value];
      const pH = parseFloat(rng.value);
      phVal.textContent = pH.toFixed(1);
      const z = netZ(aa, pH);
      const pI = calcPI(aa);
      const mig = Math.abs(z) < 0.05 ? '静止 (≈ pI)' : (z > 0 ? '向负极 (Cathode −)' : '向正极 (Anode +)');
      out.innerHTML = `
        <div class="lab-stat"><small>等电点 pI</small><strong>${pI.toFixed(2)}</strong></div>
        <div class="lab-stat"><small>净电荷 Z(pH)</small><strong>${z >= 0 ? '+' : ''}${z.toFixed(2)}</strong></div>
        <div class="lab-stat"><small>电场迁移方向</small><strong>${mig}</strong></div>
        <div class="lab-stat"><small>pKa 集合</small><strong>${aa.pka1} / ${aa.pka2}${aa.pkr !== null ? ' / R:' + aa.pkr : ''}</strong></div>`;
      noteEl.textContent = aa.note;
      const W = 560, H = 200, px = 46, py = 20, pw = 490, ph = 150;
      const pts = [];
      for (let x = 0; x <= 14.01; x += 0.25) {
        const zz = netZ(aa, x);
        const sx = px + (x / 14) * pw;
        const sy = py + ((2 - zz) / 4) * ph;
        pts.push(`${sx.toFixed(1)},${sy.toFixed(1)}`);
      }
      const cx = px + (pH / 14) * pw;
      const cy = py + ((2 - z) / 4) * ph;
      const ix = px + (pI / 14) * pw;
      const y0 = py + (2 / 4) * ph;
      svgWrap.innerHTML = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>
        <line x1="${px}" y1="${y0}" x2="${px + pw}" y2="${y0}" stroke="#cbd5e1" stroke-dasharray="4 3"/>
        <line x1="${px}" y1="${py}" x2="${px}" y2="${py + ph}" stroke="#475569" stroke-width="1.4"/>
        <line x1="${px}" y1="${py + ph}" x2="${px + pw}" y2="${py + ph}" stroke="#475569" stroke-width="1.4"/>
        <polyline fill="none" stroke="#1d4ed8" stroke-width="2.6" points="${pts.join(' ')}"/>
        <circle cx="${ix.toFixed(1)}" cy="${y0.toFixed(1)}" r="4.5" fill="#16a34a"/>
        <text x="${ix.toFixed(1)}" y="${(y0 - 10).toFixed(1)}" font-size="11" fill="#15803d" text-anchor="middle">pI=${pI.toFixed(2)}</text>
        <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="6" fill="#d97706" stroke="#fff" stroke-width="1.5"/>
        <text x="${cx.toFixed(1)}" y="${Math.max(14, cy - 10).toFixed(1)}" font-size="11" font-weight="bold" fill="#b45309" text-anchor="middle">Z=${z >= 0 ? '+' : ''}${z.toFixed(2)}</text>
        <text x="12" y="${py + 10}" font-size="11" fill="#475569">+2</text>
        <text x="12" y="${y0 + 4}" font-size="11" fill="#475569">0</text>
        <text x="12" y="${py + ph}" font-size="11" fill="#475569">-2</text>
        ${[0, 2, 4, 6, 7, 8, 10, 12, 14].map(t => `<text x="${(px + (t / 14) * pw).toFixed(1)}" y="${H - 8}" font-size="10" fill="#475569" text-anchor="middle">${t}</text>`).join('')}
        <text x="${px + pw / 2}" y="${H - 22}" font-size="10" fill="#64748b" text-anchor="middle">溶液 pH</text>
      </svg>`;
    }
    sel.addEventListener('change', draw);
    rng.addEventListener('input', draw);
    draw();
  }

  // 2. Chapter 04: Myoglobin vs Hemoglobin O2 Binding + Bohr & 2,3-BPG
  function mountHbOxygen(host) {
    host.innerHTML = `<div class="lab-head"><h3>交互氧合实验室：Mb 与 Hb 的协同效应、Bohr 效应及 2,3-BPG 调节</h3><span>HILL &amp; ALLOSTERIC SHIFT</span></div>
      <div class="lab-controls">
        <div class="lab-ctrl"><label>组织 pH（Bohr 效应）<b data-vph>7.4</b></label><input type="range" min="6.8" max="7.6" step="0.1" value="7.4" data-ph></div>
        <div class="lab-ctrl"><label>红细胞 2,3-BPG (mmol/L) <b data-vbpg>5.0</b></label><input type="range" min="0" max="10" step="0.5" value="5.0" data-bpg></div>
        <div class="lab-ctrl"><label>Hb 协同系数 n_H <b data-vnh>2.8</b></label><input type="range" min="1.0" max="3.4" step="0.2" value="2.8" data-nh></div>
      </div>
      <div class="lab-readout" data-out></div>
      <div class="lab-svg-wrap" data-svg></div>
      <div class="lab-note" data-note></div>`;
    const rPh = host.querySelector('[data-ph]');
    const rBpg = host.querySelector('[data-bpg]');
    const rNh = host.querySelector('[data-nh]');
    function draw() {
      const pH = parseFloat(rPh.value), bpg = parseFloat(rBpg.value), nh = parseFloat(rNh.value);
      host.querySelector('[data-vph]').textContent = pH.toFixed(1);
      host.querySelector('[data-vbpg]').textContent = bpg.toFixed(1);
      host.querySelector('[data-vnh]').textContent = nh.toFixed(1);
      // Baseline HbA at pH 7.4, BPG 5 mM has P50 ~ 3.5 kPa (~26 torr)
      const p50_hb = 3.5 * Math.pow(10, -0.48 * (pH - 7.4)) * (0.25 + 0.15 * bpg);
      const p50_mb = 0.37; // kPa (~2.8 torr)
      const yFn = (p, p50, n) => Math.pow(p, n) / (Math.pow(p, n) + Math.pow(p50, n));
      const yLung = yFn(13.3, p50_hb, nh) * 100;
      const yTis = yFn(4.0, p50_hb, nh) * 100;
      const deliv = Math.max(0, yLung - yTis);
      const yTisMb = yFn(4.0, p50_mb, 1) * 100;
      host.querySelector('[data-out]').innerHTML = `
        <div class="lab-stat"><small>Hb 表观 P₅₀</small><strong>${p50_hb.toFixed(2)} kPa</strong></div>
        <div class="lab-stat"><small>肺泡 (13.3 kPa) 饱和度</small><strong>${yLung.toFixed(1)}%</strong></div>
        <div class="lab-stat"><small>静息组织 (4.0 kPa) 饱和度</small><strong>${yTis.toFixed(1)}%</strong></div>
        <div class="lab-stat"><small>净卸氧率 (ΔY)</small><strong>${deliv.toFixed(1)}%</strong></div>`;
      host.querySelector('[data-note]').textContent = `对比肌红蛋白（P₅₀≈0.37 kPa，在 4.0 kPa 组织中仍保留 ${yTisMb.toFixed(1)}% 饱和度，几乎不释放 O₂），Hb 的 S 形曲线与 ${pH < 7.3 ? '低 pH 引起的 Bohr 右移' : '生理 pH'} / ${bpg.toFixed(1)} mM 2,3-BPG 使其可在肺与组织间高效卸载约 ${deliv.toFixed(1)}% 的载氧量。`;
      const W = 560, H = 210, px = 46, py = 18, pw = 490, ph = 155;
      const ptsMb = [], ptsHb = [];
      for (let p = 0; p <= 16.01; p += 0.25) {
        const sx = px + (p / 16) * pw;
        ptsMb.push(`${sx.toFixed(1)},${(py + (1 - yFn(p, p50_mb, 1)) * ph).toFixed(1)}`);
        ptsHb.push(`${sx.toFixed(1)},${(py + (1 - yFn(p, p50_hb, nh)) * ph).toFixed(1)}`);
      }
      const xTis = px + (4.0 / 16) * pw, xLung = px + (13.3 / 16) * pw;
      host.querySelector('[data-svg]').innerHTML = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>
        <rect x="${(px + (2.5 / 16) * pw).toFixed(1)}" y="${py}" width="${((2.5 / 16) * pw).toFixed(1)}" height="${ph}" fill="#fef3c7" opacity="0.65"/>
        <line x1="${xTis.toFixed(1)}" y1="${py}" x2="${xTis.toFixed(1)}" y2="${py + ph}" stroke="#d97706" stroke-dasharray="4 3"/>
        <line x1="${xLung.toFixed(1)}" y1="${py}" x2="${xLung.toFixed(1)}" y2="${py + ph}" stroke="#0ea5e9" stroke-dasharray="4 3"/>
        <line x1="${px}" y1="${py}" x2="${px}" y2="${py + ph}" stroke="#334155" stroke-width="1.3"/>
        <line x1="${px}" y1="${py + ph}" x2="${px + pw}" y2="${py + ph}" stroke="#334155" stroke-width="1.3"/>
        <polyline fill="none" stroke="#2563eb" stroke-width="2.4" points="${ptsMb.join(' ')}"/>
        <polyline fill="none" stroke="#b91c1c" stroke-width="2.8" points="${ptsHb.join(' ')}"/>
        <text x="${xTis + 4}" y="${py + 14}" font-size="10" fill="#b45309">外周组织 4 kPa</text>
        <text x="${xLung - 4}" y="${py + 14}" font-size="10" fill="#0284c7" text-anchor="end">肺 13.3 kPa</text>
        <text x="${px + 12}" y="${py + 28}" font-size="11" font-weight="bold" fill="#2563eb">Mb（双曲线）</text>
        <text x="${px + 155}" y="${py + 64}" font-size="11" font-weight="bold" fill="#b91c1c">Hb（S 形，P₅₀=${p50_hb.toFixed(2)} kPa）</text>
        ${[0, 4, 8, 12, 16].map(t => `<text x="${(px + (t / 16) * pw).toFixed(1)}" y="${H - 8}" font-size="10" fill="#475569" text-anchor="middle">${t} kPa</text>`).join('')}
      </svg>`;
    }
    [rPh, rBpg, rNh].forEach(r => r.addEventListener('input', draw));
    draw();
  }

  // 3. Chapter 11: Serine Protease Cycle & Lysozyme Dual-Residue pH Bell Curve
  function mountProteaseLysozyme(host) {
    const STEPS = [
      { title: '1. 底物结合与 S1 特异识别', detail: 'P1 侧链嵌入 S1 口袋（胰蛋白酶底端 Asp189 抓 Lys/Arg；糜蛋白酶疏水口袋抓 Phe/Tyr/Trp；弹性蛋白酶 Val/Thr 浅袋限 Ala/Gly）。His57 与 Asp102 形成低屏障氢键极化 Ser195 羟基。' },
      { title: '2. 第一次亲核进攻 → 四面体中间体 I', detail: 'His57 作为广义碱夺取 Ser195 质子；烷氧负离子亲核进攻肽键羰基碳，形成共价四面体过渡态。主链 Gly193 和 Ser195 的 –NH 组成氧阴离子穴（oxyanion hole），通过氢键稳定羰基氧负离子。' },
      { title: '3. 肽键断裂 → 酰基–酶共价中间体', detail: '质子化的 His57 充当广义酸向离去酰胺氮提供质子，C 端片段（R′–NH₂）离去，留下稳定的酯化酰基–酶中间体。' },
      { title: '4. 水分子进入与去酰化进攻', detail: '一分子 H₂O 取代离去肽段位置，His57 再次作为广义碱夺取水分子的质子，激活 OH⁻ 亲核进攻酰基–酶的酯键羰基碳。' },
      { title: '5. 第二次四面体中间体 II 与氧阴离子穴稳定', detail: '第二次四面体中间体的负电荷同样由 Gly193/Ser195 –NH 氧阴离子穴稳定，证明正逆两个四面体过渡态共享同一个静电稳定结构。' },
      { title: '6. 酶复原与 N 端羧酸产物释放', detail: 'His57 把质子交还给 Ser195，酯键断裂释放 N 端肽段（R–COOH），Ser195–His57–Asp102 恢复静息状态并进入下一轮催化循环。' }
    ];
    host.innerHTML = `<div class="lab-head"><h3>交互催化机制台：丝氨酸蛋白酶六步循环 &amp; 溶菌酶 pH 钟形曲线</h3><span>CATALYTIC TRIAD &amp; pH OPTIMUM</span></div>
      <div class="lab-tabs">
        <button class="lab-btn active" data-step="0">Step 1 结合</button>
        <button class="lab-btn" data-step="1">Step 2 四面体 I</button>
        <button class="lab-btn" data-step="2">Step 3 酰基酶</button>
        <button class="lab-btn" data-step="3">Step 4 水进攻</button>
        <button class="lab-btn" data-step="4">Step 5 四面体 II</button>
        <button class="lab-btn" data-step="5">Step 6 释放</button>
      </div>
      <div class="lab-note" data-step-text></div>
      <div class="lab-controls" style="margin-top:14px">
        <div class="lab-ctrl"><label>溶菌酶活性中心环境 pH <b data-vph>5.2</b></label><input type="range" min="2" max="10" step="0.1" value="5.2" data-ph></div>
      </div>
      <div class="lab-readout" data-lyso-out></div>
      <div class="lab-svg-wrap" data-lyso-svg></div>`;
    const stepNote = host.querySelector('[data-step-text]');
    const btns = host.querySelectorAll('[data-step]');
    function showStep(idx) {
      btns.forEach((b, j) => b.classList.toggle('active', j === idx));
      stepNote.innerHTML = `<strong>${STEPS[idx].title}：</strong>${STEPS[idx].detail}`;
    }
    btns.forEach(b => b.addEventListener('click', () => showStep(+b.dataset.step)));
    showStep(0);

    const rng = host.querySelector('[data-ph]');
    const pKaD52 = 4.5, pKaE35 = 5.9;
    function fActive(pH) {
      const f_d52_deprot = 1 / (1 + Math.pow(10, pKaD52 - pH));
      const f_e35_prot = 1 / (1 + Math.pow(10, pH - pKaE35));
      return { f_d52_deprot, f_e35_prot, act: f_d52_deprot * f_e35_prot };
    }
    function drawLyso() {
      const pH = parseFloat(rng.value);
      host.querySelector('[data-vph]').textContent = pH.toFixed(1);
      const { f_d52_deprot, f_e35_prot, act } = fActive(pH);
      const maxAct = fActive(5.2).act;
      host.querySelector('[data-lyso-out]').innerHTML = `
        <div class="lab-stat"><small>Asp52–COO⁻ (静电/共价稳定)</small><strong>${(f_d52_deprot * 100).toFixed(1)}%</strong></div>
        <div class="lab-stat"><small>Glu35–COOH (广义酸供体)</small><strong>${(f_e35_prot * 100).toFixed(1)}%</strong></div>
        <div class="lab-stat"><small>协同双功能活性分数</small><strong>${((act / maxAct) * 100).toFixed(1)}%</strong></div>`;
      const W = 560, H = 180, px = 44, py = 18, pw = 492, ph = 132;
      const pts = [];
      for (let x = 2; x <= 10.01; x += 0.15) {
        const y = fActive(x).act / maxAct;
        pts.push(`${(px + ((x - 2) / 8) * pw).toFixed(1)},${(py + (1 - y) * ph).toFixed(1)}`);
      }
      const cx = px + ((pH - 2) / 8) * pw;
      const cy = py + (1 - act / maxAct) * ph;
      host.querySelector('[data-lyso-svg]').innerHTML = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>
        <line x1="${px}" y1="${py}" x2="${px}" y2="${py + ph}" stroke="#334155" stroke-width="1.2"/>
        <line x1="${px}" y1="${py + ph}" x2="${px + pw}" y2="${py + ph}" stroke="#334155" stroke-width="1.2"/>
        <polyline fill="none" stroke="#7c3aed" stroke-width="2.8" points="${pts.join(' ')}"/>
        <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5.5" fill="#d97706" stroke="#fff" stroke-width="1.5"/>
        <text x="${px + ((5.2 - 2) / 8) * pw}" y="${py + 12}" font-size="10.5" fill="#6d28d9" text-anchor="middle">最适 pH ≈ 5.2 (Asp52 pKa 4.5, Glu35 疏水口袋 pKa 5.9)</text>
        ${[2, 3, 4, 5, 6, 7, 8, 9, 10].map(t => `<text x="${(px + ((t - 2) / 8) * pw).toFixed(1)}" y="${H - 8}" font-size="10" fill="#475569" text-anchor="middle">pH ${t}</text>`).join('')}
      </svg>`;
    }
    rng.addEventListener('input', drawLyso);
    drawLyso();
  }

  // 4. Chapter 13: MWC Allosteric Regulation Simulator
  function mountAllosteryMWC(host) {
    host.innerHTML = `<div class="lab-head"><h3>交互别构模拟台：MWC 齐变模型 (T₄ ⇌ R₄) 与激活剂/抑制剂偏移</h3><span>MONOD–WYMAN–CHANGEUX</span></div>
      <div class="lab-controls">
        <div class="lab-ctrl"><label>别构平衡常数 L₀ = [T₀]/[R₀] <b data-vl>100</b></label><input type="range" min="1" max="500" step="5" value="100" data-l></div>
        <div class="lab-ctrl"><label>异促效应调节（负← 0 →正）<b data-veff>0</b></label><input type="range" min="-2.0" max="2.0" step="0.2" value="0" data-eff></div>
        <div class="lab-ctrl"><label>亲和力比 c = K_R / K_T <b data-vc>0.05</b></label><input type="range" min="0.01" max="0.50" step="0.01" value="0.05" data-c></div>
      </div>
      <div class="lab-readout" data-out></div>
      <div class="lab-svg-wrap" data-svg></div>
      <div class="lab-note" data-note></div>`;
    const rL = host.querySelector('[data-l]'), rE = host.querySelector('[data-eff]'), rC = host.querySelector('[data-c]');
    function mwcY(alpha, L, c, n) {
      const num = L * c * alpha * Math.pow(1 + c * alpha, n - 1) + alpha * Math.pow(1 + alpha, n - 1);
      const den = L * Math.pow(1 + c * alpha, n) + Math.pow(1 + alpha, n);
      return num / den;
    }
    function draw() {
      const L0 = parseFloat(rL.value), eff = parseFloat(rE.value), c = parseFloat(rC.value);
      // positive effector lowers effective L; negative inhibitor raises effective L
      const Leff = L0 * Math.pow(4, -eff);
      host.querySelector('[data-vl]').textContent = L0.toFixed(0);
      host.querySelector('[data-veff]').textContent = (eff > 0 ? '+' : '') + eff.toFixed(1);
      host.querySelector('[data-vc]').textContent = c.toFixed(2);
      // find K0.5 (alpha where Y=0.5)
      let k05 = 10;
      for (let a = 0.05; a <= 30; a += 0.05) {
        if (mwcY(a, Leff, c, 4) >= 0.5) { k05 = a; break; }
      }
      const regime = eff > 0.3 ? '别构激活剂（R 态稳定，S 形减弱、K₀.₅ 左移）' : eff < -0.3 ? '别构抑制剂（T 态稳定，S 形增强、K₀.₅ 右移）' : '静息态基准曲线';
      host.querySelector('[data-out]').innerHTML = `
        <div class="lab-stat"><small>表观 L_eff = [T]/[R]</small><strong>${Leff.toFixed(1)}</strong></div>
        <div class="lab-stat"><small>半饱和 K₀.₅ / K_R</small><strong>${k05.toFixed(2)}</strong></div>
        <div class="lab-stat"><small>调控状态</small><strong>${eff > 0.3 ? '激活左移' : eff < -0.3 ? '抑制右移' : '基础平衡'}</strong></div>`;
      host.querySelector('[data-note]').textContent = `${regime}：改变 L_eff 不改动任何亚基与底物的本征亲和力 K_R 或 K_T，而是整体拨动 T₄ ⇌ R₄ 构象分布，使 [S] 处于同一生理区间时的催化输出发生几十倍切换。`;
      const W = 560, H = 195, px = 44, py = 18, pw = 492, ph = 146;
      const ptsBase = [], ptsEff = [];
      for (let a = 0; a <= 15.01; a += 0.25) {
        const sx = px + (a / 15) * pw;
        ptsBase.push(`${sx.toFixed(1)},${(py + (1 - mwcY(a, L0, c, 4)) * ph).toFixed(1)}`);
        ptsEff.push(`${sx.toFixed(1)},${(py + (1 - mwcY(a, Leff, c, 4)) * ph).toFixed(1)}`);
      }
      host.querySelector('[data-svg]').innerHTML = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>
        <line x1="${px}" y1="${py + ph / 2}" x2="${px + pw}" y2="${py + ph / 2}" stroke="#cbd5e1" stroke-dasharray="4 3"/>
        <line x1="${px}" y1="${py}" x2="${px}" y2="${py + ph}" stroke="#334155" stroke-width="1.2"/>
        <line x1="${px}" y1="${py + ph}" x2="${px + pw}" y2="${py + ph}" stroke="#334155" stroke-width="1.2"/>
        <polyline fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 4" points="${ptsBase.join(' ')}"/>
        <polyline fill="none" stroke="${eff > 0.3 ? '#2563eb' : eff < -0.3 ? '#dc2626' : '#0f172a'}" stroke-width="2.8" points="${ptsEff.join(' ')}"/>
        <text x="${px + pw - 8}" y="${py + 22}" font-size="10.5" fill="#64748b" text-anchor="end">虚线：无效应物基准 · 实线：当前调控态</text>
        ${[0, 3, 6, 9, 12, 15].map(t => `<text x="${(px + (t / 15) * pw).toFixed(1)}" y="${H - 8}" font-size="10" fill="#475569" text-anchor="middle">${t} K_R</text>`).join('')}
      </svg>`;
    }
    [rL, rE, rC].forEach(r => r.addEventListener('input', draw));
    draw();
  }

  // 5. Chapter 15: Live Enzyme Purification Table Simulator
  function mountPurificationCalc(host) {
    const INIT = [
      { step: '1. 粗细胞提取物', vol: 1400, prot: 10.0, act: 7.14 },
      { step: '2. 硫酸铵分级沉淀', vol: 280, prot: 10.7, act: 32.1 },
      { step: '3. 离子交换层析', vol: 90, prot: 4.44, act: 88.9 },
      { step: '4. 亲和层析精制', vol: 20, prot: 0.25, act: 350.0 }
    ];
    host.innerHTML = `<div class="lab-head"><h3>交互纯化表计算器：比活力、得率与纯化倍数实时核算</h3><span>PURIFICATION TABLE</span></div>
      <div class="compare-table-wrap"><table class="lab-table">
        <thead><tr><th>纯化步骤</th><th>体积 (mL)</th><th>蛋白浓度 (mg/mL)</th><th>酶活力 (U/mL)</th><th>总蛋白 (mg)</th><th>总活力 (U)</th><th>比活力 (U/mg)</th><th>纯化倍数</th><th>得率 (%)</th></tr></thead>
        <tbody data-rows></tbody>
      </table></div>
      <div class="lab-note">修改任意一步的体积、蛋白浓度或酶活力即可观察：总蛋白下降而比活力成倍飙升；纯化倍数 = 当前比活力 / 粗提物比活力；得率 = 当前总活力 / 粗提物总活力 × 100%。</div>`;
    const tbody = host.querySelector('[data-rows]');
    function render() {
      const inputs = tbody.querySelectorAll('tr');
      const rows = INIT.map((d, i) => {
        if (!inputs.length) return d;
        const tr = inputs[i];
        return {
          step: d.step,
          vol: parseFloat(tr.querySelector('[data-f="vol"]').value) || 0,
          prot: parseFloat(tr.querySelector('[data-f="prot"]').value) || 0,
          act: parseFloat(tr.querySelector('[data-f="act"]').value) || 0
        };
      });
      const baseTotProt = rows[0].vol * rows[0].prot || 1;
      const baseTotAct = rows[0].vol * rows[0].act || 1;
      const baseSpec = baseTotAct / baseTotProt || 1;
      tbody.innerHTML = rows.map((r, i) => {
        const tp = r.vol * r.prot;
        const ta = r.vol * r.act;
        const sp = tp > 0 ? ta / tp : 0;
        const pf = sp / baseSpec;
        const yld = (ta / baseTotAct) * 100;
        return `<tr>
          <td><b>${r.step}</b></td>
          <td><input type="number" step="1" value="${r.vol}" data-f="vol" data-i="${i}"></td>
          <td><input type="number" step="0.1" value="${r.prot}" data-f="prot" data-i="${i}"></td>
          <td><input type="number" step="0.5" value="${r.act}" data-f="act" data-i="${i}"></td>
          <td>${tp.toFixed(1)}</td>
          <td>${ta.toFixed(0)}</td>
          <td><b style="color:var(--gold)">${sp.toFixed(1)}</b></td>
          <td>${pf.toFixed(1)}×</td>
          <td>${yld.toFixed(1)}%</td>
        </tr>`;
      }).join('');
      tbody.querySelectorAll('input').forEach(inp => inp.addEventListener('change', render));
    }
    render();
  }

  // 6. Chapter 18: Hormone Signal Transduction & Drug/Toxin Perturbation Simulator
  function mountSignalCascade(host) {
    const PATHWAYS = {
      gs: {
        name: 'Gs–腺苷酸环化酶–cAMP–PKA 通路（肾上腺素/胰高血糖素）',
        chain: ['第一信使（肾上腺素/胰高血糖素）', '7TM GPCR（β-肾上腺素受体）', '异三聚体 Gαs·GTP（GEF 激活）', '腺苷酸环化酶（AC）↑ cAMP', 'PKA 调节亚基 R₂ 解离出 C 亚基', '磷酸化糖原磷酸化酶激酶 / CREB'],
        drugs: {
          none: '生理静息与刺激循环：Gαs 内在 GTPase 水解 GTP→GDP（RGS/GAP 加速），磷酸二酯酶（PDE）水解 cAMP→5′-AMP，蛋白磷酸酶 1 去磷酸化恢复静息。',
          cholera: '霍乱毒素（Cholera toxin）对 Gαs 的 Arg 残基进行 ADP-核糖基化 → 彻底丧失 GTPase 活性 → Gαs 永久锁死在 GTP 激活态 → cAMP 持续高企 → 肠道 CFTR Cl⁻ 通道持续开放导致剧烈水泻。',
          caffeine: '咖啡因 / 茶碱抑制磷酸二酯酶（PDE） → 阻断 cAMP 降解为 5′-AMP → 延长并放大肾上腺素的“战或逃”与心率/糖原分解效应。'
        }
      },
      gq: {
        name: 'Gq–PLCβ–IP₃/DAG–Ca²⁺–PKC 通路（GnRH / α1-肾上腺素能）',
        chain: ['第一信使（GnRH / 加压素等）', '7TM GPCR', 'Gαq·GTP 激活磷脂酶 C-β (PLC-β)', '水解膜磷脂 PIP₂ → IP₃ + DAG', 'IP₃ 结合内质网通道↑胞质 Ca²⁺；DAG+Ca²⁺激活 PKC', 'Ca²⁺–钙调蛋白（CaM）与 PKC 磷酸化靶蛋白'],
        drugs: {
          none: '信号终止依赖 Gαq GTPase、细胞膜/内质网 Ca²⁺-ATP 酶泵回钙，以及磷酸酶逐级把 IP₃ → IP₂ → IP → 肌醇再合成 PIP₂。',
          lithium: '锂离子（Li⁺）抑制肌醇单磷酸酶（IP→肌醇） → 阻断 PIP₂ 再生池，选择性钝化过度活跃的神经元 PI 信号（临床治疗躁狂症/双相情感障碍的生化机制之一）。',
          phorbol: '佛波酯（Phorbol ester）模拟 DAG 不可降解地强力激活 PKC → 持续驱动细胞增殖信号（强促癌剂）。'
        }
      },
      vision: {
        name: '视觉信号转导级联（视紫红质–Gt–cGMP PDE）',
        chain: ['光子（hv）打击视杆细胞外段', '11-顺视黄醛异构化为全反式视黄醛 → 视紫红质激活', '转导素 Gt（Gαt·GTP）激活 cGMP 磷酸二酯酶（PDE）', 'cGMP 水解为 5′-GMP，胞质 [cGMP]↓', 'cGMP 门控 Na⁺/Ca²⁺ 通道关闭（暗电流终止）', '视杆细胞膜超极化，抑制谷氨酸释放并传出视觉信号'],
        drugs: {
          none: '注意黑暗时反而保持较高 cGMP 与内向阳离子电流（去极化）；见光后通过极高倍率的级联放大（1 分子活性视紫红质每秒可催化数百 Gt），在毫秒级迅速压低 cGMP 实现超极化。',
          pertussis: '百日咳毒素（Pertussis toxin）对 Gi/Go/Gt 类 Gα 的 C 端 Cys 残基进行 ADP-核糖基化 → 阻断 Gα 与受体偶联 → Gα 被锁死在无活性 GDP 状态，失去跨膜信号传递。'
        }
      },
      no: {
        name: 'NO–可溶性鸟苷酸环化酶 (sGC)–cGMP 血管舒张通路',
        chain: ['乙酰胆碱 / 缓激肽作用于血管内皮细胞 → ↑Ca²⁺', 'Ca²⁺/CaM 激活一氧化氮合酶（NOS）：Arg → Citrulline + NO', '气体 NO（t₁/₂ ≈ 1–5 s）扩散入邻近血管平滑肌细胞', 'NO 结合并激活胞质 sGC 血红素辅基：GTP → cGMP', 'cGMP 激活 PKG → 降低胞内 [Ca²⁺]', '平滑肌舒张，血管扩张、血流增加'],
        drugs: {
          none: '硝酸甘油（TNT 原料之一）在体内释放 NO，成为治疗心绞痛的速效扩血管药物。',
          viagra: '西地那非（Viagra）选择性抑制海绵体平滑肌内的 cGMP 特异性磷酸二酯酶（PDE5） → 阻止 cGMP 降解 → 持续维持血管平滑肌舒张与充血。'
        }
      },
      rtk: {
        name: 'RTK–Grb2–SOS–Ras–MAPK 与胰岛素 PI3K/PKB 通路',
        chain: ['生长因子（EGF）或胰岛素结合单体受体', '受体二聚化并交叉自磷酸化胞内 Tyr 残基', 'Grb2（含 SH2/SH3）对接 pTyr 并招募 GEF 蛋白 SOS', 'SOS 催化小 G 蛋白 Ras 释放 GDP 并结合 GTP', '激酶级联：Raf (MAPKKK) → MEK (MAPKK) → MAPK/ERK', '磷酸化 Fos/Jun/Myc 等转录因子；胰岛素另有 IRS→PI3K→PKB→GLUT4 上膜'],
        drugs: {
          none: '胰岛素信号具备明显分叉：一路走 IRS→PI3K→PDK1→PKB（Akt）驱动 GLUT4 囊泡转位至质膜促进吸糖及糖原合酶激活；另一路经 Grb2/SOS/Ras/MAPK 调控生长分化基因。'
        }
      }
    };
    const DRUG_LABELS = { none: '正常生理调控/终止', cholera: '霍乱毒素（ADP-核糖基化 Gαs）', pertussis: '百日咳毒素（锁死 Gi/Gt）', caffeine: '咖啡因（抑制 PDE）', lithium: 'Li⁺（阻断肌醇再生）', phorbol: '佛波酯（模拟 DAG）', viagra: '西地那非（抑制 PDE5）' };
    host.innerHTML = `<div class="lab-head"><h3>交互信号转导与药物/毒素干扰模拟器</h3><span>SIGNAL TRANSDUCTION</span></div>
      <div class="lab-tabs" data-ptabs>${Object.entries(PATHWAYS).map(([k, v], i) => `<button class="lab-btn ${i === 0 ? 'active' : ''}" data-p="${k}">${v.name.split('（')[0]}</button>`).join('')}</div>
      <div class="pathway-flow" data-flow></div>
      <div class="lab-tabs" data-dtabs></div>
      <div class="lab-note" data-dnote></div>`;
    let curP = 'gs', curD = 'none';
    const ptabs = host.querySelector('[data-ptabs]'), flow = host.querySelector('[data-flow]'), dtabs = host.querySelector('[data-dtabs]'), dnote = host.querySelector('[data-dnote]');
    function draw() {
      const P = PATHWAYS[curP];
      ptabs.querySelectorAll('button').forEach(b => b.classList.toggle('active', b.dataset.p === curP));
      flow.innerHTML = P.chain.map((txt, idx) => `<div class="pf-step ${idx === 2 || idx === 3 ? 'pf-reg' : ''}"><small>STEP ${idx + 1}</small><b>${txt}</b></div>`).join('');
      const dKeys = Object.keys(P.drugs);
      if (!P.drugs[curD]) curD = dKeys[0];
      dtabs.innerHTML = dKeys.map(k => `<button class="lab-btn ${k === curD ? 'active' : ''}" data-d="${k}">${DRUG_LABELS[k]}</button>`).join('');
      dtabs.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { curD = b.dataset.d; draw(); }));
      dnote.innerHTML = `<strong>机制解析：</strong>${P.drugs[curD]}`;
    }
    ptabs.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { curP = b.dataset.p; curD = 'none'; draw(); }));
    draw();
  }

  // 7. Chapter 20: Bioenergetics ΔG / Q / Redox ΔE Calculator
  function mountBioenergetics(host) {
    host.innerHTML = `<div class="lab-head"><h3>交互生物能学计算台：实际自由能 ΔG = ΔG°′ + RT ln Q 与氧化还原电位换算</h3><span>BIOENERGETICS</span></div>
      <div class="lab-controls">
        <div class="lab-ctrl"><label>反应底物/产物比例预设</label><select data-preset>
          <option value="mdh">苹果酸脱氢酶 (ΔG°′ = +29.7 kJ/mol)</option>
          <option value="hk">己糖激酶+ATP偶联 (ΔG°′ = −16.7 kJ/mol)</option>
          <option value="atp">胞内实际 ATP→ADP+Pi (ΔG°′ = −30.5 kJ/mol)</option>
          <option value="redox">呼吸链全反应 NADH+H⁺+½O₂ (ΔE°′ = +1.14 V, n=2)</option>
        </select></div>
        <div class="lab-ctrl"><label>质量作用比 log₁₀ Q = log₁₀([P]/[R]) <b data-vq>-3.0</b></label><input type="range" min="-6" max="4" step="0.2" value="-3.0" data-q></div>
        <div class="lab-ctrl"><label>温度 T (K) <b data-vt>310</b></label><input type="range" min="273" max="320" step="1" value="310" data-t></div>
      </div>
      <div class="lab-readout" data-out></div>
      <div class="lab-note" data-note></div>`;
    const PRESETS = {
      mdh: { dg0: 29.7, note: '线粒体内柠檬酸合酶疯狂消耗草酰乙酸（OAA），将 [OAA][NADH]/[Mal][NAD⁺] 压低到 Q ≈ 10⁻⁶ 数量级，使原本热力学极不利（ΔG°′=+29.7）的苹果酸氧化成功实现 ΔG &lt; 0 向前流动。' },
      hk: { dg0: -16.7, note: '葡萄糖直接磷酸化原本耗能（+13.8 kJ/mol），通过与 ATP 水解（−30.5 kJ/mol）共享酶活性中心高能磷酸转移过渡态，利用自由能可加性转化为彻底自发的 −16.7 kJ/mol。' },
      atp: { dg0: -30.5, note: '活细胞内维持着比标准态高得多的 [ATP]/([ADP][Pi]) 比值（常对应 log₁₀ Q ≈ −3 至 −4），因此活体内实际 ATP 水解自由能高达约 −50 至 −54 kJ/mol！' },
      redox: { dg0: -220.0, note: '由 ΔG°′ = −nFΔE°′ 计算（n=2, F=96.485 kJ/(V·mol), ΔE°′=0.816−(−0.320)=1.136 V）：净释放 −219.2 kJ/mol，足够推动合成约 2.5 个甚至更多 ATP 并导出质膜。' }
    };
    const sel = host.querySelector('[data-preset]'), rq = host.querySelector('[data-q]'), rt = host.querySelector('[data-t]');
    function draw() {
      const P = PRESETS[sel.value];
      const lq = parseFloat(rq.value), T = parseFloat(rt.value);
      host.querySelector('[data-vq]').textContent = lq.toFixed(1);
      host.querySelector('[data-vt]').textContent = T.toFixed(0);
      const R = 8.3145e-3; // kJ/(mol*K)
      const dg = P.dg0 + R * T * Math.LN10 * lq;
      const keq = Math.exp(-P.dg0 / (R * T));
      host.querySelector('[data-out]').innerHTML = `
        <div class="lab-stat"><small>标准自由能 ΔG°′</small><strong>${P.dg0.toFixed(1)} kJ/mol</strong></div>
        <div class="lab-stat"><small>实际自由能 ΔG</small><strong style="color:${dg < 0 ? 'var(--moss)' : '#e07a6d'}">${dg.toFixed(1)} kJ/mol</strong></div>
        <div class="lab-stat"><small>自发方向判定</small><strong>${dg < -15 ? '单向极强自发' : dg < 0 ? '正向自发进行' : dg < 1 ? '接近平衡态' : '热力学逆向受阻'}</strong></div>
        <div class="lab-stat"><small>理论 K′_eq</small><strong>${keq > 1e4 || keq < 1e-3 ? keq.toExponential(1) : keq.toFixed(2)}</strong></div>`;
      host.querySelector('[data-note]').textContent = P.note;
    }
    [sel, rq, rt].forEach(el => el.addEventListener('input', draw));
    sel.addEventListener('change', draw);
    draw();
  }

  // 8. Chapter 21: Mitochondrial ETC & Oxidative Phosphorylation Inhibitor Lab
  function mountOxPhosETC(host) {
    const MODES = {
      none: { name: '正常生理耦合态', hNadh: 10, hSucc: 6, atp: '2.5 / NADH · 1.5 / FADH₂', o2: '正常耗氧受 ADP 控制（呼吸控制）', msg: 'Complex I（4H⁺）、III（4H⁺）、IV（2H⁺）沿电势梯度泵出 10H⁺/2e⁻；合成并转运 1 分子 ATP 出线粒体共耗 4H⁺（3H⁺ 转动 c 环 + 1H⁺ ATP/ADP 转位酶），因此 NADH 得 10/4 = 2.5 ATP，琥珀酸得 6/4 = 1.5 ATP。' },
      rotenone: { name: '鱼藤酮 / 阿米妥（阻断 Complex I）', hNadh: 0, hSucc: 6, atp: 'NADH → 0 ATP · 琥珀酸 → 1.5 ATP', o2: 'NADH 氧化受阻，但 FADH₂/琥珀酸通路照常耗氧', msg: '鱼藤酮、巴比妥（阿米妥）或杀粉蝶菌素阻断 Complex I Fe-S 向 CoQ 递电子：NADH 氧化耗氧完全停摆，但直接走 Complex II 的琥珀酸仍可正常绕过障碍驱动 III 和 IV！' },
      antimycin: { name: '抗霉素 A（阻断 Complex III）', hNadh: 4, hSucc: 0, atp: '电子链彻底在 Q 循环前截断', o2: 'NADH 与琥珀酸耗氧双双停滞（可被 TMPD/抗坏血酸绕过）', msg: '抗霉素 A 卡死泛醌还原酶（Q_i 位点），无论来自 I 还是 II 的电子流全部撞墙堆积，其上游载体完全呈还原态，Cyt c 及 IV 全呈氧化态。' },
      cyanide: { name: 'CN⁻ / CO / N₃⁻（阻断 Complex IV）', hNadh: 0, hSucc: 0, atp: '全部还原载体卡死还原态，ATP 合成归零', o2: '耗氧率瞬间跌至零（剧毒致细胞窒息）', msg: '氰化物、CO、叠氮化物死死咬住 Complex IV 的血红素 a₃–Cu_B 双核氧还原中心，令全线所有上游载体（NADH→QH₂→Cyt b→Cyt c）全部被迫停留在还原状态，彻底切断氧化供能。' },
      oligomycin: { name: '寡霉素（阻塞 ATP 合酶 F₀ 质子通道）', hNadh: 0, hSucc: 0, atp: 'ATP 合酶瘫痪，电子链被巨大 pmf 背压反向逼停', o2: '紧密耦合状态下耗氧停滞（若加 DNP 则重新暴涨！）', msg: '寡霉素直接塞死 F₀ c-环，质子流不回基质导致膜内外 Δp 飙至极限反压逼停电子传递！若此时投入 DNP 解偶联剂开闸放走质子，电子链耗氧瞬间猛冲复通（经典的耦合证明实验）。' },
      dnp: { name: '解偶联剂 DNP / 棕色脂肪 UCP1（产热素）', hNadh: 10, hSucc: 6, atp: '0 ATP（pmf 全数以热能消散！）', o2: '失控狂飙消耗大量 O₂ 与燃料，剧烈产热', msg: '2,4-二硝基苯酚（DNP）或新生儿棕色脂肪 UCP1（产热素）给内膜打通“质子旁路短路洞”，破坏质子梯度彻底解除了对电子链的背压刹车，燃料疯狂氧化产热却不产生任何 ATP（植物臭菘亦利用交替氧化酶产热融雪传粉）。' }
    };
    host.innerHTML = `<div class="lab-head"><h3>交互线粒体呼吸链与抑制剂/解偶联剂扰动模拟台</h3><span>ETC &amp; OXPHOS</span></div>
      <div class="lab-tabs" data-tabs>${Object.entries(MODES).map(([k, v], i) => `<button class="lab-btn ${i === 0 ? 'active' : ''}" data-m="${k}">${v.name.split('（')[0]}</button>`).join('')}</div>
      <div class="lab-readout" data-out></div>
      <div class="lab-note" data-note></div>`;
    let cur = 'none';
    const tabs = host.querySelector('[data-tabs]');
    function render() {
      const M = MODES[cur];
      tabs.querySelectorAll('button').forEach(b => b.classList.toggle('active', b.dataset.m === cur));
      host.querySelector('[data-out]').innerHTML = `
        <div class="lab-stat"><small>NADH 途径泵出质子</small><strong>${M.hNadh} H⁺</strong></div>
        <div class="lab-stat"><small>琥珀酸途径泵出质子</small><strong>${M.hSucc} H⁺</strong></div>
        <div class="lab-stat"><small>ATP 产出比 (P/O)</small><strong>${M.atp}</strong></div>
        <div class="lab-stat"><small>O₂ 消耗表型</small><strong>${M.o2}</strong></div>`;
      host.querySelector('[data-note]').innerHTML = `<strong>${M.name}：</strong>${M.msg}`;
    }
    tabs.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { cur = b.dataset.m; render(); }));
    render();
  }

  // 9. Chapter 23/24: Complete Glucose Oxidation ATP Yield & Shuttle Explorer
  function mountGlucoseATP(host) {
    const ROUTES = {
      malate: { name: '有氧完全氧化 · 苹果酸–天冬氨酸穿梭（肝/心/肾）', glyAtp: 2, glyNadh: 2, shuttleYield: 2.5, pdhNadh: 2, tcaGtp: 2, tcaNadh: 6, tcaFadh: 2, total: 32, detail: '胞质 2 NADH 经苹果酸–天冬氨酸穿梭（无损转为线粒体基质 NADH）各产 2.5 ATP（共 5 ATP），加上 PDH（2 NADH=5）与 TCA（6 NADH=15, 2 FADH₂=3, 2 GTP=2）及糖酵解净 2 ATP，总计 <strong>32 ATP / 葡萄糖</strong>。' },
      g3p: { name: '有氧完全氧化 · α-磷酸甘油穿梭（骨骼肌/脑）', glyAtp: 2, glyNadh: 2, shuttleYield: 1.5, pdhNadh: 2, tcaGtp: 2, tcaNadh: 6, tcaFadh: 2, total: 30, detail: '胞质 NADH 还原 DHAP 为 3-磷酸甘油并把电子直接交付线粒体内膜 FAD-甘油-3-磷酸脱氢酶进入 CoQ 池（绕过 Complex I），每份仅产 1.5 ATP（共 3 ATP），总计 <strong>30 ATP / 葡萄糖</strong>。' },
      lactate: { name: '无氧糖酵解 · 乳酸发酵（剧烈冲刺肌肉/红细胞）', glyAtp: 2, glyNadh: 0, shuttleYield: 0, pdhNadh: 0, tcaGtp: 0, tcaNadh: 0, tcaFadh: 0, total: 2, detail: 'GAPDH 产生的 2 NADH 必须即刻在胞质内被 LDH 消耗以将丙酮酸还原为乳酸，唯一功能是<strong>紧急再生氧化型 NAD⁺</strong> 以免第 6 步卡死停工；每分子葡萄糖净得仅 <strong>2 ATP</strong>。' },
      rbc23bpg: { name: '红细胞 Rapoport–Luebering 2,3-BPG 旁路', glyAtp: 0, glyNadh: 0, shuttleYield: 0, pdhNadh: 0, tcaGtp: 0, tcaNadh: 0, tcaFadh: 0, total: 0, detail: '1,3-BPG 绕开第 7 步磷酸甘油酸激酶（牺牲该步 2 分子 ATP 的底物水平磷酸化），转为合成大量 <strong>2,3-BPG</strong> 降低血红蛋白对氧的亲和力促进组织放氧；若全走此旁路净产为 <strong>0 ATP</strong>。' }
    };
    host.innerHTML = `<div class="lab-head"><h3>交互糖代谢能量账本：1 分子葡萄糖从胞质糖酵解到 TCA 的 ATP 全核算</h3><span>ATP ACCOUNTING</span></div>
      <div class="lab-tabs" data-tabs>${Object.entries(ROUTES).map(([k, v], i) => `<button class="lab-btn ${i === 0 ? 'active' : ''}" data-r="${k}">${v.name.split(' · ')[1] || v.name}</button>`).join('')}</div>
      <div class="lab-readout" data-out></div>
      <div class="lab-note" data-note></div>`;
    let cur = 'malate';
    const tabs = host.querySelector('[data-tabs]');
    function render() {
      const R = ROUTES[cur];
      tabs.querySelectorAll('button').forEach(b => b.classList.toggle('active', b.dataset.r === cur));
      const glyCyt = (R.glyNadh * R.shuttleYield);
      const mitoTot = R.pdhNadh * 2.5 + R.tcaGtp + R.tcaNadh * 2.5 + R.tcaFadh * 1.5;
      host.querySelector('[data-out]').innerHTML = `
        <div class="lab-stat"><small>糖酵解净底物水平</small><strong>${R.glyAtp} ATP</strong></div>
        <div class="lab-stat"><small>胞质 NADH 穿梭折算</small><strong>${glyCyt.toFixed(1)} ATP</strong></div>
        <div class="lab-stat"><small>PDH + TCA 线粒体产出</small><strong>${mitoTot.toFixed(1)} ATP</strong></div>
        <div class="lab-stat"><small>总净产 ATP</small><strong style="color:var(--moss)">${R.total} ATP</strong></div>`;
      host.querySelector('[data-note]').innerHTML = R.detail;
    }
    tabs.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { cur = b.dataset.r; render(); }));
    render();
  }

  // 10. Chapter 30: Fatty Acid Beta-Oxidation ATP Calculator & CPT-I/ACC Switch
  function mountFAMetabolism(host) {
    const CHAINS = {
      c12: { name: '月桂酸 C12:0', c: 12, odd: false },
      c14: { name: '肉豆蔻酸 C14:0', c: 14, odd: false },
      c16: { name: '棕榈酸 C16:0（经典教材标杆）', c: 16, odd: false },
      c18: { name: '硬脂酸 C18:0', c: 18, odd: false },
      c17: { name: '十七烷酸 C17:0（奇数碳特例）', c: 17, odd: true }
    };
    const STATES = {
      fasted: { label: '饥饿/运动（胰高血糖素↑ → AMPK 激活）', desc: 'AMPK 磷酸化解聚失活 <strong>ACC1/ACC2</strong> → 胞质丙二酸单酰 CoA 骤降 → 解除对线粒体外膜 <strong>CPT-I</strong> 的别构刹车，脂酰肉碱大量涌入基质燃烧产能并供肝生酮。' },
      fed: { label: '饱餐高糖（胰岛素↑ / 柠檬酸↑ → PP2A 激活）', desc: '柠檬酸促进去磷酸化 <strong>ACC1 聚合</strong>生成大量<strong>丙二酸单酰 CoA</strong>（脂肪酸合成直接原料），后者强力变构锁定 <strong>CPT-I</strong> 关死线粒体入口，防止“刚合成的新脂肪立刻在楼下烧掉”。' }
    };
    host.innerHTML = `<div class="lab-head"><h3>交互脂肪酸能量与互锁开关模拟器：从碳链计算 ATP 到饥饿/饱餐切换</h3><span>LIPID BIOENERGETICS</span></div>
      <div class="lab-tabs" data-chains>${Object.entries(CHAINS).map(([k, v], i) => `<button class="lab-btn ${i === 0 ? 'active' : ''}" data-c="${k}">${v.name.split('（')[0]}</button>`).join('')}</div>
      <div class="lab-tabs" style="margin-top:6px" data-states>${Object.entries(STATES).map(([k, v], i) => `<button class="lab-btn ${i === 0 ? 'active' : ''}" data-s="${k}">${v.label.split('（')[0]}</button>`).join('')}</div>
      <div class="lab-readout" data-out></div>
      <div class="lab-note" data-note></div>`;
    let curC = 'c16', curS = 'fasted';
    function render() {
      host.querySelectorAll('[data-c]').forEach(b => b.classList.toggle('active', b.dataset.c === curC));
      host.querySelectorAll('[data-s]').forEach(b => b.classList.toggle('active', b.dataset.s === curS));
      const ch = CHAINS[curC];
      let rounds, acCoa, propCoa = 0, fadh, nadh, extraPropAtp = 0;
      if (!ch.odd) {
        rounds = ch.c / 2 - 1;
        acCoa = ch.c / 2;
      } else {
        rounds = (ch.c - 3) / 2;
        acCoa = rounds;
        propCoa = 1;
        // Propionyl-CoA -> Succinyl-CoA costs 1 ATP (biotin carboxylase), then Succinyl-CoA -> OAA in TCA yields 1 GTP + 1 FADH2 + 1 NADH = 5 ATP -> net +4 ATP (plus further OAA/Pyr or +5-1=+4 vs acetyl-CoA? Strictly Propionyl->Succinyl->Malate->OAA = 1 GTP + 1.5 FADH2 + 2.5 NADH - 1 ATP = +4 ATP direct if OAA leaves/cataplerotic, or complete oxidation via PEP/PDH yields ~14 ATP)
        extraPropAtp = 4;
      }
      fadh = rounds;
      nadh = rounds;
      const gross = fadh * 1.5 + nadh * 2.5 + acCoa * 10 + extraPropAtp;
      const net = gross - 2; // ATP -> AMP + PPi consumes 2 high-energy ~P bonds
      const synthMal = Math.floor(ch.c / 2) - 1;
      const synthNadph = synthMal * 2;
      host.querySelector('[data-out]').innerHTML = curS === 'fasted' ? `
        <div class="lab-stat"><small>β-氧化循环轮数</small><strong>${rounds} 轮</strong></div>
        <div class="lab-stat"><small>生成 Acetyl-CoA / 丙酰-CoA</small><strong>${acCoa} + ${propCoa}</strong></div>
        <div class="lab-stat"><small>总还原辅酶 (FADH₂ / NADH)</small><strong>${fadh} / ${nadh}</strong></div>
        <div class="lab-stat"><small>扣除活化 2~P 净产 ATP</small><strong style="color:var(--moss)">${net.toFixed(1)} ATP</strong></div>` : `
        <div class="lab-stat"><small>胞质从头合成需丙二酸单酰 CoA</small><strong>${synthMal} 分子</strong></div>
        <div class="lab-stat"><small>ACC1 消耗 ATP</small><strong>${synthMal} ATP</strong></div>
        <div class="lab-stat"><small>FAS 双循环总耗 NADPH</small><strong>${synthNadph} NADPH</strong></div>
        <div class="lab-stat"><small>CPT-I 穿梭状态</small><strong style="color:var(--rust)">Malonyl-CoA 闭锁</strong></div>`;
      const extraOddNote = ch.odd ? ' 注意奇数碳末端残留 <strong>1 分子丙酰 CoA</strong>，经生物素依赖羧化及 <strong>Vit B₁₂ 甲基丙二酰 CoA 变位酶</strong>重排为琥珀酰 CoA 补入 TCA（也是偶奇脂肪酸中唯一可贡献糖异生净碳的支链！）。' : '';
      host.querySelector('[data-note]').innerHTML = `<strong>${ch.name} · ${STATES[curS].label}：</strong>${STATES[curS].desc}${curS === 'fasted' ? `（总产 ${gross.toFixed(1)} ATP，扣除活化步 ATP→AMP+PPᵢ 等效 2~P，净得 ${net.toFixed(1)} ATP）${extraOddNote}` : `（若以棕榈酸为例，共需 8 乙酰 CoA、7 ATP 与 14 NADPH；C18 及不饱和双键随后转往内质网/线粒体再加工）。`}`;
    }
    host.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => { curC = b.dataset.c; render(); }));
    host.querySelectorAll('[data-s]').forEach(b => b.addEventListener('click', () => { curS = b.dataset.s; render(); }));
    render();
  }

  // 11. Chapter 32/33: Urea Cycle & Nucleotide Salvage / Antimetabolite Explorer
  function mountNitrogenNucleotide(host) {
    const PANELS = {
      urea: {
        title: '尿素循环与双氨基酸穿梭净核算',
        s1: ['2 个氮原子来源', '1 个来自游离 NH₄⁺ + 1 个来自天冬氨酸'],
        s2: ['不可逆决速门卫', '线粒体基质 CPS-I（须 N-乙酰谷氨酸强制激活）'],
        s3: ['表面耗能 / 净消耗', '表面 4 ~P（3 ATP） / 扣延胡索酸产 NADH 仅净耗 1.5 ~P'],
        s4: ['临床急救关联', '任意酶遗传缺陷引发高氨血症脑病（可用苯甲酸/苯丁酸旁路排氨）'],
        note: '<strong>精氨酸代琥珀酸–延胡索酸双循环：</strong>尿素循环胞质第 4 步（ASL）劈下的延胡索酸并非废物，经胞质/线粒体延胡索酸酶和苹果酸脱氢酶回转为草酰乙酸时顺带收割 <strong>1 NADH（≈ 2.5 ATP）</strong>，再转氨变回天冬氨酸送入下一轮循环，绝妙回收过半成本！'
      },
      rnr: {
        title: '核糖核苷酸还原酶 (RNR) 四库平衡变构网',
        s1: ['底物形态与催化机理', 'NDP → dNDP（利用 R2 亚基 Tyr• 自由基夺取 C3′ 氢）'],
        s2: ['总活性开关位点 (A位)', 'ATP 开启总活性 ↑ ；过量 dATP 彻底关闸刹车 ↓'],
        s3: ['底物特异性位点 (S位)', 'ATP→CDP/UDP；dTTP→GDP（停CDP/UDP）；dGTP→ADP'],
        s4: ['直接临床靶向药', '羟基脲（Hydroxyurea）淬灭酪氨酰自由基阻断 DNA 复制'],
        note: '<strong>自我均衡的逻辑美学：</strong>当胞内泛起过剩 dATP 时意味着所有脱氧库均已饱和或危及碱基错配突变，dATP 即刻结合总控 A 位关停 RNR；而 dTTP 累积则优先推升 dGTP 制造并关停嘧啶还原，保障 4 种 dNTP 严格等比例喂给 DNA 聚合酶。'
      },
      salvage: {
        title: '嘌呤补救途径 (HGPRT) 与痛风/SCID 病理图谱',
        s1: ['大脑与红细胞主力', '>90% 游离碱基靠 HGPRT / APRT + PRPP 回收'],
        s2: ['HGPRT 彻底缺失', 'Lesch–Nyhan 综合征（高尿酸 + 自残神经行为异常）'],
        s3: ['痛风抑制机制', '别嘌呤醇经黄嘌呤氧化酶转变为别黄嘌呤自杀锁定酶 Mo-中心'],
        s4: ['ADA 缺陷重症免疫病', '腺苷脱氨酶缺失 → dATP 狂积毒杀 RNR 导致 T/B 淋巴细胞枯竭 (SCID)'],
        note: '<strong>为何 ADA 缺陷偏偏毒杀 T 淋巴细胞？</strong>胸腺内未成熟 T 细胞激酶活性极高而核苷酸酶极低，无法降解堆积的脱氧腺苷，导致巨量 dATP 死锁 RNR 全面切断 DNA 合成（“泡泡男孩病”）。'
      },
      drugs: {
        title: '经典抗癌与抗病毒抗代谢物靶点矩阵',
        s1: ['6-巯基嘌呤 (6-MP)', '经 HGPRT 活化成单核苷酸，强力抑制 PRPP 酰胺转移酶首步限速关'],
        s2: ['5-氟尿嘧啶 / FdUMP', '不可逆共价“自杀抑制”胸苷酸合酶（TS），彻底断绝 dTMP'],
        s3: ['甲氨蝶呤 (MTX)', '紧咬二氢叶酸还原酶（DHFR）阻止 DHF 再生，饿死一碳单位池'],
        s4: ['AZT 与阿昔洛韦', '分别依赖 HIV 逆转录酶缺 3′-校对及疱疹病毒 TK 磷酸化激活精准链终止'],
        note: '<strong>选择性毒力的生化基石：</strong>肿瘤细胞与病毒感染细胞正在极速复制 DNA，对 dNTP/一碳叶酸流渴求度高出静止体细胞数十倍；其中阿昔洛韦仅由病毒自带的胸苷激酶（HSV-TK）高效启动磷酸化，从而高度放过健康宿主细胞。'
      }
    };
    host.innerHTML = `<div class="lab-head"><h3>交互氮与核苷酸代谢临床靶点图谱：尿素循环、RNR变构与抗代谢药物</h3><span>NITROGEN &amp; NUCLEOTIDE LAB</span></div>
      <div class="lab-tabs" data-tabs>${Object.entries(PANELS).map(([k, v], i) => `<button class="lab-btn ${i === 0 ? 'active' : ''}" data-p="${k}">${v.title.split(' ')[0]}</button>`).join('')}</div>
      <div class="lab-readout" data-out></div>
      <div class="lab-note" data-note></div>`;
    let cur = 'urea';
    function render() {
      host.querySelectorAll('[data-p]').forEach(b => b.classList.toggle('active', b.dataset.p === cur));
      const P = PANELS[cur];
      host.querySelector('[data-out]').innerHTML = [P.s1, P.s2, P.s3, P.s4].map(([k, v]) => `<div class="lab-stat"><small>${k}</small><strong>${v}</strong></div>`).join('');
      host.querySelector('[data-note]').innerHTML = P.note;
    }
    host.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => { cur = b.dataset.p; render(); }));
    render();
  }

  // 12. Chapter 36/41: Codon-Anticodon Wobble & Mutation Impact Simulator
  function mountCodonMutation(host) {
    const TABLE = {
      UUU:'Phe',UUC:'Phe',UUA:'Leu',UUG:'Leu',CUU:'Leu',CUC:'Leu',CUA:'Leu',CUG:'Leu',
      AUU:'Ile',AUC:'Ile',AUA:'Ile',AUG:'Met(起始)',GUU:'Val',GUC:'Val',GUA:'Val',GUG:'Val',
      UCU:'Ser',UCC:'Ser',UCA:'Ser',UCG:'Ser',CCU:'Pro',CCC:'Pro',CCA:'Pro',CCG:'Pro',
      ACU:'Thr',ACC:'Thr',ACA:'Thr',ACG:'Thr',GCU:'Ala',GCC:'Ala',GCA:'Ala',GCG:'Ala',
      UAU:'Tyr',UAC:'Tyr',UAA:'STOP',UAG:'STOP',CAU:'His',CAC:'His',CAA:'Gln',CAG:'Gln',
      AAU:'Asn',AAC:'Asn',AAA:'Lys',AAG:'Lys',GAU:'Asp',GAC:'Asp',GAA:'Glu',GAG:'Glu',
      UGU:'Cys',UGC:'Cys',UGA:'STOP',UGG:'Trp',CGU:'Arg',CGC:'Arg',CGA:'Arg',CGG:'Arg',
      AGU:'Ser',AGC:'Ser',AGA:'Arg',AGG:'Arg',GGU:'Gly',GGC:'Gly',GGA:'Gly',GGG:'Gly'
    };
    const PRESETS = [
      { label: '同义兼摇摆配对 (GAA → GAG)', wt: 'GAA', mut: 'GAG', info: '密码子第 3 位发生转换（A→G），编码氨基酸均为 <strong>Glu</strong>（同义突变 Silent mutation）；按 Crick 摇摆假说，反密码子第 1 位 U 可同时识别 A 与 G。' },
      { label: '镰刀型错义突变 (GAG → GUG)', wt: 'GAG', mut: 'GUG', info: '极性带负电的 <strong>Glu</strong> 被替换为极度疏水的 <strong>Val</strong>（错义突变 Missense），致使血红蛋白 β 链在脱氧态聚合成僵硬纤维导致镰刀型贫血。' },
      { label: '无义终止与阻遏拯救 (UAC → UAG)', wt: 'UAC', mut: 'UAG', info: '编码 <strong>Tyr</strong> 的 UAC 突变为琥珀终止密码子 <strong>UAG（无义突变 Nonsense）</strong>；在带有基因间阻遏 tRNA（反密码子突变为 5′-CUA-3′ 却仍被 TyrRS 氨酰化）的菌株中可恢复全长表达！' },
      { label: '脱氨基常见突变 (CGA → UGA)', wt: 'CGA', mut: 'UGA', info: '胞嘧啶自发或 5-甲基胞嘧啶氧化脱氨诱发 <strong>Arg → 终止密码 UGA</strong> 截断；注意特殊上下游 SECIS 茎环配合 SelB 时可把 UGA 重编码为第 21 种氨基酸 <strong>硒代半胱氨酸 (Sec)</strong>！' },
      { label: '单碱基移码与插入诱变 (GCU → +A AGC)', wt: 'GCU', mut: 'AGC', info: '吖啶类/溴化乙锭等平面嵌合剂插入碱基造成后续所有三联体阅读框彻底错位（<strong>Frameshift 移码突变</strong>），迅速碰到终止密码子或产生完全无意义的多肽链。' }
    ];
    host.innerHTML = `<div class="lab-head"><h3>交互遗传密码、摇摆配对与点突变/抑制突变模拟器</h3><span>CODON &amp; MUTATION LAB</span></div>
      <div class="lab-tabs" data-tabs>${PRESETS.map((p, i) => `<button class="lab-btn ${i === 0 ? 'active' : ''}" data-i="${i}">${p.label}</button>`).join('')}</div>
      <div class="lab-readout" data-out></div>
      <div class="lab-note" data-note></div>`;
    let idx = 0;
    function revCompRna(c) {
      const m = { A:'U', U:'A', G:'C', C:'G' };
      return c.split('').reverse().map(b => m[b]).join('');
    }
    function render() {
      host.querySelectorAll('[data-i]').forEach(b => b.classList.toggle('active', Number(b.dataset.i) === idx));
      const P = PRESETS[idx];
      const aaWt = TABLE[P.wt] || '?';
      const aaMut = TABLE[P.mut] || '?';
      host.querySelector('[data-out]').innerHTML = `
        <div class="lab-stat"><small>野生型密码子 → 产物</small><strong>5′-${P.wt}-3′ → ${aaWt}</strong></div>
        <div class="lab-stat"><small>突变后密码子 → 产物</small><strong style="color:var(--rust)">5′-${P.mut}-3′ → ${aaMut}</strong></div>
        <div class="lab-stat"><small>互补标准反密码子</small><strong>3′-${revCompRna(P.mut).split('').reverse().join('')}-5′ (5′-${revCompRna(P.mut)}-3′)</strong></div>
        <div class="lab-stat"><small>编码DNA (有义链)</small><strong>5′-${P.wt.replace(/U/g,'T')}-3′ → ${P.mut.replace(/U/g,'T')}</strong></div>`;
      host.querySelector('[data-note]').innerHTML = P.info;
    }
    host.querySelectorAll('[data-i]').forEach(b => b.addEventListener('click', () => { idx = Number(b.dataset.i); render(); }));
    render();
  }

  // 13. Chapter 43: Operon (Lac + Trp Attenuation) & Epigenetic Gene Switch Simulator
  function mountOperonSwitch(host) {
    const CASES = {
      lac_glc_only: { tab: 'Lac: +葡 −乳糖', fold: '基础极低 (~1×)', lacI: '四聚体死死压在双操纵基因形成 DNA 环', cap: 'cAMP 极低，CAP 不结合', out: '无转录：首选优质葡萄糖已关闭腺苷酸环化酶，且无异乳糖解除 LacI 阻遏。' },
      lac_both: { tab: 'Lac: +葡 +乳糖', fold: '微弱漏表达 (~2–5×)', lacI: '异乳糖变构脱落 LacI（阻遏撤除）', cap: '葡萄糖高→cAMP 仍低，CAP 缺席无法招募 RNAP', out: '仍不高效表达！证明必须“有乳糖解除负控”**且**“无葡萄糖激活 CAP 正控”双信号同时满足才肯放行。' },
      lac_lac_only: { tab: 'Lac: −葡 +乳糖', fold: '全速激活 (~1300×)', lacI: '异乳糖使 LacI 彻底解离退出启动子区', cap: '低糖飙高 cAMP → CAP 二聚体拉住 RNAP α-CTD 强招募', out: '最高约 1300 倍表达 <i>lacZ/Y/A</i> 狂吃乳糖！由协同正负双重控制精密达成。' },
      trp_high: { tab: 'Trp: 高色氨酸', fold: '双关刹停 (1×)', lacI: 'Trp 充当辅阻遏物激活 TrpR 二聚体盖住启动子', cap: '核糖体快速闯过前导肽双 UGG → 3–4 区配成 GC 终止发夹 (衰减)', out: '即使逃过 TrpR 的少许 mRNA 也立刻被前导序列 <i>trpL</i> 3–4 衰减子提前撞停，双层压制达 700 倍调控跨度。' },
      trp_low: { tab: 'Trp: 低色氨酸饥饿', fold: '全开产酶 (~700×)', lacI: 'TrpR 呈游离脱辅酶无活性态离开操纵子', cap: '缺 Trp-tRNA 令核糖体卡死在 1 区串联 UGG 密码子 → 逼出 2–3 抗终止环', out: 'RNA 聚合酶一路畅通越过衰减子全长转录 <i>trpE–A</i> 五连合成酶基因拯救色氨酸匮乏！' }
    };
    host.innerHTML = `<div class="lab-head"><h3>交互原核操纵子开关与衰减器逻辑台：Lac 双控 vs Trp 衰减</h3><span>GENE REGULATION LAB</span></div>
      <div class="lab-tabs" data-tabs>${Object.entries(CASES).map(([k, v], i) => `<button class="lab-btn ${i === 0 ? 'active' : ''}" data-c="${k}">${v.tab}</button>`).join('')}</div>
      <div class="lab-readout" data-out></div>
      <div class="lab-note" data-note></div>`;
    let cur = 'lac_lac_only';
    function render() {
      host.querySelectorAll('[data-c]').forEach(b => b.classList.toggle('active', b.dataset.c === cur));
      const C = CASES[cur];
      host.querySelector('[data-out]').innerHTML = `
        <div class="lab-stat"><small>转录表达倍率</small><strong style="color:var(--moss)">${C.fold}</strong></div>
        <div class="lab-stat"><small>阻遏蛋白状态 (LacI / TrpR)</small><strong>${C.lacI}</strong></div>
        <div class="lab-stat"><small>激活子 / 核糖体衰减位</small><strong>${C.cap}</strong></div>`;
      host.querySelector('[data-note]').innerHTML = `<strong>分子决策解读：</strong>${C.out}`;
    }
    host.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => { cur = b.dataset.c; render(); }));
    render();
  }

  // 14. Chapter 44: Genomic Library Size N = ln(1-P)/ln(1-f), PCR & Vector Selector
  function mountMolBioTech(host) {
    const VECTORS = {
      plasmid: { name: '质粒 Plasmid (pUC19/pBR322)', insKb: 8, copy: '高拷贝 (菌落)', host: '细菌转化 · 蓝白斑', note: '插入容量最小（&le;10 kb），适合单基因亚克隆与高效蛋白表达；破坏 <i>lacZ′</i> 多克隆位点使 X-gal 平板显**白色菌落**（完整空载体为蓝色）。' },
      lambda: { name: 'λ 噬菌体替换载体 (Genomic)', insKb: 17, copy: '噬菌斑 (~8.2×10⁵)', host: '体外包装侵染大肠杆菌', note: '切除中间“填充片段 (stuffer)”后恰收 15–20 kb 基因组片段；经由公式 <i>N</i> = ln(1−0.99)/ln(1−17/3.2×10⁶) 算得覆盖 99% 人类基因组约需 8.22×10⁵ 个噬菌斑。' },
      cosmid: { name: '黏粒 Cosmid (含 cos 位点)', insKb: 45, copy: '大型质粒环状复制', host: 'λ 噬菌体头部严选包装', note: '仅含质粒复制子、抗性与 <i>cos</i> 包装序列的 5 kb 小载体，逼迫必须连接 37–52 kb 超长外源 DNA 才塞得进噬菌体衣壳。' },
      bac: { name: '细菌人工染色体 BAC (F因子)', insKb: 200, copy: '1–2 拷贝/细胞防重排', host: '电穿孔 (parA/parB稳配)', note: '可稳定携带高达 300 kb 超大片段而不易缺失重排，是人类基因组计划（HGP）分层图谱测序（Hierarchical shotgun）的绝对主力骨干载体！' },
      yac: { name: '酵母人工染色体 YAC', insKb: 1000, copy: '线状真核染色体', host: '含 ARS、着丝粒与端粒', note: '容量突破 &gt;1 Mb，配备酵母 ARS 复制起点、着丝粒、左右臂 TRP1/URA3 筛选标记及四膜虫端粒保护末端。' }
    };
    host.innerHTML = `<div class="lab-head"><h3>交互分子克隆载体选型、人类基因组文库克隆数计算与 PCR 指数扩增</h3><span>MOLECULAR BIOTECH LAB</span></div>
      <div class="lab-tabs" data-tabs>${Object.entries(VECTORS).map(([k, v], i) => `<button class="lab-btn ${i === 0 ? 'active' : ''}" data-v="${k}">${v.name.split(' ')[0]}</button>`).join('')}</div>
      <div class="lab-readout" data-out></div>
      <div class="lab-note" data-note></div>`;
    let cur = 'lambda';
    function render() {
      host.querySelectorAll('[data-v]').forEach(b => b.classList.toggle('active', b.dataset.v === cur));
      const V = VECTORS[cur];
      const f = (V.insKb * 1000) / 3.2e9;
      const n99 = Math.ceil(Math.log(1 - 0.99) / Math.log(1 - f));
      host.querySelector('[data-out]').innerHTML = `
        <div class="lab-stat"><small>典型外源插入容量</small><strong>${V.insKb} kb</strong></div>
        <div class="lab-stat"><small>99% 人类基因组(3.2 Gb)所需最少克隆 N</small><strong style="color:var(--moss)">${n99.toLocaleString()} 个</strong></div>
        <div class="lab-stat"><small>导入与存在形态</small><strong>${V.copy}</strong></div>
        <div class="lab-stat"><small>宿主与经典筛选逻辑</small><strong>${V.host}</strong></div>`;
      host.querySelector('[data-note]').innerHTML = `<strong>${V.name}：</strong>${V.note} <span style="opacity:.8">（若走 PCR 30 轮退火扩增，理论模板片段数量将呈 2³⁰ ≈ 1.07×10⁹ 倍指数放大；精准基因编辑时 Cas9 识别 5′-NGG-3′ PAM 后引发双链断裂，走 NHEJ 生随机微缺失敲除，提供模板走 HDR 实现定点替换。）</span>`;
    }
    host.querySelectorAll('[data-v]').forEach(b => b.addEventListener('click', () => { cur = b.dataset.v; render(); }));
    render();
  }

  document.querySelectorAll('[data-biochem-lab]').forEach(host => {
    const kind = host.getAttribute('data-biochem-lab');
    if (kind === 'aa-titration') mountAATitration(host);
    else if (kind === 'hb-oxygen') mountHbOxygen(host);
    else if (kind === 'protease-lysozyme') mountProteaseLysozyme(host);
    else if (kind === 'allostery-mwc') mountAllosteryMWC(host);
    else if (kind === 'purification-calc') mountPurificationCalc(host);
    else if (kind === 'signal-cascade') mountSignalCascade(host);
    else if (kind === 'bioenergetics-calc') mountBioenergetics(host);
    else if (kind === 'oxphos-etc') mountOxPhosETC(host);
    else if (kind === 'glycolysis-tca-atp') mountGlucoseATP(host);
    else if (kind === 'fa-metabolism-lab') mountFAMetabolism(host);
    else if (kind === 'nitrogen-nucleotide-lab') mountNitrogenNucleotide(host);
    else if (kind === 'codon-mutation-lab') mountCodonMutation(host);
    else if (kind === 'operon-regulation-lab') mountOperonSwitch(host);
    else if (kind === 'molbio-tech-lab') mountMolBioTech(host);
  });
})();
