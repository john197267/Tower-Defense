# Step 1: 프로젝트 초기 설정 (React)

## 목표
React 기반 타워 디펜스 게임 개발 환경을 구축하고, 게임 루프와 React UI가 분리된 구조의 기반을 만든다.

## 주요 작업

### 1.1 기술 스택 확정
- **프레임워크**: React 18+
- **언어**: TypeScript (권장)
- **렌더링**: HTML5 Canvas (React `useRef` + `requestAnimationFrame`)
  - 객체 수가 많아질 경우 `@pixi/react` 도입 검토
- **상태 관리**: Zustand (게임 전역 상태)
- **빌드**: Vite (React 템플릿)
- **스타일**: CSS Modules 또는 Tailwind CSS

### 1.2 프로젝트 초기화
```bash
npm create vite@latest tower-defense -- --template react-ts
cd tower-defense
npm install
npm install zustand
```

### 1.3 폴더 구조
```
/src
  /components       - React UI 컴포넌트 (HUD, 패널, 메뉴)
    GameCanvas.tsx
    Hud.tsx
    BuildPanel.tsx
    TowerInfoPanel.tsx
  /game             - 게임 로직 (React 외부)
    /entities       - Tower, Enemy, Projectile 클래스
    /systems        - WaveManager, SpawnManager 등
    GameLoop.ts     - 메인 게임 루프
    Renderer.ts     - Canvas 렌더링
    InputHandler.ts - 마우스/키보드 입력
  /store            - Zustand 스토어
    gameStore.ts
  /assets           - 이미지, 사운드
  /utils            - 헬퍼 함수
  App.tsx
  main.tsx
index.html
```

### 1.4 React ↔ Canvas 통합
- `GameCanvas` 컴포넌트:
  ```tsx
  function GameCanvas() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
      const canvas = canvasRef.current!;
      const game = new GameLoop(canvas);
      game.start();
      return () => game.stop();
    }, []);

    return <canvas ref={canvasRef} width={800} height={600} />;
  }
  ```
- 게임 루프(`requestAnimationFrame`)는 React 렌더링 사이클과 독립적으로 동작
- 게임 상태 변경은 Zustand store에 push → React UI가 구독해서 자동 갱신

### 1.5 Zustand 스토어 기본 골격
```ts
// store/gameStore.ts
interface GameState {
  gold: number;
  lives: number;
  currentWave: number;
  isPaused: boolean;
  setGold: (gold: number) => void;
  // ...
}
```

### 1.6 입력 처리 기초
- Canvas에 마우스 이벤트 리스너 등록
- 마우스 위치 → 캔버스 좌표 → 그리드 좌표 변환 유틸
- 키보드 이벤트는 `window` 레벨에서 처리

### 1.7 디버그 오버레이
- FPS 카운터 (React 컴포넌트로 store 구독)
- 그리드 표시 토글 (개발 모드)

## 완료 기준
- [ ] `npm run dev` 실행 시 React 앱 + 캔버스가 표시됨
- [ ] 게임 루프(60 FPS)가 컴포넌트 unmount 시 정상 정리됨
- [ ] Zustand store 값이 변하면 React UI(예: FPS 표시)가 갱신됨
- [ ] 마우스 클릭 좌표를 Canvas 기준으로 정확히 얻을 수 있음

## 다음 단계
→ Step 2: 맵 & 경로 시스템
