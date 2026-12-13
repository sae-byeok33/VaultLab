from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlsplit,parse_qs
import os,hashlib
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv("LAB_CHROME"))
 print(b.version)
 def page():
  p=b.new_page(viewport=dict(width=960,height=700))
  p.set_default_timeout(30000)
  return p
 p=page()
 def shot(name):
  p.wait_for_timeout(450)
  p.screenshot(path=name+'.png')
 def trace(r):
  u=urlsplit(r.url)
  if r.request.resource_type=='document' and r.request.frame==p.main_frame:
   print(u.netloc,u.path,parse_qs(u.query).get('client_id',[''])[0],r.status)
 p.on('response',trace)
 p.on('pageerror',lambda e:print(str(e)[:100]))
 A='http://localhost:3001/'
 B='http://localhost:3002/'
 p.goto(A)
 p.fill('#username','student')
 shot('login')
 p.fill('#password','Lab-Only-492!')
 p.click('#kc-login')
 p.wait_for_selector('form button')
 shot('a')
 data='Keycloak SSO 실습\n서비스 A에서 암호화한 문서입니다.\n'.encode()
 def run(name,raw,pw='test-vault-1234',ok=True):
  p.set_input_files('input[type=file]',dict(name=name,mimeType='application/octet-stream',buffer=raw))
  p.fill('input[type=password]',pw)
  if ok:
   with p.expect_download() as d:p.click('form button')
   return d.value.path().read_bytes()
  p.click('form button')
  p.wait_for_selector('text=복호화 실패')
 encrypted=run('report.txt',data)
 shot('encrypt')
 p.click('footer a')
 p.wait_for_selector('body.b #screen')
 shot('b')
 assert p.inner_text('#account')=='student 님 / file-b'
 recovered=run('report.txt.vault',encrypted)
 assert recovered==data
 print('bytes',len(data),len(encrypted),len(recovered),hashlib.sha256(data).hexdigest())
 shot('decrypt')
 run('report.txt.vault',encrypted,'incorrect-1234',False)
 shot('wrong')
 run('changed.vault',encrypted[:-1]+bytes([encrypted[-1]^1]),ok=False)
 shot('changed')
 old=p
 b2=w.chromium.launch(executable_path=os.getenv("LAB_CHROME"))
 first=b
 b=b2
 p=page()
 p.goto(B)
 p.wait_for_selector('#username')
 shot('fresh')
 print('fresh',parse_qs(urlsplit(p.url).query)['client_id'])
 b2.close()
 b=first
 p=old
 p.click('#logout')
 p.wait_for_selector('#username')
 shot('logout')
 p.goto(A)
 p.wait_for_selector('#username')
 shot('again')
 print('PASS')
 b.close()
