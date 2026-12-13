/* ASTRA NØVA · Interactive learning upgrade · 2026-12-13 */
(() => {
  'use strict';
  const root = document.getElementById('page-content');
  if (!root) return;

  function values(lab) {
    const out = {};
    lab.querySelectorAll('[data-machine-input]').forEach(el => out[el.dataset.machineInput] = el.tagName === 'SELECT' ? el.value : Number(el.value));
    return out;
  }
  function tab(lab) {
    const nav = lab && lab.querySelector('.simple-machine-tabs');
    if (!nav || nav.querySelector('[data-machine-tab="two-stroke-engine"]')) return;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'simple-machine-tab';
    b.dataset.machineTab = 'two-stroke-engine'; b.textContent = 'Two-stroke engine';
    b.setAttribute('aria-pressed','false'); nav.append(b);
  }
  function controls(lab) {
    const host = lab.querySelector('.simple-machine-controls');
    if (!host || host.querySelector('[data-machine-input="crankAngle"]')) return;
    host.innerHTML =
      '<label class="simple-machine-control"><span>Crank angle · rotate the engine</span><div><input type="range" min="0" max="360" step="5" value="35" data-machine-input="crankAngle"><output>35°</output></div></label>' +
      '<label class="simple-machine-control"><span>Engine speed</span><div><input type="range" min="600" max="3600" step="100" value="1800" data-machine-input="rpm"><output>1800 rpm</output></div></label>';
  }
  function svg(body, label) {
    return '<svg class="simple-machine-svg astra-machine-scene" viewBox="0 0 760 330" role="img" aria-label="' + label + '">' +
      '<defs><linearGradient id="astraMetal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D7DEE0"/><stop offset=".5" stop-color="#899BA8"/><stop offset="1" stop-color="#506477"/></linearGradient>' +
      '<linearGradient id="astraWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D5B77E"/><stop offset="1" stop-color="#9D7449"/></linearGradient></defs>' +
      '<path d="M25 292H735" stroke="#C9BEAD" stroke-width="2"/>' + body + '</svg>';
  }
  function lever(v) {
    const cls = v.leverClass || 'first';
    const p = Math.max(0,Math.min(1,(Number(v.position || 50)-20)/60));
    const load = Number(v.loadForce || 100), effort = Number(v.effortForce || 60);
    let body = '', title = '', detail = '';
    if (cls === 'second') {
      const nut = 260 + p*115;
      title = 'Second-class lever · nutcracker';
      detail = 'The hinge is the fulcrum, the nut is the load in the middle, and effort is applied at the long handles. Moving the nut closer to the hinge increases the effort arm relative to the load arm.';
      body = '<path d="M145 223Q120 178 145 128L166 116L184 226Z" fill="url(#astraWood)" stroke="#765637" stroke-width="4"/>' +
        '<path d="M145 128L577 58Q602 54 607 77L598 101L178 184Z" fill="url(#astraMetal)" stroke="#526477" stroke-width="4"/>' +
        '<path d="M145 226L575 270Q604 273 608 251L600 229L179 189Z" fill="#BEA178" stroke="#765637" stroke-width="4"/>' +
        '<path d="M' + (nut-18) + ' 147L' + nut + ' 129L' + (nut+18) + ' 147L' + nut + ' 165Z" fill="#BD7890" stroke="#75485D" stroke-width="3"/>' +
        '<circle cx="150" cy="176" r="12" fill="#718397" stroke="#34495E" stroke-width="4"/>' +
        '<text x="375" y="34" class="scene-label" text-anchor="middle">SECOND-CLASS LEVER · NUTCRACKER</text>' +
        '<text x="' + nut + '" y="112" class="scene-label" text-anchor="middle">LOAD · NUT</text><text x="155" y="255" class="scene-label">HINGE</text><text x="640" y="118" class="scene-label">EFFORT</text>';
    } else if (cls === 'third') {
      const ex = 250 + p*170;
      title = 'Third-class lever · tweezers';
      detail = 'Effort is applied between the fulcrum and the load. Tweezers trade force advantage for a larger, more controlled movement at the tips.';
      body = '<path d="M165 115Q360 142 624 80M165 219Q360 190 624 252" fill="none" stroke="#A6814E" stroke-width="14" stroke-linecap="round"/>' +
        '<path d="M165 115L150 219" stroke="#718397" stroke-width="6"/><path d="M' + ex + ' 116V205" stroke="#688B71" stroke-width="5" stroke-dasharray="6 5"/>' +
        '<path d="M' + ex + ' 205L' + (ex-10) + ' 187L' + (ex+10) + ' 187Z" fill="#688B71"/><circle cx="615" cy="165" r="13" fill="#BD7890" stroke="#75485D" stroke-width="3"/>' +
        '<text x="370" y="34" class="scene-label" text-anchor="middle">THIRD-CLASS LEVER · TWEEZERS</text><text x="157" y="259" class="scene-label">FULCRUM</text><text x="' + ex + '" y="232" class="scene-label" text-anchor="middle">EFFORT</text><text x="620" y="198" class="scene-label">LOAD</text>';
    } else {
      const fx = 275 + p*190, tilt = (effort-load)/Math.max(load,effort,1)*7;
      title = 'First-class lever · see-saw';
      detail = 'The fulcrum sits between the load and effort. The see-saw tilts according to the turning effects on each side; changing the fulcrum position changes the lever arms.';
      body = '<g transform="rotate(' + tilt.toFixed(2) + ' ' + fx + ' 180)"><path d="M105 160H655" stroke="url(#astraWood)" stroke-width="19" stroke-linecap="round"/>' +
        '<rect x="126" y="120" width="72" height="40" rx="9" fill="#B6C7CB" stroke="#637988" stroke-width="3"/><rect x="561" y="120" width="72" height="40" rx="9" fill="#B6C7CB" stroke="#637988" stroke-width="3"/>' +
        '<path d="M' + fx + ' 180L' + (fx-57) + ' 269H' + (fx+57) + 'Z" fill="#8796A2" stroke="#53687A" stroke-width="4"/><path d="M' + (fx-57) + ' 269H' + (fx+57) + '" stroke="#455A6C" stroke-width="8"/>' +
        '<circle cx="161" cy="111" r="23" fill="#D7A0A8" stroke="#805A69" stroke-width="3"/><circle cx="596" cy="111" r="23" fill="#93AEB4" stroke="#536C78" stroke-width="3"/></g>' +
        '<path d="M161 67V98M596 67V98" stroke="#688B71" stroke-width="5"/><path d="M151 87L161 102L171 87M586 87L596 102L606 87" fill="none" stroke="#688B71" stroke-width="4"/>' +
        '<text x="380" y="25" class="scene-label" text-anchor="middle">FIRST-CLASS LEVER · SEE-SAW</text><text x="380" y="308" class="scene-label" text-anchor="middle">FULCRUM BETWEEN LOAD AND EFFORT</text>' +
        '<text x="161" y="56" class="scene-label" text-anchor="middle">LOAD · ' + load + ' N</text><text x="596" y="56" class="scene-label" text-anchor="middle">EFFORT · ' + effort + ' N</text>';
    }
    return {html:svg(body,'Interactive ' + title),title:title,detail:detail};
  }
  function pulley(v) {
    const pull = Math.max(0,Math.min(90,Number(v.pull || 30))), by = 182-pull*.85;
    const body = '<path d="M70 100V285H570V100" fill="#D5C7B1" stroke="#8F7959" stroke-width="8"/><path d="M70 118H570" stroke="#9C805B" stroke-width="18"/>' +
      '<path d="M125 145V270M515 145V270" stroke="#BAA17A" stroke-width="4"/><path d="M125 214Q320 198 515 214" fill="none" stroke="#6F9CAB" stroke-width="4"/>' +
      '<path d="M355 100V75" stroke="#52677A" stroke-width="7"/><circle cx="355" cy="75" r="34" fill="url(#astraMetal)" stroke="#465D70" stroke-width="5"/><circle cx="355" cy="75" r="9" fill="#E6D6B9" stroke="#52677A" stroke-width="3"/>' +
      '<path d="M321 75A34 34 0 0 0 389 75V' + (by-26) + '" fill="none" stroke="#9A7748" stroke-width="5"/><path d="M321 75V' + (by-8) + '" stroke="#9A7748" stroke-width="5"/>' +
      '<g transform="translate(321 ' + by + ')"><path d="M-29 0H29L23 45H-23Z" fill="#B98D5D" stroke="#765637" stroke-width="3"/><path d="M-25 8Q0 0 25 8" stroke="#78AEBB" stroke-width="8" fill="none"/><path d="M-20 -2Q0 -21 20 -2" fill="none" stroke="#765637" stroke-width="4"/></g>' +
      '<path d="M389 100V155" stroke="#688B71" stroke-width="3" stroke-dasharray="4 4"/><text x="355" y="28" class="scene-label" text-anchor="middle">SINGLE FIXED PULLEY · WELL</text>' +
      '<text x="321" y="' + (by+64) + '" class="scene-label" text-anchor="middle">WATER BUCKET</text><text x="478" y="121" class="scene-label">PULL DOWN</text><text x="320" y="315" class="scene-label" text-anchor="middle">THE PULLEY CHANGES THE DIRECTION OF YOUR PULL</text>';
    return {html:svg(body,'Single fixed pulley lifting a bucket from a well'),title:'A pulley above a well',detail:'Pulling ' + pull + ' cm of rope raises the bucket by the same distance in an ideal single fixed pulley. It changes the direction of effort; ideal mechanical advantage is 1.'};
  }
  function incline(v) {
    const angle = Math.max(15,Math.min(45,Number(v.angle || 30))), pos = Math.max(10,Math.min(90,Number(v.position || 45)))/100;
    const bx = 185+295*pos, by = 251-145*pos, px = Math.max(80,bx-68), py = 232-Math.max(0,(px-185)*.45);
    const body = '<path d="M455 50H690V242H455Z" fill="#9CAAB3" stroke="#53677A" stroke-width="4"/><path d="M455 50H690V76H455Z" fill="#D7DEE0" stroke="#53677A" stroke-width="4"/>' +
      '<path d="M470 82H676" stroke="#E8EDF0" stroke-width="3"/><circle cx="508" cy="249" r="26" fill="#344A5E"/><circle cx="508" cy="249" r="11" fill="#D6BD91"/><circle cx="646" cy="249" r="26" fill="#344A5E"/><circle cx="646" cy="249" r="11" fill="#D6BD91"/>' +
      '<path d="M165 257L455 112L455 257Z" fill="#D9C6A3" stroke="#98764E" stroke-width="4"/><path d="M165 257L455 112" stroke="#C18B61" stroke-width="12" stroke-linecap="round"/>' +
      '<g transform="translate(' + bx + ' ' + by + ') rotate(-26)"><rect x="-26" y="-48" width="54" height="44" rx="5" fill="#C89B61" stroke="#765637" stroke-width="3"/><path d="M-16 -37H17" stroke="#F1E8D6" stroke-width="3"/><text x="1" y="-21" text-anchor="middle" class="scene-label">BOX</text></g>' +
      '<g transform="translate(' + px + ' ' + py + ')"><circle cx="0" cy="-49" r="12" fill="#D4A27E" stroke="#805D4B" stroke-width="2"/><path d="M-2 -36L12 -8L28 -1M7 -22L31 -33L48 -45M8 -8L-4 26L-25 47M9 -8L26 23L40 48" fill="none" stroke="#405B72" stroke-width="9" stroke-linecap="round"/><path d="M46 -45L57 -48" stroke="#D4A27E" stroke-width="7" stroke-linecap="round"/><path d="M-10 -62Q0 -77 11 -63" fill="#172A3F"/></g>' +
      '<path d="M' + (px+49) + ' ' + (py-47) + 'L' + (bx-23) + ' ' + (by-37) + '" stroke="#688B71" stroke-width="4"/><path d="M' + (bx-30) + ' ' + (by-42) + 'L' + (bx-16) + ' ' + (by-43) + 'L' + (bx-23) + ' ' + (by-30) + '" fill="none" stroke="#688B71" stroke-width="4"/>' +
      '<text x="568" y="30" class="scene-label" text-anchor="middle">LOADING A BOX ONTO A TRUCK</text><text x="276" y="300" class="scene-label" text-anchor="middle">RAMP ANGLE ' + angle + '°</text><text x="80" y="290" class="scene-label">PUSH</text>';
    return {html:svg(body,'Human pushing a box up an inclined plane onto a truck'),title:'Loading ramp · box and person',detail:'The person pushes the box up the ramp instead of lifting it vertically. For an ideal frictionless ramp at ' + angle + '°, the component of weight along the ramp is mg sin θ. The longer path reduces the force needed but increases the distance travelled.'};
  }
  function wheelAxle(v) {
    const ratio = Math.max(2,Math.min(5,Number(v.ratio || 3))), rot = Number(v.rotation || 45);
    let wheels = '';
    [245,545].forEach(x => {
      let spokes = '';
      for(let i=0;i<8;i++) spokes += '<path d="M0 -8V-45" transform="rotate(' + (rot+i*45) + ')" stroke="#42596D" stroke-width="7" stroke-linecap="round"/>';
      wheels += '<g transform="translate(' + x + ' 219)"><circle r="62" fill="#263B50" stroke="#101E2E" stroke-width="7"/><circle r="48" fill="url(#astraMetal)" stroke="#5F7181" stroke-width="5"/>' + spokes + '<circle r="17" fill="#D0B27C" stroke="#5A6875" stroke-width="4"/><circle r="6" fill="#172A3F"/></g>';
    });
    const body = '<path d="M123 150L181 116H610L677 154L650 193H154Z" fill="#A9B6BE" stroke="#526679" stroke-width="5"/><path d="M178 121L218 82H560L610 121Z" fill="#D9E0E0" stroke="#526679" stroke-width="4"/>' +
      '<path d="M242 91H340L326 120H224ZM359 91H530L571 120H345Z" fill="#8CA8B6" stroke="#536D7D" stroke-width="3"/><path d="M164 151H655" stroke="#D8C29A" stroke-width="6"/>' +
      '<path d="M245 219H545" stroke="#9B7446" stroke-width="18" stroke-linecap="round"/>' + wheels +
      '<text x="380" y="30" class="scene-label" text-anchor="middle">CAR CHASSIS · WHEEL AND AXLE</text><text x="380" y="307" class="scene-label" text-anchor="middle">WHEEL ROTATION ' + rot + '° · RADIUS RATIO ' + ratio + ':1</text><text x="380" y="185" class="scene-label" text-anchor="middle">AXLE</text>';
    return {html:svg(body,'Car chassis showing wheels connected by an axle'),title:'Car chassis and axle',detail:'The wheel radius is ' + ratio + ' times the axle radius in this adjustable model. For an ideal wheel and axle, mechanical advantage = wheel radius ÷ axle radius. Turning the wheel turns the axle with it.'};
  }
  function engine(v) {
    const angle = Math.max(0,Math.min(360,Number(v.crankAngle || 35))), rpm = Math.max(600,Number(v.rpm || 1800));
    const rad = angle*Math.PI/180, py = 94+(1-Math.cos(rad))*42, cx = 430+Math.cos(rad)*38, cy = 222+Math.sin(rad)*29;
    const up = angle < 180, phase = up ? 'UPSTROKE · COMPRESSION + INDUCTION' : 'DOWNSTROKE · POWER + EXHAUST / TRANSFER';
    const body = '<rect x="244" y="38" width="210" height="222" rx="9" fill="#AAB6BF" stroke="#52687A" stroke-width="5"/><rect x="264" y="49" width="170" height="192" rx="4" fill="#F6F0E4" stroke="#7D8E9B" stroke-width="3"/>' +
      '<rect x="278" y="' + py + '" width="142" height="29" rx="5" fill="url(#astraMetal)" stroke="#43596B" stroke-width="4"/><path d="M287 ' + (py+7) + 'H411M287 ' + (py+18) + 'H411" stroke="#556D7F" stroke-width="3"/>' +
      '<path d="M349 ' + (py+29) + 'L' + cx + ' ' + cy + '" stroke="#65798A" stroke-width="12" stroke-linecap="round"/><circle cx="430" cy="222" r="39" fill="#C8A66D" stroke="#775D37" stroke-width="5"/><circle cx="' + cx + '" cy="' + cy + '" r="10" fill="#EDE3CF" stroke="#526679" stroke-width="4"/><circle cx="430" cy="222" r="9" fill="#526679"/>' +
      '<path d="M285 38V24H312V38M390 38V24H414V38" stroke="#735D3A" stroke-width="3" fill="#D7B77D"/><path d="M244 117H218V144H244" fill="#93B5BF" stroke="#52687A" stroke-width="4"/><path d="M454 161H478V190H454" fill="#C88B9F" stroke="#845367" stroke-width="4"/>' +
      '<path d="M264 105H230" stroke="#688B71" stroke-width="4"/><path d="M230 105L242 96V114Z" fill="#688B71"/><path d="M454 170H493" stroke="#BD7890" stroke-width="4"/><path d="M493 170L481 161V179Z" fill="#BD7890"/>' +
      '<text x="350" y="16" class="scene-label" text-anchor="middle">SIMPLIFIED TWO-STROKE ENGINE CUTAWAY</text><text x="161" y="101" class="scene-label" text-anchor="middle">INLET</text><text x="540" y="174" class="scene-label" text-anchor="middle">EXHAUST</text><text x="350" y="286" class="scene-label" text-anchor="middle">' + phase + '</text><text x="350" y="310" class="scene-label" text-anchor="middle">CRANK ' + angle + '° · ' + rpm + ' RPM</text>';
    return {html:svg(body,'Interactive two-stroke engine cutaway'),title:phase,detail:up ? 'On the upward stroke, the charge in the cylinder is compressed while the increasing crankcase volume draws in a fresh charge through the inlet. This is a simplified teaching view of compression and induction.' : 'On the downward power stroke, expanding gases drive the piston and turn the crankshaft. Near the lower part of the stroke, the exhaust and transfer ports open: exhaust leaves and fresh charge moves from the crankcase into the cylinder.'};
  }
  function draw(lab) {
    if (!lab) return;
    const key = lab.dataset.machine, v = values(lab);
    let m = null;
    if(key==='lever') m=lever(v);
    if(key==='fixed-pulley') m=pulley(v);
    if(key==='inclined-plane') m=incline(v);
    if(key==='wheel-axle') m=wheelAxle(v);
    if(key==='two-stroke-engine') { controls(lab); m=engine(v); }
    if(!m) return;
    const stage=lab.querySelector('.simple-machine-stage'), readout=lab.querySelector('.simple-machine-readout');
    if(stage) stage.innerHTML=m.html;
    if(readout) readout.innerHTML='<article><b>'+m.title+'</b><span>'+m.detail+'</span></article>';
    lab.querySelectorAll('[data-machine-input]').forEach(input=>{const output=input.parentElement.querySelector('output');if(output){const unit=input.dataset.machineInput==='crankAngle'?'°':input.dataset.machineInput==='rpm'?' rpm':input.dataset.machineInput==='pull'?' cm':input.dataset.machineInput==='position'?'%':input.dataset.machineInput==='angle'?'°':input.dataset.machineInput==='rotation'?'°':'';output.textContent=input.value+unit;}});
  }
  function upgrade(lab) {
    if(!lab) return;
    tab(lab);
    if(lab.dataset.machine==='two-stroke-engine') controls(lab);
    draw(lab);
  }
  document.addEventListener('click', event => {
    const b=event.target.closest('[data-machine-tab]');
    if(!b) return;
    const lab=b.closest('[data-simple-machine-lab]');
    if(lab) (window.requestAnimationFrame || (fn=>setTimeout(fn,0)))(()=>upgrade(lab));
  });
  document.addEventListener('input', event => {
    const lab=event.target.closest('[data-simple-machine-lab]');
    if(lab && event.target.matches('[data-machine-input]')) draw(lab);
  });
  document.addEventListener('change', event => {
    const lab=event.target.closest('[data-simple-machine-lab]');
    if(lab && event.target.matches('[data-machine-input]')) draw(lab);
  });

  const observer=new MutationObserver(records=>{
    records.forEach(record=>{
      if(record.type==='attributes' && record.attributeName==='data-machine') upgrade(record.target);
      if(record.type==='childList') record.addedNodes.forEach(node=>{
        if(!(node instanceof Element)) return;
        if(node.matches && node.matches('[data-simple-machine-lab]')) upgrade(node);
        if(node.querySelectorAll) node.querySelectorAll('[data-simple-machine-lab]').forEach(upgrade);
      });
    });
  });
  observer.observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['data-machine']});
  root.querySelectorAll('[data-simple-machine-lab]').forEach(upgrade);

  // A click anywhere on a diagram chooses the nearest invisible target.
  // The explicit buttons remain the source of truth for which overlay opens.
  root.addEventListener('click', event => {
    const stage = event.target.closest('.cell-image-stage, .cycle-image-stage');
    if (!stage || event.target.closest('button[data-action]')) return;
    const targets = Array.from(stage.querySelectorAll('.cell-image-hotspot, .cycle-image-hotspot'));
    if (!targets.length) return;
    let nearest = null, nearestDistance = Infinity;
    targets.forEach(target => {
      const box = target.getBoundingClientRect();
      const dx = event.clientX - (box.left + box.width/2);
      const dy = event.clientY - (box.top + box.height/2);
      const d = dx*dx + dy*dy;
      if (d < nearestDistance) { nearestDistance = d; nearest = target; }
    });
    if (nearest) nearest.click();
  });

  function improveFormula(dialog) {
    if(!dialog || dialog.dataset.astraEnhanced==='true') return;
    dialog.dataset.astraEnhanced='true';
    const title=(dialog.querySelector('.formula-card-title-row b')?.textContent || '').toLowerCase();
    const expression=(dialog.querySelector('.formula-expression')?.textContent || '').toLowerCase();
    dialog.querySelectorAll('details.geo-disclosure').forEach(d=>d.open=true);
    let heading='', body='', answer='';
    if((title+' '+expression).includes('discriminant')) {
      heading='Worked example · use the discriminant';
      body='For 2x² − 5x + 2 = 0, identify a = 2, b = −5 and c = 2. Then D = b² − 4ac = 25 − 16 = 9. Since D is positive, the equation has two distinct real roots.';
      answer='x = (5 ± √9) / 4 = (5 ± 3) / 4  →  x = 2 or x = ½';
    } else if(/quadratic|roots/.test(title+' '+expression)) {
      heading='Worked example · factorise a quadratic';
      body='Solve x² − 5x + 6 = 0. Find two numbers whose product is +6 and whose sum is −5. They are −2 and −3, so split the middle term and factorise.';
      answer='x² − 2x − 3x + 6 = 0  →  (x − 2)(x − 3) = 0  →  x = 2 or x = 3';
    } else if(/binomial|identity|factor/.test(title+' '+expression)) {
      heading='Worked example · recognise the structure';
      body='For x² − 9, recognise a difference of two squares. Both terms are perfect squares, and the middle term is absent.';
      answer='x² − 9 = x² − 3² = (x − 3)(x + 3)';
    }
    if(heading) {
      const section=document.createElement('section'); section.className='formula-quick-example';
      section.innerHTML='<h3>'+heading+'</h3><p>'+body+'</p><div class="example-answer">'+answer+'</div>';
      dialog.append(section);
    }
  }
  const modal=document.getElementById('modal-root');
  if(modal) new MutationObserver(()=>{
    modal.querySelectorAll('.formula-expanded-dialog').forEach(improveFormula);
    modal.querySelectorAll('.formula-expanded-dialog details.geo-disclosure').forEach(d=>d.open=true);
  }).observe(modal,{subtree:true,childList:true});

  new MutationObserver(()=>{
    root.querySelectorAll('.cell-explorer-viewer-note').forEach(node=>{
      const note='Select any part of the illustration to open the nearest structure reference, or choose a structure from the index.';
      if(node.textContent!==note) node.textContent=note;
    });
  }).observe(root,{subtree:true,childList:true});
})();