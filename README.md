# 🚀 DevPort — 반응형 포트폴리오 웹사이트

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
| ![모바일 라이트](images/mobile-light.png) | ![모바일 다크](images/moblie-dark.png) |

## 🛠 사용 기술

- **HTML5** — 시맨틱 마크업 (`header`, `nav`, `main`, `section`, `article`, `footer`)
- **CSS3** — CSS 변수(`:root`), Flexbox, Grid(`auto-fit`/`minmax`), 모바일 퍼스트 반응형
- **JavaScript (ES6+)** — DOM 조작, 이벤트, `fetch`/`async`·`await`, Intersection Observer
- **GitHub REST API** — 저장소 목록 동적 렌더링
- **Font Awesome / Google Fonts** — 아이콘 및 웹 폰트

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
- ✅ (보너스) 언어별 프로젝트 필터링 · 타이핑 효과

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
│   └── profile.svg   # 프로필 이미지(플레이스홀더)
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

1. **다크 모드 토글** → 테마 상태 변경 → 전체 화면 스타일 변경 (+ localStorage 저장)
2. **GitHub API 호출** → 로딩/성공/에러/빈 상태 변경 → Projects 섹션 렌더링 변경
3. **폼 입력** → 유효성 상태 변경 → 에러 메시지 표시/숨김
4. (보너스) **필터 버튼 클릭** → 필터 상태 변경 → 프로젝트 목록 변경

## ⚠️ GitHub API 주의사항

인증 없이 호출 시 **시간당 60회** 제한(레이트 리밋)이 있습니다.
403 응답 시 에러 상태 UI와 재시도 버튼이 표시됩니다. 짧은 시간 내 반복 새로고침을 피하세요.
