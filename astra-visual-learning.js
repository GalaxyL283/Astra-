/* ASTRA NØVA · Visual Learning Studio · 18 Dec 2026
   Reuses every existing Formula Vault study-guide section, adds clean 2D/3D diagrams,
   and synchronises stage highlights with browser narration. No auth or data changes. */
(() => {
'use strict';
const root=document.getElementById('page-content'); if(!root)return;
const P={n:'#142B45',g:'#B58B52',b:'#B9CEDB',b2:'#E2ECF1',s:'#B8C9B4',s2:'#E5ECE1',r:'#D9B6B2',r2:'#F1E3E0',c:'#F2EBDD',w:'#FFFEFA',m:'#65788C'};let sceneSequence=0,scenePrefix='av';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slug=v=>String(v||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const guides=()=>window.ASTRA_VAULT_STUDY_CONTENT?.guides||[];
const narrativeFor=(g,s)=>window.ASTRA_LESSON_NARRATIVES?.[g?.title]?.sections?.[s?.heading]||null;
const narrativeSectionIds={
 "First law — law of inertia":"first-law",
 "Second law — force and acceleration":"second-law",
 "Third law — action and reaction":"third-law"
};
const narrativeTopicId=g=>g?.title==="Newton’s three laws of motion"?"newtons-laws":null;
const text=(x,y,t,size=16,weight=650,anchor='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="'+P.n+'" font-family="Space Grotesk,Manrope,sans-serif" font-size="'+size+'" font-weight="'+weight+'">'+esc(t)+'</text>';
const cut=(v,n=27)=>{v=String(v||'').replace(/\s+/g,' ').trim();return v.length>n?v.slice(0,n-1)+'…':v;};
function getGuide(d){const t=d.querySelector('.vault-guide-title b')?.textContent?.trim(),s=d.closest('[data-formula-section]')?.dataset.formulaSection;return guides().find(g=>g.title===t&&(!s||g.subject===s))||guides().find(g=>g.title===t);}
function stages(g,s){const n=narrativeFor(g,s);if(n?.stages?.length)return n.stages.slice(0,8).map(x=>({label:String(x.label||'Step').trim(),say:String(x.say||x.label||'').trim()}));let a=g.flow?.length?g.flow:(s.steps?.length?s.steps:(s.points?.length?s.points:[]));if(!a.length)a=[s.body||s.example||s.heading];return a.slice(0,6).map((v,i)=>({label:String(v).replace(/\s+/g,' ').trim(),say:String(g.flow?.length?(s.points?.[i]||v):v).replace(/\s+/g,' ').trim()}));}
function kind(g,s){
 const t=(g.subject+' '+g.title+' '+s.heading+' '+(g.diagram||'')).toLowerCase();
 if(/levels of biological organisation/.test(t))return'levels';
 if(/water cycle|carbon cycle|nitrogen cycle|oxygen cycle/.test(t))return'cycle';
 if(g.flow?.length)return'process';
 if(/plant cell vs animal|plant.*animal cell/.test(t))return'compare';
 if(/cell organelle|cell atlas|cell structure/.test(t))return'cell';
 if(/classification|taxonomy|kingdom|phylum/.test(t))return'tree';
 if(/thomson|rutherford|bohr|atomic model/.test(t))return'atommodels';
 if(/atomic mass|atomic number|isotope|dalton|atom/.test(t))return'atom';
 if(/newton|first law|second law|third law/.test(t))return'force';
 if(/equation of motion|velocity|acceleration|projectile/.test(t))return'motion';
 if(/work, energy|kinetic|potential energy|power/.test(t))return'energy';
 if(/simple machine|lever|pulley|inclined plane|wheel and axle|wedge|screw/.test(t))return'machine';
 if(/chemical law|conservation of mass|constant proportion|conservation of energy/.test(t))return'chem';
 if(/molecule|bond|mole|reaction/.test(t))return'molecule';
 if(/geometry|circle|triangle|quadrilateral|area|volume|solid/.test(t))return'geometry';
 if(/square|cube|algebra|identity|root|equation|factor|mathematics/.test(t))return'math';
 return'process';
}
function head(title,mode){scenePrefix='astra-v-'+(++sceneSequence);return '<svg class="astra-scene-svg '+(mode==='3d'?'astra-scene-3d':'')+'" viewBox="0 0 820 360" role="img" aria-label="'+esc(title)+'"><defs><marker id="'+scenePrefix+'-arr" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6" fill="'+P.n+'"/></marker><linearGradient id="'+scenePrefix+'-gold" x2="1" y2="1"><stop stop-color="#F7E9CB"/><stop offset=".6" stop-color="#D4B47C"/><stop offset="1" stop-color="#B58B52"/></linearGradient><linearGradient id="'+scenePrefix+'-blue" x2="1" y2="1"><stop stop-color="#E5F0F4"/><stop offset=".6" stop-color="#B9CEDB"/><stop offset="1" stop-color="#829FB1"/></linearGradient><linearGradient id="'+scenePrefix+'-sage" x2="1" y2="1"><stop stop-color="#E7EFE3"/><stop offset=".6" stop-color="#B8C9B4"/><stop offset="1" stop-color="#829A7B"/></linearGradient><filter id="'+scenePrefix+'-shadow" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#142B45" flood-opacity=".13"/></filter></defs><rect x="1" y="1" width="818" height="358" rx="18" fill="'+P.w+'" stroke="#E8E1D6"/>';}
const endSvg='</svg>';
function box(x,y,w,h,v,i,fill,mode){const f=mode==='3d'?'url(#'+scenePrefix+'-'+['gold','blue','sage'][i%3]+')':fill;return '<g class="astra-scene-node" data-step="'+i+'"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="15" fill="'+f+'" stroke="'+P.n+'" stroke-opacity=".48" stroke-width="1.7" filter="url(#'+scenePrefix+'-shadow)"/><circle cx="'+(x+23)+'" cy="'+(y+22)+'" r="11" fill="'+P.n+'"/><text x="'+(x+23)+'" y="'+(y+26)+'" text-anchor="middle" fill="'+P.w+'" font-size="12" font-weight="700">'+(i+1)+'</text>'+text(x+w/2+7,y+h/2+6,cut(v,23),15,700)+'</g>';}
function wrapCycleLabel(value,max=20){
 const words=String(value||'').split(/\s+/),lines=[];let line='';
 words.forEach(word=>{const next=line?line+' '+word:word;if(next.length>max&&line){lines.push(line);line=word;}else line=next;});
 if(line)lines.push(line);return lines.slice(0,2);
}
function cycleNode(x,y,stage,i,mode,fill){
 const lines=wrapCycleLabel(stage?.label||'Process',20),cy=y+37;
 const fillValue=mode==='3d'?'url(#'+scenePrefix+'-'+['blue','sage','gold'][i%3]+')':fill;
 const title=text(x+109,y+30,lines[0]||'Process',12.5,750)+(lines[1]?text(x+109,y+44,lines[1],12.5,750):'');
 const detail=String(stage?.say||'').replace(/\s+/g,' ').trim();
 const sub='<text x="'+(x+109)+'" y="'+(y+64)+'" text-anchor="middle" fill="#526A80" font-family="Manrope,sans-serif" font-size="9.5" font-weight="600">'+esc(cut(detail,24))+'</text>';
 return '<g class="astra-scene-node astra-cycle-node" data-step="'+i+'"><rect x="'+x+'" y="'+y+'" width="190" height="78" rx="13" fill="'+fillValue+'" stroke="'+P.n+'" stroke-opacity=".36" stroke-width="1.5" filter="url(#'+scenePrefix+'-shadow)"/><circle cx="'+(x+25)+'" cy="'+cy+'" r="13" fill="'+P.n+'"/><text x="'+(x+25)+'" y="'+(cy+4)+'" text-anchor="middle" fill="'+P.w+'" font-size="12" font-weight="700">'+(i+1)+'</text>'+title+sub+'</g>';
}
function cycleSvg(g,st,mode){
 const title=g.title.toLowerCase();
 const isWater=/water/.test(title),isCarbon=/carbon/.test(title),isNitrogen=/nitrogen/.test(title);
 const center=isWater?'H₂O':isCarbon?'CO₂':isNitrogen?'N₂':'O₂';
 const label=isWater?'WATER':isCarbon?'CARBON':isNitrogen?'NITROGEN':'OXYGEN';
 const note=isWater?'moves through land, air and water':isCarbon?'moves through living and non-living stores':isNitrogen?'is converted between usable forms':'moves between living systems, air and water';
 const n=Math.min(6,st.length),top=[32,315,598],bottom=n===6?[598,315,32]:[598,32];
 const coords=[];
 for(let i=0;i<n;i++)coords.push({x:i<3?top[i]:bottom[i-3],y:i<3?62:220});
 let o=head(g.title,mode);
 // A simple serpentine path makes the order unambiguous without crossing arrows.
 const paths=[];
 if(n>1)paths.push('M222 101 H315','M505 101 H598');
 if(n>=4)paths.push('M693 140 C748 163 748 197 693 220');
 if(n===5)paths.push('M598 259 H222');
 if(n===6)paths.push('M598 259 H505','M315 259 H222');
 if(n>=5)paths.push('M127 220 C72 197 72 163 127 140');
 paths.forEach((d,i)=>o+='<path class="astra-scene-link" data-step="'+i+'" d="'+d+'" fill="none" stroke="'+P.g+'" stroke-width="3.3" stroke-linecap="round" marker-end="url(#'+scenePrefix+'-arr)"/>');
 const fills=[P.b2,P.s2,P.c,P.r2,P.b2,P.s2];
 coords.forEach((p,i)=>o+=cycleNode(p.x,p.y,st[i],i,mode,fills[i%fills.length]));
 o+='<g class="astra-cycle-center"><rect x="306" y="164" width="208" height="51" rx="25" fill="#F8F5EF" stroke="#D8CCB8" stroke-width="1.3"/>'+text(410,185,label+' · '+center,15,750)+text(410,202,note,10,600)+'</g>';
 o+=text(410,338,'Follow the numbered pathway; each arrow leads to the next process.',12,600);
 return o+endSvg;
}

function scene(g,s,st,mode,k){
 let o=head(g.title,mode);
 if(k==='cycle')return cycleSvg(g,st,mode);
 if(k==='cell'||k==='compare'){
  const draw=(cx,plant,off)=>{o+=plant?'<rect x="'+(cx-130)+'" y="91" width="260" height="170" rx="27" fill="'+(mode==='3d'?'url(#'+scenePrefix+'-sage)':P.s2)+'" stroke="'+P.n+'" stroke-width="4"/>':'<ellipse cx="'+cx+'" cy="176" rx="130" ry="85" fill="'+(mode==='3d'?'url(#'+scenePrefix+'-blue)':P.b2)+'" stroke="'+P.n+'" stroke-width="4"/>';
   o+='<ellipse class="astra-scene-node" data-step="'+off+'" cx="'+(cx-10)+'" cy="176" rx="40" ry="33" fill="'+(mode==='3d'?'url(#'+scenePrefix+'-gold)':P.r2)+'" stroke="'+P.n+'" stroke-width="2.5"/><circle cx="'+(cx-10)+'" cy="176" r="11" fill="'+P.g+'"/>';
   o+='<ellipse class="astra-scene-node" data-step="'+(off+1)+'" cx="'+(cx+68)+'" cy="134" rx="28" ry="14" transform="rotate(-20 '+(cx+68)+' 134)" fill="'+(mode==='3d'?'url(#'+scenePrefix+'-gold)':P.c)+'" stroke="'+P.n+'" stroke-width="2"/><path d="M'+(cx+47)+' 134q21 -22 42 0" fill="none" stroke="'+P.g+'" stroke-width="3"/>';
   if(plant)o+='<rect class="astra-scene-node" data-step="'+(off+2)+'" x="'+(cx-99)+'" y="104" width="58" height="28" rx="11" fill="'+P.s+'" stroke="'+P.n+'" stroke-width="2"/><ellipse class="astra-scene-node" data-step="'+(off+3)+'" cx="'+(cx+67)+'" cy="220" rx="41" ry="22" fill="'+P.b+'" stroke="'+P.n+'" stroke-width="2"/>';};
  if(k==='compare'){draw(220,true,0);draw(600,false,3);o+=text(220,49,'PLANT CELL',18,750)+text(600,49,'ANIMAL CELL',18,750)+text(220,300,'Cell wall · chloroplast · large vacuole',12,600)+text(600,300,'Flexible boundary · vesicles',12,600);}
  else{const pl=/plant/.test(g.title.toLowerCase());draw(410,pl,0);o+=text(410,48,pl?'PLANT CELL':'CELL STRUCTURE',18,750)+text(410,320,'Nucleus · mitochondria · membrane · cytoplasm',14,650);}
  return o+endSvg;
 }
 if(k==='atom'||k==='atommodels'){
  if(k==='atommodels'){[145,410,675].forEach((x,i)=>{o+='<g class="astra-scene-node" data-step="'+i+'">';if(i===0)o+='<circle cx="'+x+'" cy="158" r="66" fill="'+(mode==='3d'?'url(#'+scenePrefix+'-gold)':P.c)+'" stroke="'+P.n+'" stroke-width="3"/>'+[-28,23,-7,38,-39].map((v,j)=>'<circle cx="'+(x+v)+'" cy="'+(147+j*11)+'" r="9" fill="'+P.b+'"/>').join('');if(i===1)o+='<circle cx="'+x+'" cy="158" r="13" fill="'+P.g+'"/><ellipse cx="'+x+'" cy="158" rx="70" ry="36" fill="none" stroke="'+P.b+'" stroke-width="3" transform="rotate(-25 '+x+' 158)"/><ellipse cx="'+x+'" cy="158" rx="70" ry="36" fill="none" stroke="'+P.r+'" stroke-width="3" transform="rotate(55 '+x+' 158)"/><circle cx="'+(x+64)+'" cy="127" r="8" fill="'+P.n+'"/>';if(i===2)o+='<circle cx="'+x+'" cy="158" r="14" fill="'+P.g+'"/><circle cx="'+x+'" cy="158" r="43" fill="none" stroke="'+P.b+'" stroke-width="3"/><circle cx="'+x+'" cy="158" r="72" fill="none" stroke="'+P.r+'" stroke-width="3"/><circle cx="'+(x+43)+'" cy="158" r="8" fill="'+P.n+'"/>';o+='</g>'+text(x,264,['THOMSON','RUTHERFORD','BOHR'][i],16,750)+text(x,287,['Electrons in positive matter','Dense central nucleus','Quantised electron shells'][i],12,600);});}
  else{o+='<g class="astra-scene-node" data-step="0"><circle cx="410" cy="175" r="48" fill="'+(mode==='3d'?'url(#'+scenePrefix+'-gold)':P.r2)+'" stroke="'+P.n+'" stroke-width="2.5"/><circle cx="392" cy="161" r="12" fill="'+P.g+'"/><circle cx="427" cy="160" r="12" fill="'+P.b+'"/></g>';[[88,0],[137,35],[185,-22]].forEach((v,i)=>o+='<g class="astra-scene-node" data-step="'+(i+1)+'"><ellipse cx="410" cy="175" rx="'+v[0]+'" ry="'+Math.round(v[0]*.4)+'" transform="rotate('+v[1]+' 410 175)" fill="none" stroke="'+[P.b,P.r,P.g][i]+'" stroke-width="3"/><circle cx="'+(410+v[0]*.85)+'" cy="'+(175+v[0]*.2)+'" r="8" fill="'+P.n+'"/></g>');o+=text(410,45,'NUCLEUS AND ELECTRON SHELLS',17,750)+text(410,330,'Atomic number = protons · Mass number = protons + neutrons',14,650);}
  return o+endSvg;
 }
 if(k==='tree'){o+=box(310,30,200,52,'Living organisms',0,P.c,mode);o+='<path d="M410 82v35H130M410 117H710" fill="none" stroke="'+P.n+'" stroke-width="2"/>';['Monera','Protista','Fungi','Plantae','Animalia'].forEach((v,i)=>{const x=60+i*145;o+='<path d="M'+(x+56)+' 117v33" stroke="'+P.n+'" stroke-width="2"/>'+box(x,150,112,60,v,i+1,[P.b2,P.c,P.r2,P.s2,P.b2][i],mode);});return o+text(410,284,'Kingdom → Phylum / Division → Class → Order → Family → Genus → Species',12,650)+endSvg;}
 if(k==='levels'){const a=['CELL','TISSUE','ORGAN','ORGAN SYSTEM','ORGANISM'],w=[102,116,126,159,144];let x=23;a.forEach((v,i)=>{o+=box(x,135,w[i],82,v,i,[P.r2,P.b2,P.s2,P.c,P.b2][i],mode);x+=w[i]+14;if(i<4)o+='<path class="astra-scene-link" data-step="'+i+'" d="M'+(x-13)+' 176h8" stroke="'+P.g+'" stroke-width="3" marker-end="url(#'+scenePrefix+'-arr)"/>';});return o+text(410,280,'Each level is organised from the level before it.',15,650)+endSvg;}
 if(k==='force'){const h=s.heading.toLowerCase();if(/third|action|reaction/.test(h))o+='<rect x="125" y="140" width="190" height="94" rx="16" fill="'+P.b2+'" stroke="'+P.n+'" stroke-width="3"/><rect x="505" y="140" width="190" height="94" rx="16" fill="'+P.c+'" stroke="'+P.n+'" stroke-width="3"/>'+text(220,195,'BODY A',18,750)+text(600,195,'BODY B',18,750)+'<g class="astra-scene-node" data-step="0"><path d="M320 162h170m-15 -12 15 12 -15 12M500 218H330m15 -12 -15 12 15 12" stroke="'+P.g+'" stroke-width="6" fill="none"/></g>'+text(410,95,'Equal and opposite forces',17,750);else if(/second|force|acceleration/.test(h))o+='<rect x="325" y="188" width="170" height="90" rx="14" fill="'+(mode==='3d'?'url(#'+scenePrefix+'-gold)':P.c)+'" stroke="'+P.n+'" stroke-width="3"/><g class="astra-scene-node" data-step="0"><path d="M410 183V80m-13 15 13 -15 13 15" stroke="'+P.g+'" stroke-width="6" fill="none"/></g><g class="astra-scene-node" data-step="1"><path d="M500 230h170m-15 -12 15 12 -15 12" stroke="'+P.b+'" stroke-width="6" fill="none"/></g>'+text(410,245,'m',22,750)+text(410,55,'F = ma',19,750)+text(625,210,'a',18,750);else o+='<path d="M90 286H730" stroke="#C9BDA9" stroke-width="5"/><rect x="325" y="188" width="170" height="96" rx="14" fill="'+P.b2+'" stroke="'+P.n+'" stroke-width="3"/><g class="astra-scene-node" data-step="0"><path d="M410 183V83m-13 15 13 -15 13 15" stroke="'+P.g+'" stroke-width="6" fill="none"/></g>'+text(410,55,'ΣF = 0',20,750)+text(410,244,'object',17,700);return o+endSvg;}
 if(k==='motion'){o+='<path d="M95 42V300H735" stroke="'+P.n+'" stroke-width="2.5" fill="none"/><path d="M95 248L690 76" stroke="'+P.g+'" stroke-width="5" fill="none"/><path d="M95 248H690V76Z" fill="'+P.b2+'" opacity=".7"/><g class="astra-scene-node" data-step="0">'+text(68,48,'v',18,750)+text(741,327,'t',18,750)+text(395,163,'slope = acceleration',17,700)+'</g><g class="astra-scene-node" data-step="1"><path d="M95 248V76m-9 14 9 -14 9 14" stroke="'+P.r+'" stroke-width="4" fill="none"/>'+text(400,278,'Area under the graph = displacement',14,650)+'</g>';return o+text(410,340,'Uniform acceleration gives a straight velocity–time line.',13,600)+endSvg;}
 if(k==='energy'){o+='<path d="M55 272Q185 272 260 112T470 112T690 270H765" fill="none" stroke="'+P.s+'" stroke-width="10" stroke-linecap="round"/>';[[260,108,P.g,"Potential energy"],[470,112,P.b,"Motion"],[690,265,P.r,"Kinetic energy"]].forEach((v,i)=>o+='<g class="astra-scene-node" data-step="'+i+'"><circle cx="'+v[0]+'" cy="'+v[1]+'" r="21" fill="'+v[2]+'" stroke="'+P.n+'" stroke-width="2.5"/>'+text(v[0],v[1]-32,v[3],14,700)+'</g>');return o+endSvg;}
 if(k==='machine'){o+='<path d="M105 282H715" stroke="#C9BDA9" stroke-width="5"/><path d="M220 276L410 85L600 276Z" fill="'+P.r2+'" stroke="'+P.n+'" stroke-width="3"/><rect x="290" y="132" width="112" height="62" rx="12" fill="'+(mode==='3d'?'url(#'+scenePrefix+'-gold)':P.c)+'" stroke="'+P.n+'" stroke-width="2.5"/>'+text(346,169,'LOAD',15,750)+'<g class="astra-scene-node" data-step="1"><path d="M520 276V62m-14 16 14 -16 14 16" stroke="'+P.g+'" stroke-width="5" fill="none"/></g>';return o+text(410,336,'A machine changes the size or direction of an applied force.',14,650)+endSvg;}
 if(k==='math'||k==='geometry'){if(/cube|volume|solid/.test(s.heading.toLowerCase()))o+='<g class="astra-scene-node" data-step="0"><polygon points="250,118 410,55 570,118 410,182" fill="'+(mode==='3d'?'url(#'+scenePrefix+'-blue)':P.b2)+'" stroke="'+P.n+'" stroke-width="3"/><polygon points="250,118 410,182 410,315 250,250" fill="'+(mode==='3d'?'url(#'+scenePrefix+'-sage)':P.s2)+'" stroke="'+P.n+'" stroke-width="3"/><polygon points="410,182 570,118 570,250 410,315" fill="'+(mode==='3d'?'url(#'+scenePrefix+'-gold)':P.c)+'" stroke="'+P.n+'" stroke-width="3"/></g>'+text(410,345,'Volume = length × breadth × height',15,700);else o+='<g class="astra-scene-node" data-step="0"><rect x="210" y="70" width="210" height="210" fill="'+P.c+'" stroke="'+P.n+'" stroke-width="3"/><rect x="420" y="70" width="105" height="210" fill="'+P.b2+'" stroke="'+P.n+'" stroke-width="3"/><rect x="210" y="175" width="210" height="105" fill="'+P.r2+'" stroke="'+P.n+'" stroke-width="3"/><rect x="420" y="175" width="105" height="105" fill="'+P.s2+'" stroke="'+P.n+'" stroke-width="3"/>'+text(315,177,'a²',24,750)+text(470,130,'ab',20,750)+text(315,240,'ab',20,750)+text(470,240,'b²',20,750)+'</g>'+text(410,335,'(a + b)² = a² + 2ab + b²',18,750);return o+endSvg;}
 if(k==='chem'){
  const h=s.heading.toLowerCase();
  if(/mass/.test(h)){
   o+='<rect x="48" y="76" width="300" height="208" rx="15" fill="'+P.b2+'" stroke="#CBD8DF"/><rect x="472" y="76" width="300" height="208" rx="15" fill="'+P.s2+'" stroke="#CBD8DF"/>'+text(198,105,'REACTANTS',15,750)+text(622,105,'PRODUCTS',15,750);
   // 2H₂ + O₂ → 2H₂O; every atom is conserved.
   const molecule=(cx,cy,type,index)=>{if(type==='H2')return '<g class="astra-scene-node" data-step="'+index+'"><path d="M'+(cx-16)+' '+cy+'H'+(cx+16)+'" stroke="'+P.n+'" stroke-width="4"/><circle cx="'+(cx-18)+'" cy="'+cy+'" r="11" fill="'+P.b+'" stroke="'+P.n+'" stroke-width="1.5"/><circle cx="'+(cx+18)+'" cy="'+cy+'" r="11" fill="'+P.b+'" stroke="'+P.n+'" stroke-width="1.5"/></g>';if(type==='O2')return '<g class="astra-scene-node" data-step="'+index+'"><path d="M'+(cx-18)+' '+cy+'H'+(cx+18)+'" stroke="'+P.n+'" stroke-width="5"/><circle cx="'+(cx-19)+'" cy="'+cy+'" r="14" fill="'+P.g+'" stroke="'+P.n+'" stroke-width="1.5"/><circle cx="'+(cx+19)+'" cy="'+cy+'" r="14" fill="'+P.g+'" stroke="'+P.n+'" stroke-width="1.5"/></g>';return '<g class="astra-scene-node" data-step="'+index+'"><path d="M'+cx+' '+cy+'L'+(cx-22)+' '+(cy-17)+'M'+cx+' '+cy+'L'+(cx+22)+' '+(cy-17)+'" stroke="'+P.n+'" stroke-width="4"/><circle cx="'+cx+'" cy="'+cy+'" r="15" fill="'+P.g+'" stroke="'+P.n+'" stroke-width="1.5"/><circle cx="'+(cx-22)+'" cy="'+(cy-17)+'" r="10" fill="'+P.b+'" stroke="'+P.n+'" stroke-width="1.5"/><circle cx="'+(cx+22)+'" cy="'+(cy-17)+'" r="10" fill="'+P.b+'" stroke="'+P.n+'" stroke-width="1.5"/></g>';};
   o+=molecule(130,170,'H2',0)+molecule(250,170,'H2',0)+molecule(190,235,'O2',0);
   o+='<path d="M365 178H445m-14 -11 14 11 -14 11" fill="none" stroke="'+P.g+'" stroke-width="5"/>';
   o+=molecule(560,172,'H2O',1)+molecule(685,172,'H2O',1);
   o+=text(198,263,'4 H atoms + 2 O atoms',12,650)+text(622,263,'4 H atoms + 2 O atoms',12,650);
   o+=text(410,323,'2H₂ + O₂  →  2H₂O',19,750);
  }else if(/proportion/.test(h)){
   const water=(cx,cy,i)=>'<g class="astra-scene-node" data-step="0"><path d="M'+cx+' '+cy+'L'+(cx-24)+' '+(cy-21)+'M'+cx+' '+cy+'L'+(cx+24)+' '+(cy-21)+'" stroke="'+P.n+'" stroke-width="5" stroke-linecap="round"/><circle cx="'+cx+'" cy="'+cy+'" r="19" fill="'+P.g+'" stroke="'+P.n+'" stroke-width="1.5"/><circle cx="'+(cx-24)+'" cy="'+(cy-21)+'" r="12" fill="'+P.b+'" stroke="'+P.n+'" stroke-width="1.5"/><circle cx="'+(cx+24)+'" cy="'+(cy-21)+'" r="12" fill="'+P.b+'" stroke="'+P.n+'" stroke-width="1.5"/></g>';
   o+=text(410,67,'Every pure water sample has the same composition',18,750);
   [205,410,615].forEach((x,i)=>o+=water(x,160,i));
   o+='<rect x="252" y="238" width="316" height="56" rx="12" fill="'+P.cream+'" stroke="#D8CCB8"/>'+text(410,260,'H : O = 1 : 8 by mass',17,750)+text(410,280,'Two hydrogen atoms for every one oxygen atom',11,600);
  }else{
   o+='<rect x="92" y="86" width="250" height="178" rx="15" fill="'+P.c+'" stroke="#D8CCB8" stroke-width="2"/><rect x="478" y="86" width="250" height="178" rx="15" fill="'+P.b2+'" stroke="#C7D7E0" stroke-width="2"/>'+text(217,119,'REACTING SYSTEM',15,750)+text(603,119,'SURROUNDINGS',15,750);
   o+='<g class="astra-scene-node" data-step="0"><circle cx="217" cy="172" r="35" fill="'+P.g+'" fill-opacity=".78" stroke="'+P.n+'" stroke-width="2"/>'+text(217,178,'energy',13,750)+'</g>';
   o+='<g class="astra-scene-node" data-step="2"><path d="M350 164H460m-14 -10 14 10 -14 10M460 194H350m14 -10 -14 10 14 10" fill="none" stroke="'+P.g+'" stroke-width="4"/></g>';
   o+='<g class="astra-scene-node" data-step="1"><circle cx="603" cy="172" r="35" fill="'+P.b+'" stroke="'+P.n+'" stroke-width="2"/>'+text(603,178,'energy',13,750)+'</g>';
   o+=text(410,304,'Energy is transferred or transformed — never created or destroyed.',13,650);
  }
  return o+endSvg;
 }
 if(k==='molecule'){o+='<path d="M410 180L285 92M410 180L535 92" stroke="'+P.n+'" stroke-width="12" stroke-linecap="round"/><g class="astra-scene-node" data-step="0"><circle cx="410" cy="180" r="48" fill="'+(mode==='3d'?'url(#'+scenePrefix+'-gold)':P.g)+'" stroke="'+P.n+'" stroke-width="3"/>'+text(410,188,'O',28,800)+'</g><g class="astra-scene-node" data-step="1"><circle cx="285" cy="92" r="34" fill="'+(mode==='3d'?'url(#'+scenePrefix+'-blue)':P.b2)+'" stroke="'+P.n+'" stroke-width="3"/><circle cx="535" cy="92" r="34" fill="'+(mode==='3d'?'url(#'+scenePrefix+'-blue)':P.b2)+'" stroke="'+P.n+'" stroke-width="3"/>'+text(285,100,'H',22,800)+text(535,100,'H',22,800)+'</g>';return o+text(410,300,'Atoms join through bonds to form molecules.',16,700)+text(410,328,'Schematic illustration · not drawn to scale',12,600)+endSvg;}
 const a=st.length?st:[{label:'Observe'},{label:'Understand'},{label:'Connect'},{label:'Remember'}],w=132,gap=(700-w*a.length)/Math.max(1,a.length-1);let x=60;a.slice(0,5).forEach((v,i)=>{o+=box(x,132,w,82,v.label,i,[P.c,P.b2,P.s2,P.r2][i%4],mode);if(i<a.length-1)o+='<path class="astra-scene-link" data-step="'+i+'" d="M'+(x+w+2)+' 174h'+(gap-4)+'" stroke="'+P.g+'" stroke-width="3" marker-end="url(#'+scenePrefix+'-arr)"/>';x+=w+gap;});return o+text(410,282,'One clear idea at a time.',15,650)+endSvg;
}
function written(s,g){let h='';const n=narrativeFor(g,s);if(n){h+='<section class="astra-narrative-intro"><span class="astra-narrative-kicker">CURATED TEACHING SCRIPT · '+esc(g.subject||'LEARNING').toUpperCase()+'</span><p>'+esc(n.opening||'')+'</p><p>'+esc(n.foundation||'')+'</p></section>';if(s.equation)h+='<div class="astra-visual-equation">'+esc(s.equation)+'</div>';if(n.example)h+='<section class="astra-narrative-example"><h4>'+esc(n.example.title||'Worked example')+'</h4><p>'+esc(n.example.body||'')+'</p></section>';if(n.misconception)h+='<section class="astra-narrative-misconception"><h4>Common misconception</h4><p class="astra-narrative-wrong">'+esc(n.misconception.incorrect||'')+'</p><p>'+esc(n.misconception.correction||'')+'</p></section>';if(n.takeaways?.length)h+='<section class="astra-visual-takeaways"><h4>Key ideas to remember</h4><ul>'+n.takeaways.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></section>';if(n.practice?.length)h+='<section class="astra-narrative-practice"><h4>Check your understanding</h4><ol>'+n.practice.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol></section>';h+='<details class="astra-narrative-transcript"><summary>Read the complete narration transcript</summary><ol class="astra-narrative-stage-list">'+(n.stages||[]).map((x,i)=>'<li class="astra-narrative-stage" data-step="'+i+'"><b>'+esc(x.label||'')+'</b><p>'+esc(x.say||'')+'</p></li>').join('')+'</ol></details>';return h;}if(s.body)h+='<p class="astra-visual-summary">'+esc(s.body)+'</p>';if(s.equation)h+='<div class="astra-visual-equation">'+esc(s.equation)+'</div>';if(s.example)h+='<div class="astra-visual-example"><b>Worked example</b><p>'+esc(s.example)+'</p></div>';if(s.points?.length)h+='<div class="astra-visual-takeaways"><h4>Key points</h4><ul>'+s.points.slice(0,4).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>';if(s.steps?.length>4||s.points?.length>4)h+='<details class="astra-visual-more"><summary>Read the complete explanation</summary>'+(s.steps?.length?'<ol>'+s.steps.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>':'')+(s.points?.length?'<ul>'+s.points.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'')+'</details>';return h;}
function lesson(g,s,i){
 const k=kind(g,s),st=stages(g,s),n=narrativeFor(g,s),data=esc(JSON.stringify({steps:st})),intro=(n?.opening||s.body||s.points?.[0]||s.example||g.subtitle||g.title).slice(0,190);
 const aiTopic=narrativeTopicId(g),aiSection=narrativeSectionIds[s.heading];
 const aiControls=aiTopic&&aiSection
  ?'<div class="astra-ai-actions"><label>AI depth <select data-ai-difficulty aria-label="AI explanation depth"><option value="foundation">Foundation</option><option value="standard" selected>Standard</option><option value="advanced">Advanced</option></select></label><button type="button" data-a="ai-generate">Generate AI supplement</button><span data-ai-status role="status" aria-live="polite">Optional · unreviewed supplement</span></div>'
  :'';
 return '<section class="astra-visual-lesson" data-astra-title="'+esc(g.title)+'" data-astra-heading="'+esc(s.heading)+'" data-astra-kind="'+k+'" data-astra-steps="'+data+'" data-ai-topic="'+esc(aiTopic||'')+'" data-ai-section="'+esc(aiSection||'')+'">'+
 '<details class="astra-lesson-card" '+(i===0?'open':'')+'>'+
 '<summary class="astra-lesson-summary"><span class="astra-lesson-title"><b>'+esc(s.heading)+'</b><small>'+esc(intro)+'</small></span><span class="astra-lesson-chevron" aria-hidden="true">+</span></summary>'+
 '<article class="astra-visual-card"><div class="astra-visual-canvas" data-canvas>'+scene(g,s,st,'2d',k)+'<div class="astra-visual-caption" data-caption>Press Play to follow the explanation, stage by stage.</div></div><div class="astra-visual-copy">'+written(s,g)+'</div><div class="astra-ai-output" data-ai-output hidden></div></article>'+
 '</details><aside class="astra-visual-controls" aria-label="Narration and diagram controls"><div class="astra-narration-buttons"><button class="astra-play" data-a="play">▶ <b>Play narration</b></button><button data-a="pause" disabled>Pause</button><button data-a="resume" disabled>Resume</button><button data-a="replay">↻ Replay</button><label class="astra-narration-speed">Speed <select data-a="speed" aria-label="Narration speed"><option value="0.85">0.85×</option><option value="1" selected>1×</option><option value="1.1">1.1×</option><option value="1.2">1.2×</option><option value="1.35">1.35×</option></select></label><span class="astra-playback-status" data-playback-status role="status" aria-live="polite">On-device voice</span></div><div class="astra-view-switch" role="group" aria-label="Diagram view"><button class="selected" data-a="view" data-view="2d" aria-pressed="true">2D</button><button data-a="view" data-view="3d" aria-pressed="false">3D view</button></div>'+aiControls+'</aside></section>';
}
function comparison(c){if(!c?.headers?.length)return '';return '<section class="astra-visual-compare"><h3>Compare the ideas</h3><div class="astra-visual-table"><table><thead><tr>'+c.headers.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+c.rows.map(r=>'<tr>'+r.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></section>';}
function enhance(d){if(d.dataset.visualStudio==='1')return;const g=getGuide(d),host=d.querySelector('.vault-guide-content');if(!g||!host)return;host.innerHTML='<div class="astra-visual-lessons">'+(g.sections||[]).map((s,i)=>lesson(g,s,i)).join('')+'</div>'+comparison(g.compare)+(g.note?'<p class="astra-visual-note">'+esc(g.note)+'</p>':'');d.dataset.visualStudio='1';}
function machineFallback(){return{subject:'Physics',title:'Simple machines',subtitle:'How machines change force and distance',sections:[{heading:'Lever, pulley and inclined plane',body:'Simple machines make tasks easier by changing the size or direction of a force. Their geometry determines ideal mechanical advantage.',points:['A lever rotates around a fulcrum.','A pulley can change the direction of an applied force.','An inclined plane spreads work over a longer distance.','The wheel and axle, wedge and screw are other simple machines.']}]};}
function enhanceMachine(n){if(n.dataset.visualStudio==='1')return;const g=guides().find(x=>x.diagram==='simple-machines')||machineFallback(),s=g.sections?.[0]||machineFallback().sections[0];n.innerHTML=lesson(g,s,0);n.dataset.visualStudio='1';n.classList.add('astra-machine-visual');}
const running=new WeakMap();
function read(el){try{return JSON.parse(el.dataset.astraSteps||'{}').steps||[]}catch{return [];}}
function highlight(el,i,st){
 el.querySelectorAll('.astra-scene-node[data-step],.astra-scene-link[data-step]').forEach(n=>{const j=Number(n.dataset.step);n.classList.toggle('is-current',j===i);n.classList.toggle('is-done',j<i);});
 el.querySelectorAll('.astra-narrative-stage[data-step]').forEach(n=>{const j=Number(n.dataset.step);n.classList.toggle('is-current',j===i);n.classList.toggle('is-done',j<i);if(j===i)n.setAttribute('aria-current','step');else n.removeAttribute('aria-current');});
 const c=el.querySelector('[data-caption]');if(c)c.textContent=st[i]?.say||st[i]?.label||'';
}
function preferredNarrationVoice(){
 if(!('speechSynthesis'in window))return null;
 const voices=window.speechSynthesis.getVoices()||[];
 const english=voices.filter(v=>/^en([_-]|$)/i.test(v.lang||''));
 const pool=english.length?english:voices;
 if(!pool.length)return null;
 const feminine=/(female|woman|heera|zira|aria|jenny|samantha|ava|hazel|sonia|neerja|priya|serena|karen|tessa|susan|emma|olivia|natasha|monica|raveena|veena)/i;
 const indianEnglish=/^en[-_]in$/i;
 const score=v=>{
  let n=0;
  if(feminine.test(v.name||''))n+=100;
  if(indianEnglish.test(v.lang||''))n+=18;
  else if(/^en[-_]gb$/i.test(v.lang||''))n+=11;
  else if(/^en[-_]us$/i.test(v.lang||''))n+=8;
  if(/male|david|mark|daniel|james/i.test(v.name||''))n-=45;
  if(v.default)n+=2;
  return n;
 };
 return [...pool].sort((a,b)=>score(b)-score(a))[0]||null;
}
function narrationText(value){
 return String(value??'')
  .replace(/H₂O/g,'water')
  .replace(/CO₂/g,'carbon dioxide')
  .replace(/O₂/g,'oxygen')
  .replace(/N₂/g,'nitrogen')
  .replace(/H₂/g,'hydrogen')
  .replace(/ATP/g,'A T P')
  .replace(/DNA/g,'D N A')
  .replace(/RNA/g,'R N A')
  .replace(/\s*&\s*/g,' and ')
  .replace(/\s+\/\s+/g,' or ')
  .replace(/\s*→\s*/g,' leads to ')
  .replace(/\s+/g,' ').trim();
}
function makeNarration(text,rate=1){
 const u=new SpeechSynthesisUtterance(narrationText(text));
 const voice=preferredNarrationVoice();
 if(voice)u.voice=voice;
 u.lang=voice?.lang||'en-IN';
 u.rate=Math.max(.75,Math.min(1.5,Number(rate)||1));
 u.pitch=1.05;
 u.volume=1;
 return u;
}
function updatePlaybackUi(el,status='ready'){
 const playButton=el?.querySelector('[data-a="play"]'),pauseButton=el?.querySelector('[data-a="pause"]'),resumeButton=el?.querySelector('[data-a="resume"]'),statusNode=el?.querySelector('[data-playback-status]');
 if(playButton)playButton.innerHTML=status==='playing'?'◌ <b>Playing narration…</b>':status==='complete'?'↻ <b>Play again</b>':'▶ <b>Play narration</b>';
 if(pauseButton)pauseButton.disabled=status!=='playing';
 if(resumeButton)resumeButton.disabled=status!=='paused';
 if(statusNode)statusNode.textContent=({ready:'On-device voice',playing:'Narration playing · device voice',paused:'Narration paused',complete:'Narration complete · device voice',unavailable:'Voice playback unavailable · transcript available'})[status]||'On-device voice';
}
function stop(el){
 const a=running.get(el);if(a?.timer)clearTimeout(a.timer);if(window.speechSynthesis)window.speechSynthesis.cancel();running.delete(el);updatePlaybackUi(el,'ready');
}
function play(el,startAt=0){
 stop(el);const st=read(el);if(!st.length)return;
 if(!('speechSynthesis'in window)||typeof SpeechSynthesisUtterance==='undefined'){
  updatePlaybackUi(el,'unavailable');const c=el.querySelector('[data-caption]');if(c)c.textContent='Voice playback is not available in this browser. The full written transcript is available below.';return;
 }
 const rate=Number(el.querySelector('[data-a="speed"]')?.value||1),state={i:Math.max(0,Math.min(startAt,st.length-1)),rate,status:'playing'};running.set(el,state);updatePlaybackUi(el,'playing');
 const next=()=>{
  if(running.get(el)!==state)return;
  if(state.i>=st.length){state.status='complete';running.delete(el);updatePlaybackUi(el,'complete');return;}
  highlight(el,state.i,st);
  const done=()=>{if(running.get(el)!==state)return;state.i++;next();},say=st[state.i].say||st[state.i].label;
  const utterance=makeNarration(say,state.rate);state.utterance=utterance;utterance.onend=done;utterance.onerror=()=>{if(running.get(el)===state){running.delete(el);updatePlaybackUi(el,'unavailable');const c=el.querySelector('[data-caption]');if(c)c.textContent='The device voice stopped unexpectedly. Continue with the written transcript below.';}};window.speechSynthesis.speak(utterance);
 };
 next();
}
function pause(el){const state=running.get(el);if(!state||state.status!=='playing'||!('speechSynthesis'in window))return;window.speechSynthesis.pause();state.status='paused';updatePlaybackUi(el,'paused');}
function resume(el){const state=running.get(el);if(!state||state.status!=='paused'||!('speechSynthesis'in window))return;window.speechSynthesis.resume();state.status='playing';updatePlaybackUi(el,'playing');}
function changeSpeed(el){const state=running.get(el);if(!state)return;const index=state.i,wasPaused=state.status==='paused';play(el,index);if(wasPaused)pause(el);}
function setView(el,v){
 stop(el);
 const g=guides().find(x=>x.title===el.dataset.astraTitle)||{title:el.dataset.astraTitle,subject:'Learning'};
 const h=el.dataset.astraHeading||'',s=g.sections?.find(x=>x.heading===h)||{heading:h},st=read(el),svg=scene(g,s,st,v,el.dataset.astraKind||'process'),c=el.querySelector('[data-canvas]');
 if(c){c.querySelector('.astra-scene-svg')?.remove();c.insertAdjacentHTML('afterbegin',svg);const caption=c.querySelector('[data-caption]');if(caption)caption.textContent='Press Play to follow the explanation, stage by stage.';}
 el.querySelectorAll('[data-view]').forEach(b=>{const on=b.dataset.view===v;b.setAttribute('aria-pressed',String(on));b.classList.toggle('selected',on);});
}
function geometryControls(m){
 if(m.dataset.visualStudio==='1')return;
 const art=m.querySelector('.geometry-model-art');if(!art)return;
 const title=m.querySelector('header h2')?.textContent||'Geometry model',desc=m.querySelector('.geometry-model-detail p')?.textContent||'Connect the labelled dimensions to the formula.';
 const bar=document.createElement('div');bar.className='astra-geometry-controls';
 bar.innerHTML='<button data-g="play">▶ Play explanation</button><div class="astra-view-switch" role="group" aria-label="Diagram view"><button class="selected" data-g="view" data-view="2d" aria-pressed="true">2D</button><button data-g="view" data-view="3d" aria-pressed="false">3D view</button></div>';
 art.insertAdjacentElement('afterend',bar);m.dataset.visualStudio='1';
 let timer=null,index=0;const nodes=[...art.querySelectorAll('.geo-part,.geometry-diagram-svg > g')],say=['First, identify the '+title+'. '+desc,'Next, locate the dimensions and labelled parts in the diagram.','Finally, connect the measurements to the displayed formula.'];
 const cancel=()=>{if(timer)clearTimeout(timer);if(window.speechSynthesis)window.speechSynthesis.cancel();};
 const run=()=>{cancel();index=0;const playButton=bar.querySelector('[data-g="play"]');playButton.textContent='Playing explanation…';
  const tick=()=>{if(index>=say.length){playButton.textContent='Play again';return;}
   nodes.forEach((n,j)=>n.classList.toggle('astra-geo-current',j===index));
   const done=()=>{index++;tick();};
   if('speechSynthesis'in window&&typeof SpeechSynthesisUtterance!=='undefined'){const u=new SpeechSynthesisUtterance(say[index]);u.onend=done;u.onerror=done;window.speechSynthesis.speak(u);}else timer=setTimeout(done,3000);
  };tick();
 };
 bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.g==='play')run();if(b.dataset.g==='view'){art.classList.toggle('astra-model-3d',b.dataset.view==='3d');bar.querySelectorAll('[data-view]').forEach(x=>{x.setAttribute('aria-pressed',String(x===b));x.classList.toggle('selected',x===b);});}});
}
function scan(){root.querySelectorAll('.vault-guide-card').forEach(enhance);root.querySelectorAll('.vault-featured-machine').forEach(enhanceMachine);document.querySelectorAll('#modal-root .geometry-model-dialog').forEach(geometryControls);}
function renderAiSupplement(el,result){
 const target=el.querySelector('[data-ai-output]'),n=result?.narrative||{},m=result?.metadata||{};
 if(!target)return;
 const stages=Array.isArray(n.stages)?n.stages:[];
 const working=Array.isArray(n.workedExample?.working)?n.workedExample.working:[];
 const ideas=Array.isArray(n.keyIdeas)?n.keyIdeas:[];
 const questions=Array.isArray(n.practiceQuestions)?n.practiceQuestions:[];
 target.innerHTML='<section class="astra-ai-supplement"><div class="astra-ai-status">AI-GENERATED SUPPLEMENT · NOT TEACHER REVIEWED</div><h3>'+esc(n.title||'Adapted explanation')+'</h3><p class="astra-ai-opening">'+esc(n.opening||'')+'</p><h4>Concept explanation</h4><p>'+esc(n.explanation||'')+'</p><h4>Read the diagram</h4><p>'+esc(n.diagramConnection||'')+'</p><h4>Step-by-step teaching script</h4><ol>'+stages.map(step=>'<li><b>'+esc(step.label||'')+'</b><p>'+esc(step.narration||'')+'</p></li>').join('')+'</ol><section class="astra-ai-example"><h4>'+esc(n.workedExample?.title||'Worked example')+'</h4><p>'+esc(n.workedExample?.question||'')+'</p><ol>'+working.map(step=>'<li>'+esc(step)+'</li>').join('')+'</ol><p><b>Result:</b> '+esc(n.workedExample?.answer||'')+'</p></section><section class="astra-ai-misconception"><h4>Common misconception</h4><p>'+esc(n.misconception?.incorrectIdea||'')+'</p><p>'+esc(n.misconception?.correction||'')+'</p></section><h4>Key ideas</h4><ul>'+ideas.map(item=>'<li>'+esc(item)+'</li>').join('')+'</ul><h4>Check your understanding</h4><ol>'+questions.map(item=>'<li>'+esc(item)+'</li>').join('')+'</ol><p class="astra-ai-provenance">Source: '+esc(m.sourceId||'approved ASTRA source')+' · Grade '+esc(m.grade||'')+' · '+esc(m.difficulty||'standard')+' · Generated '+esc(m.generatedAt||'')+'.</p></section>';
 target.hidden=false;
}
async function generateAiSupplement(button,el){
 const target=el.querySelector('[data-ai-output]'),status=el.querySelector('[data-ai-status]');
 const topicId=el.dataset.aiTopic,sectionId=el.dataset.aiSection;
 const difficulty=el.querySelector('[data-ai-difficulty]')?.value||'standard';
 if(!target||!topicId||!sectionId)return;
 button.disabled=true;button.textContent='Generating…';
 if(status)status.textContent='Requesting an adapted explanation…';
 target.hidden=false;target.innerHTML='<div class="astra-ai-loading" role="status">Preparing a source-grounded supplementary explanation…</div>';
 try{
  if(!window.ASTRA_LEARNING_AI?.generate)throw new Error('The secure ASTRA AI service is not available in this build.');
  const result=await window.ASTRA_LEARNING_AI.generate({topicId,sectionId,difficulty});
  renderAiSupplement(el,result);
  if(status)status.textContent='Generated · not teacher reviewed';
  button.textContent='Regenerate AI supplement';
 }catch(error){
  target.innerHTML='<div class="astra-ai-error" role="alert"><b>The AI supplement could not be generated.</b><p>'+esc(error?.message||'The service is unavailable. Your curated lesson remains available.')+'</p></div>';
  if(status)status.textContent='AI service unavailable';
  button.textContent='Try AI supplement again';
 }finally{
  button.disabled=false;
 }
}
root.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]');
 if(b){const el=b.closest('.astra-visual-lesson');if(!el)return;if(b.dataset.a==='play'){play(el);return;}if(b.dataset.a==='pause'){pause(el);return;}if(b.dataset.a==='resume'){resume(el);return;}if(b.dataset.a==='replay'){play(el,0);return;}if(b.dataset.a==='ai-generate'){generateAiSupplement(b,el);return;}if(b.dataset.a==='view')setView(el,b.dataset.view);}
});
root.addEventListener('change',e=>{if(e.target.matches('[data-a="speed"]')){const el=e.target.closest('.astra-visual-lesson');if(el)changeSpeed(el);}});
root.addEventListener('toggle',e=>{
 const card=e.target.closest?.('.astra-lesson-card');
 if(!card)return;
 const lessons=card.closest('.astra-visual-lessons');
 if(!card.open){stop(card.closest('.astra-visual-lesson'));return;}
 lessons?.querySelectorAll('.astra-lesson-card[open]').forEach(other=>{if(other!==card)other.open=false;});
},true);
scan();new MutationObserver(scan).observe(root,{subtree:true,childList:true});const modal=document.getElementById('modal-root');if(modal)new MutationObserver(scan).observe(modal,{subtree:true,childList:true});
})();