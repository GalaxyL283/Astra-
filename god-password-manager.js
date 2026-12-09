(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const esc = (value='') => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const cfg = window.ASTRA_CONFIG || {};
  const loginPanel = $('#login-panel'), managerPanel = $('#manager-panel'), message = $('#god-message');
  let sb = null, targetAccounts = [];
  function showMessage(text, type='success') { message.textContent=text; message.classList.remove('hidden','error'); if(type==='error') message.classList.add('error'); }
  function clearMessage(){ message.textContent=''; message.classList.add('hidden'); message.classList.remove('error'); }
  function setBusy(button,busy,label){button.disabled=busy;button.textContent=busy?label:button.dataset.originalLabel||button.textContent;}
  async function usernameLogin(username,password){
    const {data,error}=await sb.functions.invoke('username-login',{body:{action:'login',username,password}});
    if(error){let msg=error.message||'Sign-in failed.';try{const r=error.context;if(r&&typeof r.clone==='function'){const b=await r.clone().json();if(b?.error)msg=b.error;}}catch{}throw new Error(msg);}
    if(!data?.access_token||!data?.refresh_token)throw new Error(data?.error||'No login session was returned.');
    const {data:sessionData,error:setError}=await sb.auth.setSession({access_token:data.access_token,refresh_token:data.refresh_token});
    if(setError)throw setError;
    if(!sessionData?.session?.user)throw new Error('Could not start the GOD administrator session.');
  }
  async function enterManager(){
    const {data:{session},error}=await sb.auth.getSession();if(error)throw error;
    if(!session){loginPanel.classList.remove('hidden');managerPanel.classList.add('hidden');return;}
    const {data:me,error:profileError}=await sb.from('profiles').select('id,username,role').eq('id',session.user.id).single();
    if(profileError||me?.role!=='admin'){
      managerPanel.classList.add('hidden');loginPanel.classList.remove('hidden');
      showMessage('Access denied. Only the GOD account with role = admin can use this tool.','error');
      return;
    }
    loginPanel.classList.add('hidden');managerPanel.classList.remove('hidden');
    await loadAccounts();
  }
  async function loadAccounts(){
    const select=$('#account-select');select.innerHTML='<option value="">Loading accounts…</option>';
    const {data,error}=await sb.from('profiles').select('id,username,display_name,role,class_name,must_change_password').order('username',{ascending:true});
    if(error)throw error;
    targetAccounts=(data||[]).filter(x=>x.role!=='admin');
    select.innerHTML='<option value="">Select an account…</option>'+targetAccounts.map(x=>`<option value="${esc(x.id)}">${esc(x.username)} · ${esc(x.display_name)} (${esc(x.role)})</option>`).join('');
    if(!targetAccounts.length)select.innerHTML='<option value="">No non-admin accounts found</option>';
  }
  async function doLogin(event){
    event.preventDefault();clearMessage();const btn=$('#god-login-button');btn.dataset.originalLabel='Sign in as GOD';btn.disabled=true;btn.textContent='Verifying…';
    try{await usernameLogin($('#god-username').value.trim(),$('#god-password').value);await enterManager();}
    catch(err){console.warn('GOD manager sign-in failed:',err);showMessage(err.message||'Sign-in failed. Check the GOD username and password.','error');}
    finally{btn.disabled=false;btn.textContent='Sign in as GOD';}
  }
  async function generatePassword(){
    clearMessage();const targetId=$('#account-select').value;if(!targetId){showMessage('Choose an account first.','error');return;}
    const btn=$('#generate-password');btn.disabled=true;btn.textContent='Generating…';$('#temporary-result').classList.add('hidden');
    try{
      const {data,error}=await sb.functions.invoke('username-login',{body:{action:'set-temporary-password',target_user_id:targetId}});
      if(error){let msg=error.message||'Could not generate a password.';try{const r=error.context;if(r&&typeof r.clone==='function'){const b=await r.clone().json();if(b?.error)msg=b.error;}}catch{}throw new Error(msg);}
      if(!data?.temporary_password)throw new Error(data?.error||'The server did not return a temporary password.');
      $('#temporary-password').textContent=data.temporary_password;$('#temporary-result').classList.remove('hidden');
      showMessage(`Temporary password generated for ${data.username}. It will not be shown again after you leave or refresh this page.`);
      await loadAccounts();$('#account-select').value=targetId;
    }catch(err){console.error(err);showMessage(err.message||'Could not generate a password.','error');}
    finally{btn.disabled=false;btn.textContent='Generate temporary password';}
  }
  async function copyPassword(){
    const value=$('#temporary-password').textContent;if(!value)return;
    try{await navigator.clipboard.writeText(value);showMessage('Temporary password copied. Share it privately with the account owner.');}
    catch{showMessage('Clipboard access was blocked. Select and copy the password manually.','error');}
  }
  async function signOut(){await sb.auth.signOut();$('#temporary-result').classList.add('hidden');clearMessage();await enterManager();}
  async function init(){
    if(!cfg.SUPABASE_URL||!cfg.SUPABASE_PUBLISHABLE_KEY||!window.supabase?.createClient){showMessage('Supabase config is missing. Keep config.js in the repository root.','error');return;}
    sb=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
    $('#god-login-form').addEventListener('submit',doLogin);$('#generate-password').addEventListener('click',generatePassword);$('#copy-temp').addEventListener('click',copyPassword);$('#god-logout').addEventListener('click',signOut);
    try{await enterManager();}catch(err){console.error(err);showMessage('Could not load GOD Password Manager: '+(err.message||'Unknown error'),'error');}
  }
  init();
})();
