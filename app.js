import Keycloak from './keycloak.js'
const $=s=>document.querySelector(s)
const enc=location.port==='3001', clientId=enc?'file-a':'file-b'
const kc=new Keycloak({url:'http://localhost:8080',realm:'vault',clientId})
const redirectUri=location.origin+'/'
kc.onAuthLogout=()=>location.replace(redirectUri)
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
try{
 await kc.init({onLoad:'login-required',pkceMethod:'S256',redirectUri})
 const user=await kc.loadUserInfo()
 $('#account').textContent=user.preferred_username+' 님   /   '+kc.tokenParsed.azp
 $('#logout').onclick=()=>kc.logout({redirectUri})
 $('#service').textContent='서비스 '+(enc?'A':'B')+'     /     '+location.host
 document.body.className=enc?'a':'b'
 $('h1').textContent=enc?'파일 암호화':'파일 복호화'
 $('#desc').textContent=enc?'이 브라우저에서 파일을 암호화합니다. 원본은 그대로 유지됩니다.':'서비스 A에서 받은 .vault 파일과 암호화할 때 쓴 암호를 입력하세요.'
 $('form button').textContent=enc?'암호화 파일 저장':'원본 파일 복원'
 $('a').href='http://localhost:'+(enc?'3002':'3001')+'/'
 $('a').textContent=enc?'서비스 B에서 복호화하기 →':'서비스 A에서 암호화하기 →'
 $('#wait').remove()
 $('#screen').hidden=false
}catch(e){$('#wait').textContent='인증을 확인할 수 없습니다. Keycloak 연결을 확인하세요.'}
const subtle=crypto.subtle
const random=n=>crypto.getRandomValues(new Uint8Array(n))
$('form').onsubmit=async e=>{
 e.preventDefault()
 const [picker,password,submit]=e.target.elements,file=picker.files[0],out=$('output')
 submit.disabled=true
 out.textContent='처리 중…'
 try{
  await kc.updateToken(30)
  await kc.loadUserInfo()
  if(file.size>21*1024*1024-(enc?44:0))throw Error('size')
  const data=new Uint8Array(await file.arrayBuffer())
  const salt=enc?random(16):data.slice(0,16),iv=enc?random(12):data.slice(16,28)
  const base=await subtle.importKey('raw',new TextEncoder().encode(password.value),'PBKDF2',false,['deriveKey'])
  const op=enc?'encrypt':'decrypt'
  const key=await subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,[op])
  const result=await subtle[op]({name:'AES-GCM',iv,tagLength:128},key,enc?data:data.slice(28))
  const blob=new Blob(enc?[salt,iv,result]:[result])
  const a=document.createElement('a')
  a.download=enc?file.name+'.vault':file.name.replace(/\.vault$/i,'')||'restored.bin'
  a.href=URL.createObjectURL(blob)
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  out.textContent=(enc?'암호화 완료':'복호화 완료')+'   /   '+a.download+'   ('+blob.size+' bytes)'
 }catch(err){out.textContent=err?.message==='size'?'암호화 파일 크기가 21 MiB를 넘습니다.':enc?'암호화 실패. 로그인 상태를 확인하세요.':'복호화 실패. 암호와 파일 손상 여부, 로그인 상태를 확인하세요.'}
 finally{password.value='';submit.disabled=false}
}
