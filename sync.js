/* رمز المستخدم والمزامنة السحابية (Supabase). يعمل فقط إذا ضُبط config.js */
(function(){
 const CFG=window.WAQF_SYNC||{};
 if(!CFG.url||!CFG.key)return;
 const URL0=CFG.url.replace(/\/+$/,""),KEY=CFG.key,LK="waqfS",CK="waqfCode";
 const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{rawSet.call(localStorage,k,v)}catch(e){}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
 const rawSet=Storage.prototype.setItem;
 /* الرمز يختاره المستخدم: حروف عربية أو إنجليزية وأرقام و - _ ، من 6 إلى 40 خانة، ولا فرق بين الحروف الكبيرة والصغيرة */
 const norm=c=>String(c||"").replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/\s+/g,"").toLowerCase();
 const valid=c=>/^[\p{L}\p{N}_-]{6,40}$/u.test(c);
 async function rpc(fn,args,keep){
  const r=await fetch(URL0+"/rest/v1/rpc/"+fn,{method:"POST",keepalive:!!keep,headers:{apikey:KEY,Authorization:"Bearer "+KEY,"Content-Type":"application/json"},body:JSON.stringify(args)});
  if(!r.ok)throw new Error("HTTP "+r.status);const t=await r.text();return t?JSON.parse(t):null}
 const getP=c=>rpc("get_progress",{p_code:norm(c)});
 const putP=(c,d,keep)=>rpc("save_progress",{p_code:norm(c),p_data:d},keep);
 const newP=(c,d)=>rpc("create_progress",{p_code:norm(c),p_data:d});
 let code=ls.get(CK);

 /* ---------- styles ---------- */
 const st=document.createElement("style");
 st.textContent=`
.gate{position:fixed;inset:0;z-index:10000;display:grid;place-items:center;padding:20px;overflow:auto;background:radial-gradient(900px 400px at 80% -10%,rgba(199,154,43,.22),transparent 60%),#0d4a3b;font-family:"IBM Plex Sans Arabic",Tahoma,sans-serif}
.gate::before{content:"";position:fixed;inset:0;opacity:.07;pointer-events:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3E%3Cg fill='none' stroke='%23fff'%3E%3Cpath d='M28 4l7 17 17 7-17 7-7 17-7-17-17-7 17-7z'/%3E%3Crect x='18' y='18' width='20' height='20' transform='rotate(45 28 28)'/%3E%3C/g%3E%3C/svg%3E")}
.gbox{position:relative;width:min(440px,100%);background:#fff;color:#14211d;border-radius:22px;padding:30px 26px;box-shadow:0 30px 80px -30px rgba(0,0,0,.6)}
.gbox h1{font:800 26px/1.3 "Noto Kufi Arabic",sans-serif;margin:10px 0 6px;color:#0d4a3b}
.gbox p{margin:0 0 18px;color:#5b6b65;font-size:15.5px;line-height:1.8}
.gbox label{display:block;font-size:14px;color:#5b6b65;margin-bottom:6px}
.gbox input{width:100%;font:600 19px/1.2 "IBM Plex Sans Arabic",Tahoma,sans-serif;text-align:center;unicode-bidi:plaintext;padding:13px;border:1.5px solid #dbe4de;border-radius:12px;background:#f6f8f6;color:#14211d;margin-bottom:12px}
.gbox form button{margin-top:4px}
.gtabs{display:grid;grid-template-columns:1fr 1fr;gap:4px;background:#eef3f0;border-radius:12px;padding:4px;margin:14px 0 16px}
.gtabs button{margin:0!important;min-height:42px!important;border:0!important;background:transparent!important;color:#5b6b65!important}
.gtabs button[aria-selected=true]{background:#fff!important;color:#0d4a3b!important;box-shadow:0 1px 4px rgba(0,0,0,.1)}
.gbox button.gskip{border:0;background:none;color:#5b6b65;font-size:14px;font-weight:500;text-decoration:underline;min-height:44px;margin-top:6px}
.ghint{font-size:13.5px!important;margin:-4px 0 12px!important}
.gbox input:focus{outline:none;border-color:#c79a2b;box-shadow:0 0 0 3px rgba(199,154,43,.25)}
.gbox button{font:inherit;font-size:16px;cursor:pointer;min-height:48px;border-radius:12px;width:100%;margin-top:12px;border:1.5px solid #dbe4de;background:#fff;color:#14211d;font-weight:600}
.gbox button.p{background:#0d4a3b;border-color:#0d4a3b;color:#fff}
.gbox button:disabled{opacity:.6;cursor:default}
.gbox .or{display:flex;align-items:center;gap:10px;color:#9aa8a2;font-size:13px;margin:18px 0 6px}.gbox .or::before,.gbox .or::after{content:"";flex:1;height:1px;background:#e3eae6}
.gbox .msg{min-height:22px;margin-top:10px;font-size:14px;color:#d9573b}
.gbox .msg.ok{color:#2f8f5b}
.gcode{font:700 24px/1.3 "IBM Plex Sans Arabic",Tahoma,sans-serif;unicode-bidi:plaintext;word-break:break-all;text-align:center;background:#f6ecd2;border:1.5px dashed #c79a2b;border-radius:14px;padding:18px 10px;color:#0d4a3b;user-select:all}
.gnote{font-size:14px!important;background:#f6f8f6;border-radius:12px;padding:10px 12px;margin-top:14px!important}
.ucode{display:flex;align-items:center;gap:6px;min-height:40px;padding:4px 12px;border-radius:999px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);color:#fff;font:600 13px/1 "IBM Plex Sans Arabic",Tahoma,sans-serif;unicode-bidi:plaintext;cursor:pointer;white-space:nowrap;max-width:180px;overflow:hidden;text-overflow:ellipsis}
.ucode i{width:8px;height:8px;border-radius:50%;background:#7fd3a4;flex:none}.ucode.err i{background:#f0a35a}.ucode.busy i{background:#c79a2b}
@media(max-width:760px){.ucode{padding:4px 10px;font-size:12px}}
.umenu{position:fixed;inset:0;z-index:9998;background:rgba(6,14,11,.55);display:grid;place-items:center;padding:16px}
`;
 document.head.appendChild(st);

 /* ---------- helpers ---------- */
 const el=(h)=>{const d=document.createElement("div");d.innerHTML=h.trim();return d.firstChild};
 const localData=()=>{try{return JSON.parse(ls.get(LK)||"null")}catch(e){return null}};
 const hasProgress=d=>!!d&&(Object.keys(d.done||{}).length||(d.log||[]).length||Object.keys(d.vid||{}).length||Object.keys(d.mat||{}).length);
 const copy=t=>{try{navigator.clipboard.writeText(t);return true}catch(e){return false}};
 const logo='<svg width="44" height="44" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 2l4 8.5 9 1.3-6.5 6.4 1.5 9L16 23l-8 4.2 1.5-9L3 11.8l9-1.3z" fill="#c79a2b"/><circle cx="16" cy="15" r="4" fill="#0d4a3b"/></svg>';

 /* ---------- gate (no code on this device) ---------- */
 function showGate(){
  document.documentElement.style.overflow="hidden";
  const g=el(`<div class="gate" role="dialog" aria-modal="true" aria-labelledby="gT"><div class="gbox">${logo}
   <h1 id="gT">منصة الاستثمار الوقفي</h1>
   <div class="gtabs" role="tablist"><button type="button" role="tab" id="tIn" aria-selected="true">لدي رمز</button><button type="button" role="tab" id="tNew" aria-selected="false">أول مرة</button></div>
   <form id="gF" autocomplete="off"><p id="gP"></p><label for="gI" id="gL"></label><input id="gI" spellcheck="false" maxlength="40" autocapitalize="off"><div id="gX"></div><button class="p" type="submit" id="gB"></button></form>
   <div class="msg" id="gM" role="status"></div>
   <button type="button" class="gskip" id="gS">المتابعة دون رمز (يُحفظ التقدم على هذا الجهاز فقط)</button>
  </div></div>`);
  document.body.appendChild(g);
  const $=id=>g.querySelector("#"+id),M=$("gM");let mode="in";
  function setMode(m){mode=m;M.textContent="";M.className="msg";
   $("tIn").setAttribute("aria-selected",String(m==="in"));$("tNew").setAttribute("aria-selected",String(m==="new"));
   if(m==="in"){$("gP").textContent="اكتب رمزك لتكمل من حيث توقفت، من أي جهاز.";$("gL").textContent="رمزك";$("gI").placeholder="الرمز الذي اخترته";$("gB").textContent="دخول";$("gX").innerHTML=""}
   else{$("gP").textContent="اختر رمزاً خاصاً بك تدخل به من أي جهاز. اجعله صعب التخمين، فمن يعرفه يرى تقدمك.";$("gL").textContent="اختر رمزك";$("gI").placeholder="مثال: waqf-ahmad-2026";$("gB").textContent="احفظ رمزي وابدأ";
    $("gX").innerHTML='<p class="ghint">من 6 إلى 40 خانة: حروف عربية أو إنجليزية وأرقام و - _ ، وتُحذف المسافات، ولا فرق بين الحروف الكبيرة والصغيرة.</p><label for="gI2">أعد كتابة الرمز للتأكيد</label><input id="gI2" spellcheck="false" maxlength="40" autocapitalize="off">'+(hasProgress(localData())?'<p class="gnote">سيُنقل تقدمك الموجود على هذا الجهاز إلى هذا الرمز.</p>':"")}
   $("gI").value="";$("gI").focus()}
  $("gS").onclick=()=>{try{sessionStorage.setItem("waqfSkip","1")}catch(e){}g.remove();document.documentElement.style.overflow=""};
  $("tIn").onclick=()=>setMode("in");$("tNew").onclick=()=>setMode("new");setMode("in");
  $("gF").addEventListener("submit",async e=>{
   e.preventDefault();const c=norm($("gI").value);M.className="msg";
   if(!valid(c)){M.textContent=c.length<6?"الرمز قصير: 6 خانات على الأقل.":"استخدم حروفاً وأرقاماً و - _ فقط، دون رموز أخرى.";return}
   if(mode==="new"&&norm($("gI2").value)!==c){M.textContent="الرمزان غير متطابقين، أعد كتابة التأكيد.";return}
   $("gB").disabled=true;M.className="msg ok";M.textContent=mode==="in"?"جارٍ التحقق…":"جارٍ حفظ رمزك…";
   try{
    if(mode==="in"){const d=await getP(c);
     if(!d){M.className="msg";M.textContent="ما وجدنا هذا الرمز. تأكد منه، أو اختر «أول مرة» لتنشئ رمزك.";$("gB").disabled=false;return}
     ls.set(LK,JSON.stringify(d));ls.set(CK,c);location.reload();return}
    const cur=localData(),data=hasProgress(cur)?cur:{};
    const ok=await newP(c,data);
    if(!ok){M.className="msg";M.textContent="هذا الرمز مستخدم، اختر رمزاً آخر.";$("gB").disabled=false;return}
    ls.set(CK,c);code=c;
    g.querySelector(".gbox").innerHTML=`${logo}<h1>تم حفظ رمزك</h1><p>ادخل بهذا الرمز من أي جهاز لتكمل تقدمك. لا يمكن استرجاعه إذا نسيته، فاحفظه في مكان آمن.</p>
     <div class="gcode">${c.replace(/[&<>"']/g,"")}</div><button type="button" id="gCp">نسخ الرمز</button><button type="button" class="p" id="gGo">ابدأ</button>`;
    g.querySelector("#gCp").onclick=e=>{e.target.textContent=copy(c)?"✓ نُسخ":"انسخه يدوياً من المربع"};
    g.querySelector("#gGo").onclick=()=>{g.remove();document.documentElement.style.overflow="";badge();setState("ok")};
   }catch(err){M.className="msg";M.textContent="تعذر الاتصال. تحقق من الإنترنت وحاول مجدداً.";$("gB").disabled=false}
  });
 }

 /* ---------- signed in: badge, menu, push and pull ---------- */
 let tmr=null,state="ok",last="";
 function setState(s){state=s;const b=document.querySelector(".ucode");if(b){b.classList.toggle("err",s==="err");b.classList.toggle("busy",s==="busy");b.title=s==="err"?"تعذرت المزامنة، سيُعاد المحاولة":"تقدمك محفوظ في حسابك"}
  const sy=document.getElementById("sync");if(sy)sy.textContent=s==="err"?"تعذرت المزامنة الآن، والتقدم محفوظ على هذا الجهاز وسيُرفع تلقائياً":"تقدمك محفوظ في حسابك برمز "+code+"، وتكمل من أي جهاز"}
 async function push(keep){
  if(!code)return;const raw=ls.get(LK);if(!raw||raw===last)return;
  setState("busy");try{await putP(code,JSON.parse(raw),keep);last=raw;setState("ok")}catch(e){setState("err");clearTimeout(tmr);tmr=setTimeout(push,15000)}}
 Storage.prototype.setItem=function(k,v){rawSet.call(this,k,v);if(this===window.localStorage&&k===LK&&code){clearTimeout(tmr);tmr=setTimeout(push,1200)}};
 addEventListener("pagehide",()=>{if(tmr){clearTimeout(tmr);push(true)}});
 document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"&&tmr){clearTimeout(tmr);push(true)}});

 function badge(){
  const host=document.querySelector(".tb .in");if(!host||host.querySelector(".ucode"))return;
  const b=el(`<button type="button" class="ucode" aria-label="رمز المستخدم وخيارات الحساب"><i></i><span></span></button>`);b.querySelector("span").textContent=code;
  const ring=host.querySelector(".ring");host.insertBefore(b,ring?ring.nextSibling:null);
  b.onclick=menu;setState(state);
 }
 function menu(){
  const m=el(`<div class="umenu" role="dialog" aria-modal="true" aria-label="حسابك"><div class="gbox">
   <h1 style="margin-top:0">حسابك</h1><p>تقدمك محفوظ بهذا الرمز. أدخله في أي جهاز لتكمل من حيث توقفت.</p>
   <div class="gcode" id="uC"></div>
   <button type="button" id="uCp">نسخ الرمز</button>
   <button type="button" id="uOut">تسجيل الخروج من هذا الجهاز</button>
   <button type="button" class="p" id="uX">إغلاق</button>
   <div class="msg" id="uM"></div></div></div>`);
  document.body.appendChild(m);const q=id=>m.querySelector("#"+id);q("uC").textContent=code;
  const close=()=>m.remove();
  m.addEventListener("click",e=>{if(e.target===m)close()});
  m.addEventListener("keydown",e=>{if(e.key==="Escape")close()});
  q("uX").onclick=close;q("uX").focus();
  q("uCp").onclick=e=>{e.target.textContent=copy(code)?"✓ نُسخ":"انسخه يدوياً"};
  q("uOut").onclick=async()=>{
   const M=q("uM");M.className="msg ok";M.textContent="جارٍ حفظ تقدمك قبل الخروج…";
   clearTimeout(tmr);last="";await push();
   if(state==="err"){M.className="msg";M.textContent="تعذر رفع آخر تقدمك، فلم نسجّل خروجك حتى لا يضيع. حاول بعد قليل.";return}
   ls.del(CK);ls.del(LK);location.reload();
  };
 }
 async function pull(){
  try{const d=await getP(code);const raw=ls.get(LK);const loc=localData();
   if(!d){await putP(code,loc||{});last=raw;setState("ok");return}
   const ru=d.updated||"",lu=(loc&&loc.updated)||"";
   if(ru>lu){const s=JSON.stringify(d);if(s!==raw){ls.set(LK,s);last=s;if(!sessionStorage.getItem("waqfPulled")){sessionStorage.setItem("waqfPulled","1");location.reload();return}}}
   else if(lu>ru){await push()}else last=raw;
   sessionStorage.removeItem("waqfPulled");setState("ok");
  }catch(e){setState("err")}
 }

 const ready=f=>document.readyState==="loading"?document.addEventListener("DOMContentLoaded",f):f();
 let skip=false;try{skip=sessionStorage.getItem("waqfSkip")==="1"}catch(e){}
 if(!code){if(!skip)ready(showGate)}
 else{ready(()=>setTimeout(()=>{badge();setState(state)},0));pull()}
})();
