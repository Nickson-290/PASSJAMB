import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const config=window.PASSJAMB_CONFIG||{};
let client=null;
if(config.supabaseUrl&&config.supabasePublishableKey){client=createClient(config.supabaseUrl,config.supabasePublishableKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});}
window.PASSJAMB_AUTH={
  getClient:async()=>client,
  requestOtp:async(email,profile={})=>{
    if(!client)throw new Error("PASSJAMB Supabase is not configured yet.");
    const {error}=await client.auth.signInWithOtp({email,options:{shouldCreateUser:profile.mode==="signup",data:{full_name:profile.fullName||"",class_level:profile.classLevel||"",exam_goal:profile.examGoal||""}}});
    if(error)throw error;
  },
  verifyOtp:async(email,token)=>{
    if(!client)throw new Error("PASSJAMB Supabase is not configured yet.");
    const {data,error}=await client.auth.verifyOtp({email,token,type:"email"});
    if(error)throw error;return data;
  },
  signOut:async()=>{if(client)await client.auth.signOut();}
};
const originalNavigate=window.navigate;
function renderAuth(pageName){
  const signup=pageName==="signup";
  const app=document.getElementById("app");
  app.innerHTML='<section class="app-view wrap"><div class="app-panel pj-auth"><div class="eyebrow">PASSWORD-FREE STUDENT ACCESS</div><h1>'+(signup?'Create your student account':'Welcome back')+'</h1><p class="muted">Enter your email. We will send a one-time six-digit code. No password is needed.</p><form id="pjOtpRequest" class="pj-auth-form">'+(signup?'<label>Full name<input id="pjFullName" required maxlength="60" autocomplete="name" placeholder="Your full name"></label><label>Class<select id="pjClass" required><option value="">Choose class</option><option>SS1</option><option>SS2</option><option>SS3</option></select></label><label>Main exam goal<select id="pjExam"><option>JAMB UTME</option><option>WAEC</option><option>NECO</option><option>GCE</option><option>Post-UTME</option><option>NABTEB</option></select></label>':'')+'<label>Email address<input id="pjEmail" type="email" required maxlength="254" autocomplete="email" placeholder="you@example.com"></label><button class="primary full" type="submit">Send verification code</button></form><form id="pjOtpVerify" class="pj-auth-form hidden"><label>Six-digit email code<input id="pjOtpCode" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" minlength="6" maxlength="6" required placeholder="000000"></label><button class="primary full" type="submit">Verify and sign in</button><button class="secondary full" type="button" id="pjResend">Send a new code</button></form><p id="pjOtpStatus" class="pj-demo-note" aria-live="polite">Your account will be created after successful email verification. Your password is never requested.</p><p class="pj-auth-switch">'+(signup?'Already registered? <button type="button" id="pjGoLogin">Log in</button>':'New to PASSJAMB? <button type="button" id="pjGoSignup">Create an account</button>')+'</p></div></section>';
  const request=document.getElementById("pjOtpRequest"),verify=document.getElementById("pjOtpVerify"),status=document.getElementById("pjOtpStatus");let lastEmail="";
  async function send(){const email=document.getElementById("pjEmail").value.trim();if(!email)return;const profile={fullName:document.getElementById("pjFullName")?.value.trim(),classLevel:document.getElementById("pjClass")?.value,examGoal:document.getElementById("pjExam")?.value,mode:signup?"signup":"login"};status.textContent="Sending your code…";try{await window.PASSJAMB_AUTH.requestOtp(email,profile);lastEmail=email;request.classList.add("hidden");verify.classList.remove("hidden");status.textContent="A verification code has been requested for "+email+". Check your inbox and spam folder.";document.getElementById("pjOtpCode").focus()}catch(e){status.textContent=e.message||"Could not send a code. Check your email and try again."}}
  request.onsubmit=e=>{e.preventDefault();send()};
  verify.onsubmit=async e=>{e.preventDefault();const token=document.getElementById("pjOtpCode").value.trim();status.textContent="Verifying code…";try{await window.PASSJAMB_AUTH.verifyOtp(lastEmail,token);status.textContent="Email verified. You are signed in.";window.navigate("dashboard")}catch(err){status.textContent=err.message||"That code could not be verified. Request another code and try again."}};
  document.getElementById("pjResend").onclick=send;
  document.getElementById("pjGoLogin")?.addEventListener("click",()=>window.navigate("login"));
  document.getElementById("pjGoSignup")?.addEventListener("click",()=>window.navigate("signup"));
}
window.navigate=function(name){if(name==="signup"||name==="login"){renderAuth(name);return;}originalNavigate(name)};
document.addEventListener("click",e=>{const el=e.target.closest('[data-page="signup"],[data-page="login"]');if(!el)return;e.preventDefault();e.stopImmediatePropagation();window.navigate(el.dataset.page)},true);
