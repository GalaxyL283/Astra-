/* ASTRA NØVA MK–IV foundation: cloud-backed daily tasks + universal command palette.
   This enhancement is intentionally additive and does not alter Supabase/authentication. */
(() => {
  'use strict';
  const root = document.getElementById('page-content');
  if (!root || window.__ASTRA_MK4_FOUNDATION__) return;
  window.__ASTRA_MK4_FOUNDATION__ = true;
  const $ = (s, r=document) => r.querySelector(s);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  /* The old local key is read only for explicit migration; new task writes go through Supabase. */
  const userKey = () => {
    const name = ($('#top-user-name')?.textContent || 'student').trim().toLowerCase().replace(/[^a-z0-9_-]+/g,'-').slice(0,48) || 'student';
    return 'astra_mk4_tasks_v1_' + name;
  };
  const readLegacyTasks = () => {
    try {
      const rows=JSON.parse(localStorage.getItem(userKey())||'[]');
      return Array.isArray(rows)?rows.filter(x=>x&&typeof x.title==='string').slice(0,100):[];
    } catch { return []; }
  };
  let taskCache=[];
  const today = () => { const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
  const prettyDate = value => { if(!value)return 'No due date'; const d=new Date(value+'T12:00:00'); return d.toLocaleDateString(undefined,{day:'numeric',month:'short'}); };
  async function renderTasks(){
    const list=$('#mk4-task-list'); if(!list)return;
    const sync=$('#mk4-task-sync');
    if(sync){sync.textContent='CHECKING STORAGE…';sync.dataset.state='checking';}
    list.innerHTML='<div class="mk4-empty" role="status">Loading your private task list…</div>';
    try {
      if(!window.ASTRA_MK4_TASKS?.list)throw new Error('The ASTRA task service is not available. Refresh the page and try again.');
      const rows=await window.ASTRA_MK4_TASKS.list();
      const mode=window.ASTRA_MK4_TASKS.mode?.()||'cloud';
      if(sync){
        sync.dataset.state=mode==='demo'?'demo':'synced';
        sync.textContent=mode==='demo'?'DEMO DATA · NOT CLOUD SYNCED':'SUPABASE · ACCOUNT SYNCED';
      }
      taskCache=(Array.isArray(rows)?rows:[]).slice(0,100)
        .sort((a,b)=>Number(a.done)-Number(b.done)||(a.due||'9999').localeCompare(b.due||'9999'));
      const done=taskCache.filter(x=>x.done).length;
      const count=$('#mk4-task-count'); if(count)count.textContent=taskCache.length?done+' / '+taskCache.length+' completed':'YOUR PERSONAL TASK LIST';
      const bar=$('#mk4-task-progress span'); if(bar)bar.style.width=(taskCache.length?done/taskCache.length*100:0)+'%';
      const open=taskCache.filter(x=>!x.done), overdue=open.filter(x=>x.due&&x.due<today()).length, dueToday=open.filter(x=>x.due===today()).length;
      const openCount=$('#mk4-open-count'); if(openCount)openCount.textContent=String(open.length);
      const dueCount=$('#mk4-due-count'); if(dueCount)dueCount.textContent=String(dueToday);
      const overdueCount=$('#mk4-overdue-count'); if(overdueCount)overdueCount.textContent=String(overdue);
      const legacy=readLegacyTasks();
      const importPanel=legacy.length
        ?'<div class="mk4-legacy-import"><span>Found '+legacy.length+' browser-only task'+(legacy.length===1?'':'s')+'. They have not been moved to this account.</span><button type="button" data-mk4-import-legacy>Review & import</button></div>'
        :'';
      const taskRows=taskCache.length?taskCache.map(task=>'<div class="mk4-task-row '+(task.done?'is-done':'')+'" data-task-id="'+esc(task.id)+'"><input type="checkbox" data-mk4-toggle="'+esc(task.id)+'" '+(task.done?'checked':'')+' aria-label="Mark '+esc(task.title)+' complete"><div class="mk4-task-copy"><div class="mk4-task-title">'+esc(task.title)+'</div><small class="mk4-task-meta">'+esc(prettyDate(task.due))+'</small></div><span class="mk4-task-priority" data-priority="'+esc(task.priority||'normal')+'">'+esc((task.priority||'normal').toUpperCase())+'</span><button class="mk4-task-delete" type="button" data-mk4-delete="'+esc(task.id)+'" aria-label="Delete task">×</button></div>').join(''):'<div class="mk4-empty">Your list is clear. Add a task to give your day a little structure.</div>';
      list.innerHTML=taskRows+importPanel;
    } catch(err) {
      taskCache=[];
      const missingTable=/42P01|does not exist|schema cache|astra_daily_tasks.*not found/i.test(String(err?.message||''));
      if(sync){
        sync.dataset.state=missingTable?'migration':'error';
        sync.textContent=missingTable?'DATABASE MIGRATION REQUIRED':'SUPABASE CONNECTION ERROR';
      }
      const count=$('#mk4-task-count');if(count)count.textContent='CLOUD LIST UNAVAILABLE';
      const bar=$('#mk4-task-progress span');if(bar)bar.style.width='0%';
      const openCount=$('#mk4-open-count');if(openCount)openCount.textContent='—';
      const dueCount=$('#mk4-due-count');if(dueCount)dueCount.textContent='—';
      const overdueCount=$('#mk4-overdue-count');if(overdueCount)overdueCount.textContent='—';
      const note=missingTable
        ?'The astra_daily_tasks table is missing. An authorised administrator must apply MK_IV_DAILY_TASKS_MIGRATION.sql to the correct Supabase project.'
        :'The task request failed. Check the Supabase session, table permissions, RLS policies and network connection.';
      list.innerHTML='<div class="mk4-task-error" role="alert"><b>Tasks could not be loaded.</b><span>'+esc(err?.message||'Unknown Supabase error.')+'</span><small>'+esc(note)+'</small><button type="button" data-mk4-retry>Retry</button></div>';
    }
  }
  function ensureDashboard(){
    if(!root.querySelector('.dashboard-hero')||root.querySelector('#mk4-daily-board'))return;
    const hero=root.querySelector('.dashboard-hero');
    const board=document.createElement('section');
    board.id='mk4-daily-board'; board.className='mk4-daily-board';
    board.innerHTML='<section class="mk4-task-card"><div class="mk4-card-head"><div><div class="mk4-kicker">PLAN WITH INTENTION</div><h3>Daily task list</h3><div class="mk4-task-count" id="mk4-task-count">YOUR PERSONAL TASK LIST</div><div class="mk4-sync-label" id="mk4-task-sync" data-state="checking">CHECKING STORAGE…</div></div><span class="mk4-task-count">ASTRA / TODAY</span></div><form class="mk4-task-form" id="mk4-task-form"><input id="mk4-task-title" maxlength="100" required placeholder="Add a task…" aria-label="Task name"><input id="mk4-task-due" type="date" aria-label="Due date"><select id="mk4-task-priority" aria-label="Task priority"><option value="normal">Normal</option><option value="high">High priority</option><option value="low">Low priority</option></select><button class="mk4-task-add" type="submit">＋ Add</button></form><div class="mk4-task-progress"><span></span></div><div class="mk4-task-list" id="mk4-task-list"></div></section><aside class="mk4-plan-card"><div class="mk4-kicker">A CLEARER DAY</div><h3>Your daily pulse</h3><div class="mk4-plan-stat"><span>Open tasks</span><strong id="mk4-open-count">0</strong></div><div class="mk4-plan-stat"><span>Due today</span><strong id="mk4-due-count">0</strong></div><div class="mk4-plan-stat"><span>Overdue</span><strong id="mk4-overdue-count">0</strong></div><div class="mk4-plan-note">A gentle reminder: choose a few meaningful priorities, make steady progress and leave room to rest.</div></aside>';
    hero.insertAdjacentElement('afterend',board); renderTasks();
  }
  function showToast(message){
    const stack=$('#toast-stack');
    if(stack){const item=document.createElement('div');item.className='toast';item.textContent=message;stack.appendChild(item);setTimeout(()=>item.remove(),2800);}
  }
  document.addEventListener('submit',async event=>{
    if(event.target?.id!=='mk4-task-form')return;
    event.preventDefault();
    const input=$('#mk4-task-title'), title=(input?.value||'').trim(); if(!title)return;
    if(taskCache.length>=100){showToast('Your task list has reached its 100-task limit.');return;}
    try {
      if(!window.ASTRA_MK4_TASKS?.add)throw new Error('The cloud task service is unavailable.');
      await window.ASTRA_MK4_TASKS.add({
        title,due:$('#mk4-task-due')?.value||'',
        priority:$('#mk4-task-priority')?.value||'normal'
      });
      event.target.reset();await renderTasks();input.focus();showToast('Task saved to your account.');
    } catch(err) {
      showToast(err?.message||'The task could not be saved. Check the cloud task setup.');
    }
  });
  document.addEventListener('change',async event=>{
    const id=event.target?.dataset?.mk4Toggle;if(!id)return;
    const checkbox=event.target;
    try {
      if(!window.ASTRA_MK4_TASKS?.toggle)throw new Error('The cloud task service is unavailable.');
      await window.ASTRA_MK4_TASKS.toggle(id,!!checkbox.checked);
      await renderTasks();
    } catch(err) {
      showToast(err?.message||'The task could not be updated.');
      await renderTasks();
    }
  });
  document.addEventListener('click',async event=>{
    if(event.target?.closest?.('[data-mk4-retry]')){await renderTasks();return;}
    const importButton=event.target?.closest?.('[data-mk4-import-legacy]');
    if(importButton){
      const rows=readLegacyTasks();
      if(!rows.length){showToast('No browser-only tasks were found.');await renderTasks();return;}
      if(!window.confirm('Import '+rows.length+' tasks saved in this browser into the currently signed-in ASTRA account?'))return;
      importButton.disabled=true;
      try {
        const count=await window.ASTRA_MK4_TASKS.importLegacy(rows);
        localStorage.removeItem(userKey());
        await renderTasks();
        showToast(count+' previous task'+(count===1?'':'s')+' imported into this account.');
      } catch(err) {
        importButton.disabled=false;
        showToast(err?.message||'The browser tasks could not be imported.');
      }
      return;
    }
    const id=event.target?.closest?.('[data-mk4-delete]')?.dataset?.mk4Delete;
    if(!id)return;
    try {
      if(!window.ASTRA_MK4_TASKS?.remove)throw new Error('The cloud task service is unavailable.');
      await window.ASTRA_MK4_TASKS.remove(id);
      await renderTasks();showToast('Task removed from your account.');
    } catch(err) {
      showToast(err?.message||'The task could not be removed.');
      await renderTasks();
    }
  });
  const pages=[
    ['Overview','dashboard','Workspace'],['Identity','identity','Workspace'],['ASTRA SCRIPT','notes','Workspace'],['Daily Logs','dailylogs','Workspace'],['VORTEX Monitor','vortex','Workspace'],['Settings','settings','Workspace'],
    ['Subjects & Chapters','academics','Academics'],['H.E.L.I.X Assistant','helix','Academics'],['Calculator','calculator','Academics'],['Formula Vault','formulas','Academics'],['GEOMETRY','geometry','Academics'],
    ['Calendar & Events','calendar','Planning'],['Attendance','attendance','Planning'],['Timetable','timetable','Planning'],['Announcements','announcements','Community'],['Direct Messages','messages','Community'],['Class Group Chat','groupchat','Community'],['Time Centre','time','Productivity'],['Album','album','Arcade']
  ];
  let activeIndex=0;
  function ensurePalette(){
    if($('#mk4-command-backdrop'))return;
    const wrap=document.createElement('div');wrap.id='mk4-command-backdrop';wrap.className='mk4-command-backdrop';wrap.hidden=true;
    wrap.innerHTML='<section class="mk4-command-dialog" role="dialog" aria-modal="true" aria-label="ASTRA command palette"><input class="mk4-command-search" id="mk4-command-search" type="search" placeholder="Search pages and tools…" autocomplete="off"><div class="mk4-command-results" id="mk4-command-results"></div><div class="mk4-command-footer">↑ ↓ TO NAVIGATE · ENTER TO OPEN · ESC TO CLOSE</div></section>';
    document.body.appendChild(wrap);
    wrap.addEventListener('click',e=>{if(e.target===wrap)closePalette();});
    $('#mk4-command-search').addEventListener('input',renderPaletteResults);
    $('#mk4-command-search').addEventListener('keydown',e=>{
      const items=[...$('#mk4-command-results').querySelectorAll('[data-mk4-page]')];
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();activeIndex=(activeIndex+(e.key==='ArrowDown'?1:-1)+items.length)%Math.max(1,items.length);items.forEach((b,i)=>b.setAttribute('aria-selected',String(i===activeIndex)));items[activeIndex]?.scrollIntoView({block:'nearest'});}
      if(e.key==='Enter'){e.preventDefault();items[activeIndex]?.click();}
      if(e.key==='Escape')closePalette();
    });
    $('#mk4-command-results').addEventListener('click',e=>{
      const button=e.target.closest('[data-mk4-page]');if(!button)return;
      const target=document.querySelector('#main-nav [data-page="'+button.dataset.mk4Page+'"]')||document.querySelector('[data-page="'+button.dataset.mk4Page+'"]');
      closePalette();target?.click();
    });
  }
  function renderPaletteResults(){
    const query=($('#mk4-command-search').value||'').trim().toLowerCase();
    const matches=pages.filter(p=>!query||(p[0]+' '+p[1]+' '+p[2]).toLowerCase().includes(query));
    activeIndex=0;
    $('#mk4-command-results').innerHTML=matches.length?matches.map((p,i)=>'<button class="mk4-command-result" type="button" data-mk4-page="'+esc(p[1])+'" aria-selected="'+(i===0)+'"><span>'+esc(p[0])+'</span><small>'+esc(p[2])+'</small></button>').join(''):'<div class="mk4-empty">No matching destination. Try another search.</div>';
  }
  function openPalette(){
    ensurePalette();const backdrop=$('#mk4-command-backdrop');backdrop.hidden=false;renderPaletteResults();const input=$('#mk4-command-search');input.value='';renderPaletteResults();requestAnimationFrame(()=>input.focus());
  }
  function closePalette(){const backdrop=$('#mk4-command-backdrop');if(backdrop)backdrop.hidden=true;}
  function addTrigger(){
    const actions=$('.top-actions');if(!actions||$('#mk4-command-trigger'))return;
    const button=document.createElement('button');button.id='mk4-command-trigger';button.type='button';button.innerHTML='Search <kbd>Ctrl K</kbd>';button.addEventListener('click',openPalette);
    const mode=$('#homework-mode-toggle');if(mode)mode.insertAdjacentElement('afterend',button);else actions.prepend(button);
  }
  document.addEventListener('keydown',event=>{
    if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'){event.preventDefault();openPalette();}
    if(event.key==='Escape')closePalette();
  });
  const observer=new MutationObserver(()=>{ensureDashboard();addTrigger();});
  observer.observe(root,{childList:true,subtree:true});
  ensureDashboard();addTrigger();
})();
