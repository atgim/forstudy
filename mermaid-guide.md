# Mermaid 학습 자료 가이드

학습 자료에서 다이어그램을 작성할 때 따르는 정본. 시각화 원칙, 표준 보일러플레이트, classDef 슬롯, 다이어그램 종류 선택 기준, 인터랙티브 헬퍼 사용법까지.

---

## 변경 이력

### v1 (현재)
- 최초 버전. diagram-lib.js v6의 누적 노하우를 Mermaid 구현으로 이전.

---

## 시각화 원칙 (8개)

분야 무관하게 적용되는 일반 원칙. 매 다이어그램 작성 시 점검.

### 1. 노드 크기 일관성

같은 의미적 class의 노드는 같은 시각적 무게를 가진다. 라벨 길이가 노드 크기를 결정해서는 안 된다.

**Mermaid 구현**:
- 같은 class 노드에 같은 classDef 적용
- 라벨 길이 차이가 크면 (예: "X" vs "6c2e1a0"):
  - 모든 라벨을 같은 자릿수로 통일 (X→9f3a8b2 같이)
  - 또는 모두 짧은 식별자(P, X, Y)로 통일 후 caption에 의미 매핑
  - 또는 사각형 모양 사용 (가로 폭만 변화, 세로는 일정)

```
flowchart LR
    A((6c2e1a0)):::commit
    B((9f3a8b2)):::commit
    C((a1b2c3d)):::commit
    classDef commit fill:#2e1f47,stroke:#a78bfa,stroke-width:1.5px,color:#ede9fe
```

### 2. 노드 모양은 의미 카테고리

원/사각형/stadium 등이 의미별로 일관되게 사용된다. 한 자료 안에서 같은 모양은 같은 종류를 의미.

**Mermaid 모양 권장 매핑** (학습 자료에서):
| 모양 | 문법 | 의미 |
|---|---|---|
| 사각형 | `[label]` | 일반 처리 단위, 영역 |
| 둥근 사각형 | `(label)` | 동작, 함수 |
| 원 | `((label))` | 데이터 객체 (commit, packet 등) |
| stadium | `([label])` | 진입/종료 노드 |
| 마름모 | `{label}` | 분기 결정 (조건문) |

### 3. 색-의미 매핑 안정성

한 자료 안에서 색은 의미와 1:1. 같은 주제의 다른 회차에서도 매핑 유지.

**Mermaid 구현**: classDef로 의미별 색 클래스 정의. 학습 자료 상단에 모든 classDef를 한 곳에 모아 정의(아래 "색 슬롯" 섹션 참조).

### 4. 회전 라벨 회피

회전된 글자는 가독성이 떨어지고, X·+ 같은 단순 문자가 혼동될 수 있다.

**Mermaid 구현**:
- `gitGraph`: `rotateCommitLabel: false` 옵션 (필수)
- 다른 다이어그램에서 라벨 회전 옵션이 있으면 모두 끔

### 5. 여러 화살표 스타일 = 의미 명시 의무

한 다이어그램에 두 종류 이상의 화살표(실선/점선/굵은선 등)가 섞이면 caption에 모든 스타일의 의미를 명시한다.

**Mermaid 구현**: 다이어그램 아래 `<div class="caption">` 추가. caption은 다이어그램 자체에 종속된 메타데이터.

```html
<pre class="mermaid">
flowchart LR
    A --> B
    A -.-> C
</pre>
<div class="caption">실선: 정상 흐름 / 점선: 예외 처리</div>
```

### 6. 분기/병합은 분기 축을 직교로

두 갈래로 분기되는 노드는 한 축에 두고, 그 축과 직교 방향으로 갈라지게 한다. 분기 갈래가 같은 축에 일렬로 늘어서면 화살표가 다른 노드 위를 지나가 가독성이 깨진다.

**Mermaid 구현**:
- `flowchart LR`: 좌우 흐름이 주축, 분기는 상하로 (자동 레이아웃이 처리)
- `flowchart TD`: 상하 흐름이 주축, 분기는 좌우로
- 분기·병합이 자주 나오면 일반 flowchart보다 `gitGraph` 같은 전용 다이어그램이 더 깔끔할 수 있음

### 7. 다이어그램 종류 선택

| 의도 | Mermaid 종류 |
|---|---|
| 단방향 흐름, 처리 단계 | `flowchart LR` (좌→우) 또는 `flowchart TD` (위→아래) |
| 분기·병합이 핵심 (git) | `gitGraph` (브랜치 시각화 자동) 또는 `flowchart` (자유도 큼) |
| 시간순 양방향 메시지 | `sequenceDiagram` (TCP 핸드셰이크 등) |
| 상태 전이 | `stateDiagram-v2` (프로세스 상태, FSM 등) |
| 엔티티 + 관계 | `erDiagram` (DB 스키마) |
| 클래스·상속 | `classDiagram` |
| 트리 구조 | `flowchart TD` (재귀 트리) — Mermaid에 전용 트리 다이어그램은 없음 |
| 시간 축 일정 | `gantt` |

억지로 한 형태에 욱여넣지 않는다. 의도에 맞는 종류를 고른다.

### 8. caption 표준

다이어그램 아래 회색 텍스트 한 줄로 보조 정보를 둔다. 화살표 의미·핵심 해석·약어 설명·시간 흐름 방향 등.

**Mermaid 구현**: HTML `<div class="caption">`. 표준 보일러플레이트의 CSS에 `.caption` 스타일 포함.

---

## 표준 보일러플레이트

매 학습 자료 HTML의 `<head>` 섹션과 `<body>` 끝에 인라인할 코드. 이대로 복사해 사용한다.

### A. `<head>` 안에 (폰트 + Mermaid 로드 + 스타일)

```html
<!-- Mermaid 학습 자료용 표준 보일러플레이트 v1 -->

<!-- 폰트 -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Noto+Sans+KR:wght@400;500;600&display=swap" rel="stylesheet">

<!-- 학습 자료 공통 변수와 figure/caption 스타일 -->
<style>
  :root {
    --bg: #0d0d0d;
    --bg-elev: #161616;
    --bg-figure: #141414;
    --fg: #e4e4e7;
    --fg-dim: #71717a;
    --fg-strong: #fafafa;
    --border: #27272a;
  }
  body {
    background: var(--bg);
    color: var(--fg);
    font-family: 'Inter', system-ui, "Noto Sans KR", sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .figure {
    background: var(--bg-figure);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 32px 24px;
    margin: 24px 0;
  }
  .caption {
    text-align: center;
    color: var(--fg-dim);
    font-size: 13px;
    margin-top: 16px;
    line-height: 1.5;
  }
  .mermaid {
    text-align: center;
    filter: drop-shadow(0 4px 12px rgba(0, 0, 0, 0.3));
  }
  /* SVG 텍스트에 Inter 강제 */
  .mermaid svg, .mermaid svg text, .mermaid svg foreignObject div {
    font-family: 'Inter', system-ui, "Noto Sans KR", sans-serif !important;
  }
  /* gitGraph 노드 크기 일관성 (CSS 후처리) */
  .mermaid svg .commit-bullets circle,
  .mermaid svg circle.commit {
    r: 11;
  }
</style>
```

### B. `<body>` 끝 직전 (Mermaid 초기화)

```html
<script src="https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.min.js"></script>
<script>
  mermaid.initialize({
    startOnLoad: true,
    theme: 'base',
    themeVariables: {
      darkMode: true,
      background: '#141414',
      primaryColor: '#1f2937',
      primaryTextColor: '#f3f4f6',
      primaryBorderColor: '#60a5fa',
      secondaryColor: '#1f2937',
      tertiaryColor: '#1f2937',
      lineColor: '#71717a',
      edgeLabelBackground: '#161616',
      clusterBkg: 'transparent',
      clusterBorder: '#3f3f46',
      fontFamily: '"Inter", system-ui, sans-serif',
      fontSize: '14px',
      // gitGraph
      git0: '#60a5fa', git1: '#fbbf24', git2: '#a78bfa', git3: '#34d399',
      gitBranchLabel0: '#0a0a0a', gitBranchLabel1: '#0a0a0a',
      gitBranchLabel2: '#0a0a0a', gitBranchLabel3: '#0a0a0a',
      commitLabelColor: '#e4e4e7',
      commitLabelBackground: '#161616',
      // sequence
      actorBkg: '#1f2937',
      actorBorder: '#60a5fa',
      actorTextColor: '#f3f4f6',
      actorLineColor: '#71717a',
      signalColor: '#e4e4e7',
      signalTextColor: '#e4e4e7',
      noteBorderColor: '#a78bfa',
      noteBkgColor: '#2e1f47',
      noteTextColor: '#ede9fe',
      // state
      stateBkg: '#1f2937',
      stateLabelColor: '#f3f4f6'
    },
    flowchart: {
      curve: 'basis',
      padding: 20,
      nodeSpacing: 60,
      rankSpacing: 70,
      useMaxWidth: true
    },
    sequence: {
      actorMargin: 60,
      useMaxWidth: true
    },
    gitGraph: {
      showCommitLabel: true,
      rotateCommitLabel: false,  // 라벨 회전 끄기
      mainBranchName: 'main',
      useMaxWidth: true
    },
    state: { useMaxWidth: true }
  });
</script>
```

---

## 색 슬롯 (classDef 패턴)

학습 자료에서 노드의 의미별 색을 부여할 때, 다음 classDef를 학습 자료 상단에서 한 번 정의해 사용한다.

### 표준 슬롯 — 모든 학습 자료에서 동일

```
classDef blue   fill:#0c2942,stroke:#60a5fa,stroke-width:1.5px,color:#dbeafe
classDef amber  fill:#3f2a0c,stroke:#fbbf24,stroke-width:1.5px,color:#fef3c7
classDef violet fill:#2e1f47,stroke:#a78bfa,stroke-width:1.5px,color:#ede9fe
classDef green  fill:#0f3a2a,stroke:#34d399,stroke-width:1.5px,color:#d1fae5
classDef rose   fill:#3f1a23,stroke:#fb7185,stroke-width:1.5px,color:#ffe4e6
classDef cyan   fill:#0e3438,stroke:#22d3ee,stroke-width:1.5px,color:#cffafe
classDef neutral fill:#27272a,stroke:#71717a,stroke-width:1.5px,color:#e4e4e7
classDef warn   fill:#3f1a23,stroke:#fb7185,stroke-width:1.5px,color:#ffe4e6
```

색 슬롯의 정체성은 **다크 fill + 액센트 stroke + 밝은 텍스트**. 다크 배경에 자연스럽게 어울린다.

### 도메인 의미 별칭

각 학습 자료에서 도메인 의미를 슬롯에 매핑할 때는 **새로운 classDef를 만들지 말고, 기존 슬롯을 재사용**한다. 노드를 정의할 때 슬롯 이름을 직접 사용:

```
flowchart LR
    W["Working Directory"]:::blue
    S["Staging Area"]:::amber
    L["Local Repository"]:::violet
    R["Remote Repository"]:::green
```

문서 본문이나 caption에서 "blue = Working", "amber = Staging" 매핑을 명시한다.

### 같은 주제 회차 간 일관성

같은 주제의 후속 자료에서는 **이전 자료의 슬롯-의미 매핑을 그대로 따른다**. git 1편의 working이 blue면 git 2편의 working도 blue. 자료 첫 부분의 다이어그램 코드 또는 본문 어딘가에서 매핑을 다시 확인할 수 있게 한다.

다른 주제로 넘어가면 슬롯-의미 매핑은 자유롭게 다시 정의할 수 있다.

---

## 다이어그램 종류 선택 가이드

원칙 7번의 표를 따른다. 추가 판단 기준:

- **단순 단방향 흐름**: `flowchart LR` (좌→우) 우선. 단계 4개 이하면 한 줄.
- **단계가 많거나 분기 포함**: `flowchart TD` (상→하). 종이에 가깝고 가독성 좋음.
- **git 브랜치 학습**: `gitGraph` 우선. 그러나 push 시도·rejected 등 비표준 동작은 `flowchart`로.
- **시퀀스 메시지가 핵심**: `sequenceDiagram`. 화살표가 한 방향 단발이라도 시간 축이 명확해야 하면 시퀀스가 더 적합.
- **상태 머신**: `stateDiagram-v2`. `[*]` 시작, `[*]` 종료 표기.

---

## 인터랙티브 헬퍼: stepDiagram

5절(첫 commit 만들기 단계별)처럼 단계별로 다른 다이어그램을 표시할 때 사용. 같은 컨테이너 안에서 단계 변경 시 mermaid 코드를 다시 렌더링한다.

### 사용 패턴

```html
<div id="my-step-diagram"></div>

<script src="https://cdn.jsdelivr.net/gh/<user>/<repo>@<branch>/step-diagram-helper.js"></script>
<script>
  stepDiagram(document.getElementById('my-step-diagram'), [
    {
      mermaid: `flowchart LR
        W["Working"]:::blue --> S["Staging"]:::neutral --> L["Local"]:::neutral`,
      narration: '시작 — 모든 영역이 비어 있다. README.md를 만들면 Working에 추가됨.'
    },
    {
      mermaid: `flowchart LR
        W["Working"]:::neutral --> S["Staging"]:::amber --> L["Local"]:::neutral`,
      narration: '단계 1 — git add 실행. 파일이 Staging으로.'
    },
    {
      mermaid: `flowchart LR
        W["Working"]:::neutral --> S["Staging"]:::neutral --> L["Local"]:::violet`,
      narration: '단계 2 — git commit 실행. Local Repository에 영구 보관.'
    }
  ]);
</script>
```

각 단계마다 강조할 노드를 색 슬롯으로, 비활성 노드를 `neutral`로 표시. mermaid가 같은 노드 ID로 자동 위치를 보존하므로 단계 간 노드 이동이 부드럽다.

### 헬퍼 자체 (별도 파일)

`step-diagram-helper.js` 참조. CDN으로 로드.

---

## 주요 패턴별 예시

### 4영역 흐름 (git 1편 3절)

```
flowchart LR
    W["Working Directory<br/>작업 디렉토리"]:::blue
    S["Staging Area<br/>스테이징"]:::amber
    L["Local Repository<br/>로컬 저장소"]:::violet
    R["Remote Repository<br/>원격 저장소"]:::green
    W -->|git add| S
    S -->|git commit| L
    L -->|git push| R

    classDef blue   fill:#0c2942,stroke:#60a5fa,stroke-width:1.5px,color:#dbeafe
    classDef amber  fill:#3f2a0c,stroke:#fbbf24,stroke-width:1.5px,color:#fef3c7
    classDef violet fill:#2e1f47,stroke:#a78bfa,stroke-width:1.5px,color:#ede9fe
    classDef green  fill:#0f3a2a,stroke:#34d399,stroke-width:1.5px,color:#d1fae5
```

### commit 사슬 (git 1편 4절)

```
gitGraph
    commit id: "6c2e1a0"
    commit id: "a1b2c3d"
    commit id: "9f3a8b2" tag: "HEAD"
```

### 분기 (git 1편 9절 non-fast-forward)

```
flowchart LR
    P((P)):::violet
    X((X)):::violet
    Y((Y)):::violet
    X --> P
    Y --> P
    Y -.->|"push 시도 (거부)"| X

    classDef violet fill:#2e1f47,stroke:#a78bfa,stroke-width:1.5px,color:#ede9fe
```

caption: `P = 공통 조상 / 실선: 자식 → 부모 / 점선: push 시도 (거부됨)`

### 시퀀스 (네트워크 학습 예시)

```
sequenceDiagram
    autonumber
    participant C as 클라이언트
    participant S as 서버
    C->>S: SYN
    S->>C: SYN-ACK
    C->>S: ACK
    Note over C,S: 연결 수립 완료
```

### 상태 전이 (OS 학습 예시)

```
stateDiagram-v2
    [*] --> Ready
    Ready --> Running: scheduler 선택
    Running --> Ready: 시간 만료
    Running --> Blocked: I/O 대기
    Blocked --> Ready: I/O 완료
    Running --> [*]: 종료
```

---

## 자주 마주치는 결함과 대응

| 결함 | 원인 | 대응 |
|---|---|---|
| 노드 크기가 라벨 길이로 달라짐 | 자동 크기 조정 | 라벨 통일 또는 사각형 모양 (원칙 1) |
| gitGraph에서 X가 +로 보임 | 라벨 회전 | `rotateCommitLabel: false` (원칙 4) |
| 화살표가 다른 노드 위를 지남 | 분기 축 잘못 선택 | flowchart 방향 변경 (원칙 6) |
| 실선/점선 의미가 안 보임 | caption 없음 | caption 추가 (원칙 5, 8) |
| 색이 자료마다 다름 | classDef 매번 재정의 | 표준 슬롯 사용 (원칙 3) |
| 분기 다이어그램이 어색함 | flowchart로 억지 표현 | gitGraph 또는 다른 종류 검토 (원칙 7) |

---

## 참고: Mermaid 공식 문서

- 전체 문법: <https://mermaid.js.org/intro/>
- flowchart: <https://mermaid.js.org/syntax/flowchart.html>
- gitGraph: <https://mermaid.js.org/syntax/gitgraph.html>
- sequence: <https://mermaid.js.org/syntax/sequenceDiagram.html>
- stateDiagram: <https://mermaid.js.org/syntax/stateDiagram.html>
- 테마 변수: <https://mermaid.js.org/config/theming.html>

이 가이드에 없는 패턴이 필요하면 공식 문서 참고. 가이드에 누적할 가치가 있는 패턴이면 이 문서에 추가한다.
