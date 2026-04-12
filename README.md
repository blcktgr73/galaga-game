# Galaga Game

Galaga 스타일 아케이드 슈팅 게임. Firebase Hosting으로 배포.

## Tech Stack

- **Frontend**: Vanilla JS + HTML5 Canvas
- **Build**: Vite
- **Backend/Infra**: Firebase Hosting, Firebase Auth (Google), Cloud Firestore
- **Auth**: Google Sign-In (Firebase Auth)

## Scripts

```bash
npm run dev      # 로컬 개발 서버
npm run build    # 프로덕션 빌드
npm run preview  # 빌드 미리보기
```

## Changelog

### 2026-04-12

- Google Auth (Firebase Auth) + Firestore 접속 로그 추가
- 관리자 페이지 (`/admin.html`) — 사용자 접속 현황 대시보드
- 모바일 UX 개선: Stage 전환 터치 처리, 전체 클리어 화면, 모바일 Restart ✅ 확인
- 보스 스테이지 클리어 버그 수정 ✅ 확인
- Google Auth 동작 확인 ✅
- GitHub Actions CI 추가 (빌드 체크)
- Firebase 배포 워크플로우 브랜치 수정 (main→master)
