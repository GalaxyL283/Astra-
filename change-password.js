(() => {
  'use strict';
  const $=s=>document.querySelector(s),cfg=window.ASTRA_CONFIG||{};let sb=null;
  function status(text,type='success'){const el=$('#status');el.textContent=text;el.classList.remove('hidden','error');if(type==='error')el.classList.add('error');}
  async function init(){
    if(!cfg.SUPABASE_URL||!cfg.SUPABASE_PUBLISHABLE_KEY||!window.supabase?.createClient){status('ASTRA Supabase configuration is missing. Contact GOD.','error');return;}
    sb=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
    const {data:{session},error}=await sb.auth.getSession();if(error)throw error;
    if(!session){status('Your sign-in session was not found. Return to ASTRA and sign in again with your temporary password.','error');$('#change-form').classList.add('hidden');return;}
    const {data:profile,error:profileError}=await sb.from('profiles').select('must_change_password').eq('id',session.user.id).single();
    if(profileError)throw profileError;
    if(profile?.must_change_password!==true){window.location.replace('./');return;}
    $('#change-form').addEventListener('submit',savePassword);
  }
  async function savePassword(e){
    e.preventDefault();const first=$('#new-password').value,second=$('#confirm-password').value;
    if(first.length<12){status('Use at least 12 characters for your new password.','error');return;}
    if(first!==second){status('The passwords do not match. Please try again.','error');return;}
    const btn=$('#save-password');btn.disabled=true;btn.textContent='Saving…';
    try{
      const {data,error}=await sb.functions.invoke('username-login',{body:{action:'complete-password-change',new_password:first}});
      if(error){let msg=error.message||'Could not save the password.';try{const r=error.context;if(r&&typeof r.clone==='function'){const b=await r.clone().json();if(b?.error)msg=b.error;}}catch{}throw new Error(msg);}
      if(!data?.success)throw new Error(data?.error||'The password was not confirmed as saved.');
      status('Your new password is saved. Returning to ASTRA sign in…');
      await sb.auth.signOut();
      setTimeout(()=>window.location.replace('./?password-updated=1'),900);
    }catch(err){console.error(err);status(err.message||'Could not save the password. Please try again or contact GOD.','error');}
    finally{btn.disabled=false;btn.textContent='Save my password';}
  }
  init().catch(err=>{console.error(err);status('Could not load your password setup: '+(err.message||'Unknown error'),'error');});
})();
