# 이지렌트(EasyRent) — Admin

월세 납부 서비스 **이지렌트**의 운영자용 관리자 콘솔입니다. React · Vite 6 · Tailwind CSS 4 · React Router 7.
사람이 작성한 커밋 71개는 모두 제가 작성했습니다(나머지 5개는 dependabot).

> **공개용 사본입니다.** 원본은 회사 비공개 레포입니다. 운영 서버 주소·도메인·식별자와 개인정보는 예시 값(`easyrent.example.com`, `203.0.113.10` 등)으로 바꿨고, 커밋 내역은 병합 커밋을 빼고 메시지 표기를 통일했습니다. 커밋 단위·날짜·작성자는 원본 그대로입니다. 열람용으로 공개하며 사용 허가(라이선스)는 없습니다.

구성: [Backend](https://github.com/kjh1002/easyrent-backend) · [Frontend](https://github.com/kjh1002/easyrent-frontend) · [Admin](https://github.com/kjh1002/easyrent-admin)

## 맡은 일

- **개인정보는 가린 채로 보여 줍니다.** 전화번호·계좌 같은 값은 흐리게 두고, 열람 버튼을 누를 때 서버가 누가 무엇을 봤는지 기록합니다. 엑셀로 내려받을 때도 기록이 남습니다.
- **관리자 계정부터 잠갔습니다.** 첫 로그인에 2차 인증 등록을 거치게 하고, 세션이 얼마나 남았는지 보여 주며 연장할 수 있게 했습니다.
- **운영자가 매일 하는 송금 업무를 한 화면에 모았습니다.** 오늘 송금할 건을 모아 보고, 골라서 이체를 등록하고, 실패한 건은 사유를 적어 환불까지 처리합니다.
- **배포 중에 화면이 깨지지 않게 했습니다.** 새 폴더에 올린 뒤 링크만 바꾸고, 확인에 실패하면 이전 릴리스로 돌아갑니다.

---

  This is a code bundle for 관리자 페이지 구축. The original project is available at https://www.figma.com/design/mslGPJVLQAxRBgyQRuTmWF/%EA%B4%80%EB%A6%AC%EC%9E%90-%ED%8E%98%EC%9D%B4%EC%A7%80-%EA%B5%AC%EC%B6%95.

  ## Running the code

  Run `npm i` to install the dependencies.

  Run `npm run dev` to start the development server.
  