import { createClient } from '@supabase/supabase-js';
const url=process.env.SUPABASE_URL, pub=process.env.SUPABASE_PUBLISHABLE_KEY||process.env.VITE_SUPABASE_PUBLISHABLE_KEY, svc=process.env.SUPABASE_SERVICE_ROLE_KEY;
const admin=createClient(url,svc,{auth:{persistSession:false}});
const email=`uptest+${Date.now()}@example.com`, password='Testpass!2345';
const {data:u,error:ue}=await admin.auth.admin.createUser({email,password,email_confirm:true});
if(ue) throw ue;
const c=createClient(url,pub,{auth:{persistSession:false}, global:{fetch:(i,init)=>{const h=new Headers(init?.headers);if(h.get('Authorization')===`Bearer ${pub}`)h.delete('Authorization');h.set('apikey',pub);return fetch(i,{...init,headers:h});}}});
await c.auth.signInWithPassword({email,password});
const f=new Blob([new Uint8Array([1,2,3])],{type:'image/png'});
for (const b of ['avatars','credentials','consult-files','lab-results']) {
  const {error:e}=await c.storage.from(b).upload(`${u.user.id}/x/${crypto.randomUUID()}.png`,f,{contentType:'image/png'});
  console.log('user',b, e? e.message+' '+e.statusCode : 'OK');
}
for (const b of ['avatars','credentials']) {
  const {error:e}=await admin.storage.from(b).upload(`svc/${crypto.randomUUID()}.png`,f,{contentType:'image/png'});
  console.log('svc',b, e? e.message+' '+e.statusCode : 'OK');
}
const {error:le}=await c.storage.from('credentials').list(u.user.id);
console.log('list', le?le.message:'OK');
await admin.auth.admin.deleteUser(u.user.id);
