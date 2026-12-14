# 🚀 kyu.dev — 반응형 포트폴리오 웹사이트

순수 **HTML · CSS · JavaScript**만으로 만든 반응형 포트폴리오 웹사이트입니다.
외부 프레임워크/라이브러리 없이 "사용자 이벤트 → 상태 변경 → DOM 업데이트"의 흐름을 직접 구현했습니다.

## 🔗 배포 URL

- **저장소**: https://github.com/kyu99-dev/aiswbasic-e1-1-my-intro-webpage
- **배포 URL** (GitHub Pages 설정 후): https://kyu99-dev.github.io/aiswbasic-e1-1-my-intro-webpage/

## 📸 스크린샷

### 데스크톱
| 라이트 모드 | 다크 모드 |
| :---: | :---: |
| ![데스크톱 라이트](images/desktop-light.png) | ![데스크톱 다크](images/desktop-dark.png) |

### 모바일
| 라이트 모드 | 다크 모드 |
| :---: | :---: |
| ![모바일 라이트](images/mobile-light.png) | ![모바일 다크](images/mobile-dark.png) |

## 🛠 사용 기술

- **HTML5** — 시맨틱 마크업 (`header`, `nav`, `main`, `section`, `article`, `footer`)
- **CSS3** — CSS 변수(`:root`), Flexbox, Grid(`auto-fit`/`minmax`), 모바일 퍼스트 반응형
- **JavaScript (ES6+)** — DOM 조작, 이벤트, `fetch`/`async`·`await`, Intersection Observer
- **GitHub REST API** — 저장소 목록 동적 렌더링
- **Formspree** — Contact 폼 실제 이메일 전송
- **Font Awesome / Google Fonts** — 아이콘 및 웹 폰트

## 🧩 구현 선택 이유

### 1) 테마 적용 방식을 `data-theme` + `classList.toggle("dark")`로 정리

이 프로젝트의 다크 모드는 `localStorage`에 현재 테마를 저장하고, 실제 화면 반영은 문서 루트(`html`)에 `data-theme` 속성과 `.dark` 클래스를 함께 동기화하는 방식으로 구현했습니다.

- **상태 저장**: `localStorage.setItem("theme", next)`로 사용자가 마지막에 선택한 테마를 유지
- **화면 반영**: `root.setAttribute("data-theme", theme)`과 `root.classList.toggle("dark", isDark)`를 함께 적용해 속성 선택자(`[data-theme="dark"]`)와 클래스 선택자(`:root.dark`)가 모두 일관되게 동작
- **설계 근거**: 테마는 개별 컴포넌트가 아니라 문서 전체 색상 토큰을 바꾸는 전역 상태이므로 루트 요소(`documentElement`)에서 한 번에 제어합니다. 햄버거 메뉴처럼 국소 UI 상태는 해당 요소의 클래스 토글로, 테마처럼 전역 상태는 루트 속성과 클래스 토글을 동기화해 관리합니다.

### 2) `addEventListener`를 사용한 이유

이벤트 등록은 모두 `addEventListener` 기반으로 작성했습니다.

- **역할 분리**: HTML 구조와 JavaScript 동작을 분리할 수 있어 유지보수가 쉽습니다.
- **중복 등록 제어 및 확장성**: `onclick = ...` 방식은 새 핸들러를 대입하면 기존 핸들러가 덮어씌워지지만, `addEventListener`는 기능별로 독립적인 리스너를 안전하게 관리할 수 있습니다.
- **이벤트 위임 적용**: 정적 UI(테마 버튼, 메뉴 토글 등)는 직접 등록하고, 동적으로 생성·갱신되는 언어 필터 버튼(`#project-filters`)은 상위 컨테이너에 이벤트 위임(`event.target.closest(".filter-btn")`)으로 한 번만 등록해 재렌더링 시 리스너 중복 등록을 방지했습니다.

따라서 본 프로젝트에서는 정적 UI와 동적 UI가 함께 존재하므로, 유지보수와 중복 등록 제어에 유리한 `addEventListener` 및 이벤트 위임 패턴을 선택했습니다.

### 3) Flexbox와 Grid를 함께 사용한 이유

Flexbox와 Grid는 용도가 다르기 때문에, 한 가지로 통일하기보다 각 레이아웃 목적에 맞게 나누어 사용했습니다.

- **Flexbox**: 네비게이션, 버튼 묶음, 카드 내부 메타 정보처럼 **한 방향(1차축) 정렬**이 중요한 곳에 사용
- **Grid**: 프로젝트 카드 목록처럼 행과 열을 동시에 다뤄야 하는 **2차원 격자 레이아웃**에 사용
- **`auto-fit` + `minmax`**: 화면 너비에 따라 카드 개수가 자연스럽게 늘고 줄어들도록 하여, 별도 브레이크포인트를 과도하게 늘리지 않고도 반응형 구성이 가능

정리하면, **정렬 중심은 Flexbox**, **배치 중심은 Grid**라는 기준으로 선택했습니다.

즉, “한 줄/한 축 흐름을 맞추는가?”에는 Flexbox를, “여러 행과 열의 카드 배치를 동시에 제어하는가?”에는 Grid를 선택해 1차원과 2차원 문제를 나누어 해결했습니다.

### 4) 설정과 상태를 분리한 이유

`CONFIG`는 변하지 않는 기준값을 모아두는 영역이고, 프로젝트 목록 데이터와 선택된 필터처럼 실행 중 바뀌는 값은 전용 상태 객체(`state`)로 분리해 관리했습니다.

- **설정(`CONFIG`)**: 사용자명, 스크롤 기준값, 옵저버 threshold 등 실행 전부터 의미가 정해진 고정값
- **상태(`state`)**: `state = { allRepos: [], selectedLanguage: "All" }`처럼 API 응답 및 사용자 상호작용에 따라 바뀌고, 필터링과 재렌더링의 기준이 되는 데이터
- **리렌더 제어**: 필터 클릭 시 `state.selectedLanguage === lang`을 먼저 검사해 이미 선택된 상태라면 불필요한 DOM 재렌더링을 건너뜁니다.

이렇게 분리하면:

- 어떤 값이 “환경/정책”인지, 어떤 값이 “실행 중 바뀌는 데이터”인지 명확히 구분할 수 있고
- 리렌더링 시 어떤 상태를 기준으로 화면을 다시 그릴지 한 곳에서 추적·제어할 수 있으며
- 추후 정렬 기준, 검색어 등 상태가 늘어나도 `state` 객체 안에서 일관되게 확장할 수 있습니다.

### 5) 모바일 퍼스트를 선택한 이유

반응형 스타일은 모바일 퍼스트 기준으로 작성했습니다.

- **적응 우선**: 가장 작은 화면에서 꼭 필요한 정보와 구조를 먼저 설계하면, 핵심 콘텐츠 중심의 UI를 만들기 쉽습니다.
- **성능 관점**: 기본 스타일을 모바일 기준으로 두고, 더 큰 화면에서만 필요한 스타일을 `min-width` 미디어쿼리로 점진적으로 추가할 수 있습니다.
- **진입점 명확성**: 제한된 화면에서 먼저 구조를 검증하면 레이아웃 우선순위가 분명해지고, 이후 태블릿·데스크톱 확장이 더 체계적입니다.

즉, 모바일 퍼스트는 단순히 화면 크기 대응 방식이 아니라, **핵심 콘텐츠를 먼저 설계하고 점진적으로 확장하는 전략**으로 선택했습니다.

그래서 기본 스타일은 작은 화면을 기준으로 두고, 태블릿과 데스크톱에서만 필요한 레이아웃 확장을 `min-width` 기준으로 추가했습니다.

## ✨ 주요 기능

- ✅ 반응형 레이아웃 (모바일 / 태블릿 / 데스크톱)
- ✅ 다크 모드 토글 + `localStorage` 상태 유지 + 시스템 설정 감지(`prefers-color-scheme`)
- ✅ 햄버거 메뉴 토글 (`classList.toggle`)
- ✅ 부드러운 스크롤 (CSS `scroll-behavior`)
- ✅ 스크롤 애니메이션 (Intersection Observer)
- ✅ 스크롤 탑 버튼
- ✅ 스크롤 시 네비게이션 스타일 변경
- ✅ Contact 폼 유효성 검사 (필수값 + 이메일 형식 + 에러 메시지)
- ✅ GitHub API 연동: 로딩 / 성공 / 에러(재시도) / 빈 상태 UI
- ✅ (보너스) 언어별 프로젝트 필터링 · 타이핑 효과 · Formspree 실제 이메일 전송

## ⚙️ 설정 (중요)

`js/main.js` 상단 `CONFIG`에서 본인 GitHub 아이디를 입력하세요.

```js
const CONFIG = {
  GITHUB_USERNAME: "kyu99-dev", // ← 본인 GitHub 아이디
  SCROLL_NAV_THRESHOLD: 60,   // 네비 배경 변경 기준 (px)
  SCROLL_TOP_THRESHOLD: 300,  // 스크롤탑 버튼 노출 기준 (px)
  OBSERVER_THRESHOLD: 0.2,    // Intersection Observer 임계값
};
```

### 기준값 (요구사항에 따라 명시)

| 항목 | 기준값 |
| --- | --- |
| 네비게이션 배경 변경 | 스크롤 **60px** 이상 |
| 스크롤 탑 버튼 노출 | 스크롤 **300px** 이상 |
| 스크롤 애니메이션(Observer threshold) | **0.2** |

## 📂 폴더 구조

```
.
├── index.html        # 메인 페이지 (시맨틱 마크업)
├── css/
│   └── style.css     # 스타일시트 (CSS 변수, 반응형, 다크 모드)
├── js/
│   └── main.js       # 인터랙션, 폼 검증, GitHub API
├── images/
│   ├── profile.png        # 프로필 이미지
│   ├── desktop-light.png  # 데스크톱 라이트 스크린샷
│   ├── desktop-dark.png   # 데스크톱 다크 스크린샷
│   ├── mobile-light.png   # 모바일 라이트 스크린샷
│   └── mobile-dark.png    # 모바일 다크 스크린샷
└── README.md
```

## 💻 로컬 실행

VS Code의 **Live Server** 확장으로 `index.html`을 엽니다.
또는 간단한 정적 서버:

```bash
python3 -m http.server 5500
# http://localhost:5500 접속
```

## 🚢 GitHub Pages 배포

1. GitHub에 저장소를 생성하고 코드를 push 합니다.
2. **Settings → Pages → Branch**를 `main` / `root`로 설정합니다.
3. 몇 분 후 `https://<username>.github.io/<repo>/` 에서 접속 가능합니다.

## 🔄 상태 → 렌더링 흐름 (핵심)


1. **다크 모드 토글** → 테마 상태 변경 → 루트 속성(`data-theme`) 변경 → 전체 화면 스타일 변경 (+ localStorage 저장)
2. **GitHub API 호출** → 로딩/성공/에러/빈 상태 변경 → Projects 섹션 렌더링 변경
3. **폼 입력** → 유효성 상태 변경 → 에러 메시지 표시/숨김
4. (보너스) **필터 버튼 클릭** → 필터 상태 변경 → 프로젝트 목록 변경

## ⚠️ GitHub API 주의사항

인증 없이 호출 시 **시간당 60회** 제한(레이트 리밋)이 있습니다.
403 응답 시 에러 상태 UI와 재시도 버튼이 표시됩니다. 짧은 시간 내 반복 새로고침을 피하세요.
