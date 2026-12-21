# 이지렌트(EasyRent) — Admin

월세 납부 서비스 **이지렌트**의 운영자용 관리자 콘솔입니다. React · Vite 6 · Tailwind CSS 4 · React Router 7.
사람이 작성한 커밋 71개는 모두 제가 작성했습니다(나머지 5개는 dependabot).

> **공개용 사본입니다.** 원본은 회사 비공개 레포입니다. 운영 서버 주소·도메인·식별자와 개인정보는 예시 값(`easyrent.example.com`, `203.0.113.10` 등)으로 바꿨고, 커밋 내역은 병합 커밋을 빼고 메시지 표기를 통일했습니다. 커밋 단위·날짜·작성자는 원본 그대로입니다. 열람용으로 공개하며 사용 허가(라이선스)는 없습니다.

구성: [Backend](https://github.com/kjh1002/easyrent-backend) · [Frontend](https://github.com/kjh1002/easyrent-frontend) · [Admin](https://github.com/kjh1002/easyrent-admin)

## 맡은 일

- **관리자 인증** — 첫 로그인 2차 인증(TOTP) 등록, 세션 남은 시간 표시·연장, 비밀번호 변경
- **개인정보 보호** — 민감정보 블러와 열람 버튼(열람 시 서버 감사 로그), 회원 목록 마스킹, 엑셀 내보내기 기록, CSP 적용
- **운영 업무 화면** — 계약서 검수, 거래·송금 관리(이체 등록, 송금 실패 처리, 취소 요청 양식), 광고 문자 발송, 관리자 계정·권한, 단지 관리
- **배포** — 원자적 릴리스와 자동 복귀, PR 빌드 게이트

---

  This is a code bundle for 관리자 페이지 구축. The original project is available at https://www.figma.com/design/mslGPJVLQAxRBgyQRuTmWF/%EA%B4%80%EB%A6%AC%EC%9E%90-%ED%8E%98%EC%9D%B4%EC%A7%80-%EA%B5%AC%EC%B6%95.

  ## Running the code

  Run `npm i` to install the dependencies.

  Run `npm run dev` to start the development server.
  