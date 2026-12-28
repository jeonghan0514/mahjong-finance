/* Firebase Authentication + Firestore REST. No passwords or service-account keys stored. */
const Cloud = (() => {
 const KEY='mjfc-firebase-v1', AUTH='mjfc-session-v1';
 const read=(k)=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}};
 let config=read(KEY), session=read(AUTH);
 if(window.MAHJONG_FIREBASE_CONFIG){try{config=parseConfig(JSON.stringify(window.MAHJONG_FIREBASE_CONFIG));}catch(e){console.warn('請確認 Firebase Web 設定。')}}
 if(session?.projectId!==config?.projectId)session=null;
 const saveSession=s=>{session=s;if(s)localStorage.setItem(AUTH,JSON.stringify(s));else localStorage.removeItem(AUTH)};
 function parseConfig(text){
  let c;try{c=JSON.parse(text)}catch{c={};for(const key of ['apiKey','projectId','authDomain','appId']){const m=text.match(new RegExp('(?:["\\\']?'+key+'["\\\']?)\\s*:\\s*["\\\']([^"\\\']+)["\\\']'));if(m)c[key]=m[1]}}
  if(!c||typeof c.apiKey!=='string'||!/^AIza[\w-]{15,}$/.test(c.apiKey)||typeof c.projectId!=='string'||!/^[a-z0-9][a-z0-9-]{3,62}$/.test(c.projectId))throw Error('請貼上有效的 Firebase 網頁應用程式設定（包含 apiKey、projectId）。');
  return {apiKey:c.apiKey,projectId:c.projectId,authDomain:String(c.authDomain||''),appId:String(c.appId||'')};
 }
 const request=async(url,options={})=>{let res;try{res=await fetch(url,options)}catch{throw Error('網路連線失敗，請確認網路及 Firebase 設定。')}let json;try{json=await res.json()}catch{json={}}if(!res.ok){const message=json.error?.message||res.statusText;const translations={EMAIL_EXISTS:'此電子郵件已註冊，請登入。',INVALID_LOGIN_CREDENTIALS:'電子郵件或密碼不正確。',INVALID_PASSWORD:'密碼不正確。',EMAIL_NOT_FOUND:'找不到此帳號。',OPERATION_NOT_ALLOWED:'請先在 Firebase 啟用電子郵件／密碼登入。',PERMISSION_DENIED:'資料庫權限不足，請確認 Firestore 安全規則。',INVALID_EMAIL:'請輸入有效的電子郵件。',WEAK_PASSWORD:'密碼至少需要 6 個字元。',TOO_MANY_ATTEMPTS_TRY_LATER:'嘗試次數過多，請稍後再試。',INVALID_ID_TOKEN:'登入已失效，請重新登入。',TOKEN_EXPIRED:'登入已失效，請重新登入。'};throw Error(translations[message]||message||'Firebase 連線失敗')}return json};
 const login=async(email,password,register=false)=>{if(!config)throw Error('請先儲存 Firebase 設定');const op=register?'signUp':'signInWithPassword';const d=await request('https://identitytoolkit.googleapis.com/v1/accounts:'+op+'?key='+encodeURIComponent(config.apiKey),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password,returnSecureToken:true})});const s={uid:d.localId,email:d.email,idToken:d.idToken,refreshToken:d.refreshToken,expires:Date.now()+Number(d.expiresIn)*1000,projectId:config.projectId};saveSession(s);return s};
 async function resetPassword(email){
  if(!config)throw Error('請先設定 Firebase');
  try{await request('https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key='+encodeURIComponent(config.apiKey),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({requestType:'PASSWORD_RESET',email})})}
  catch(e){if(e.message!=='找不到此帳號。'&&e.message!=='EMAIL_NOT_FOUND')throw e;}
 }
 async function token(){if(!session)throw Error('請先登入 Firebase');if(session.expires-Date.now()>120000)return session.idToken;const d=await request('https://securetoken.googleapis.com/v1/token?key='+encodeURIComponent(config.apiKey),{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'refresh_token',refresh_token:session.refreshToken})});saveSession({...session,idToken:d.id_token,refreshToken:d.refresh_token,expires:Date.now()+Number(d.expires_in)*1000});return session.idToken}
 const base=()=> 'https://firestore.googleapis.com/v1/projects/'+encodeURIComponent(config.projectId)+'/databases/(default)/documents/users/'+encodeURIComponent(session.uid)+'/mahjong_records';
 const authReq=async(url,options={})=>request(url,{...options,headers:{'Content-Type':'application/json','Authorization':'Bearer '+await token(),...(options.headers||{})}});
 async function all(){let docs=[],page;do{const data=await authReq(base()+'?pageSize=300'+(page?'&pageToken='+encodeURIComponent(page):''));docs.push(...(data.documents||[]));page=data.nextPageToken}while(page);return docs.map(d=>{try{return JSON.parse(d.fields?.payload?.stringValue||'null')}catch{return null}}).filter(Boolean)}
 async function write(record){await authReq(base()+'/'+encodeURIComponent(record.id),{method:'PATCH',body:JSON.stringify({fields:{payload:{stringValue:JSON.stringify(record)}}})})}
 async function remove(id){await authReq(base()+'/'+encodeURIComponent(id),{method:'DELETE'})}
 return {get config(){return config},get session(){return session},parseConfig,configure(c){if(config?.projectId!==c.projectId)saveSession(null);config=c;localStorage.setItem(KEY,JSON.stringify(c))},login,resetPassword,logout(){saveSession(null)},all,write,remove,key(){return session?'mjfc-records:'+config.projectId+':'+session.uid:'mjfc-records:local'}};
})();
