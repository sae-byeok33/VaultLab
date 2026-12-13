# Vault Lab
Keycloak으로 인증하는 두 웹 서비스입니다. A는 파일을 암호화하고 B는 복호화합니다.

## Windows에서 시작
1. Docker Desktop(Linux 컨테이너)을 실행하고 Node.js 24와 npm을 설치합니다. 이 폴더에 압축을 모두 풉니다.
2. start.cmd를 실행합니다. 최초에는 이미지와 패키지 다운로드가 필요합니다. 터미널에서 직접 실행하려면 이 폴더에서 npm ci, docker compose up -d, npm start 순서로 실행합니다.
3. http://localhost:8080/realms/vault 에 JSON이 보이면 http://localhost:3001/ 을 엽니다. 주소에는 localhost를 사용합니다.
4. 로컬 실습 계정은 student 이며 비밀번호는 Lab-Only-492! 입니다. 실제 계정이나 민감한 파일을 사용하지 마세요.
5. 종료할 때 서버 창에서 Ctrl+C를 누른 뒤 같은 폴더에서 docker compose down 을 실행합니다. 컨테이너의 실습 데이터는 폐기됩니다.

## 직접 검증한 실행 방식
Linux, OpenJDK 21, Keycloak 26.2.5 ZIP 배포판, Node.js 24, keycloak-js 26.2.0, Chromium 143을 사용했습니다. Docker 방식은 편의를 위한 대안입니다.
Keycloak 배포판의 data/import 폴더에 vault-realm.json을 복사합니다. 빈 DB에서 bin/kc.sh start-dev --http-host=127.0.0.1 --import-realm 을 실행합니다. Windows는 bin\\kc.bat 를 사용합니다. 다른 창에서 이 프로젝트 폴더로 이동하여 npm ci 후 npm start 를 실행합니다. 기존 vault Realm이 있으면 시작 시 가져오기를 건너뜁니다.

## 시연
- A에서 로그인하고 report.txt를 선택한 뒤 로그인 비밀번호와 다른 12자 이상의 파일 암호를 정해 저장합니다.
- 화면 하단 링크로 http://localhost:3002/ 에 접속합니다. 추가 로그인 없이 student 계정과 file-b가 표시되는지 확인합니다.
- 내려받은 .vault 파일을 고르고 같은 파일 암호로 복원합니다. 파일 이름은 암호화하지 않으며 저장 시 브라우저가 중복 파일명에 번호를 붙일 수 있습니다.
- 로그인 상태에서 별도 시크릿 창을 열고 B에 접속하면 로그인을 요구합니다. 기존 창에서 B를 로그아웃한 뒤 A에 다시 접속해도 로그인을 요구합니다.
- 자동 검증은 두 서버가 실행 중인 상태에서 Python 3.12로 python -m pip install playwright, python -m playwright install chromium, python verify.py 순서로 실행합니다. 현재 폴더의 같은 이름 PNG를 덮어씁니다. results.txt는 검증 당시 주요 이동 기록입니다. 인증 코드와 토큰은 기록하지 않습니다.
- screenshots 폴더에 최초 인증(login), A(a), 암호화(encrypt), B(b), 복호화(decrypt), 오입력(wrong), 변조(changed), 새 세션(fresh), 로그아웃(logout), A 재접속(again) 화면을 담았습니다.

## 구현
server.mjs가 포트 3001과 3002에서 정적 파일을 제공합니다. app.js가 포트별 OIDC 클라이언트를 선택하고 Keycloak UserInfo 응답을 확인한 후 화면을 표시합니다. 파일 작업 전에도 인증을 확인합니다. 서버에 파일을 저장하거나 전송하지 않습니다. 정적 스크립트 자체는 공개되며 서버 측 보호 API는 없습니다.
파일 형식은 무작위 salt 16바이트, IV 12바이트, 암호문, GCM 태그 16바이트 순서입니다. PBKDF2-HMAC-SHA256을 600,000회 반복해 256비트 키를 만듭니다. 파일 암호를 분실하면 복구할 수 없습니다. 암호화 결과 파일은 21 MiB로 제한하므로 원본은 21 MiB에서 44바이트를 뺀 크기 이내로 선택하세요.
개발 모드와 HTTP는 로컬 실습 전용입니다. 같은 PC의 신뢰할 수 있는 환경에서만 실행하세요.

https://www.keycloak.org/securing-apps/javascript-adapter
https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/deriveKey
