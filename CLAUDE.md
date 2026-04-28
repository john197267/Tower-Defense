# Tower Defense 프로젝트 가이드

## 필수 참고 문서
이 프로젝트의 작업을 시작하기 전에 반드시 아래 문서를 먼저 읽고 컨텍스트를 파악할 것.

- **[PRD.md](PRD.md)** — 게임의 전체 기획 문서 (컨셉, 핵심 시스템, 타워/적 종류, 기술 스택, 마일스톤)
- **[step/](step/)** 폴더 — PRD를 단계별 작업으로 분할한 실행 계획
  - [step/README.md](step/README.md) — 단계 인덱스
  - [step/step1.md](step/step1.md) ~ [step/step8.md](step/step8.md) — 각 단계의 목표 / 주요 작업 / 완료 기준

## 작업 원칙
- **현재 진행 중인 단계**를 확인한 뒤, 해당 step 문서의 "주요 작업" 항목을 따라 구현할 것
- step 문서의 "완료 기준" 체크리스트를 모두 만족했을 때만 다음 단계로 넘어갈 것
- PRD나 step 문서와 다른 방향으로 구현해야 할 때는 먼저 사용자와 합의하고, 합의된 내용은 해당 문서에 반영할 것

## 기술 스택 요약
- React 18+ / TypeScript
- HTML5 Canvas (게임 월드 렌더링) + React 컴포넌트 (HUD/UI)
- Zustand (게임 상태 관리)
- Vite (빌드)

## 아키텍처 핵심 원칙
- **게임 루프는 React 외부에서 동작** — `requestAnimationFrame`으로 엔티티 업데이트
- **게임 엔티티는 일반 클래스**로 관리 (React state 아님)
- **UI에 노출할 값만 Zustand store에 push** — selector로 구독해 리렌더 최소화

## 언어
- 사용자에게는 한글로 응답할 것
- 코드, 파일명, 변수명, 커밋 메시지는 영어 사용
