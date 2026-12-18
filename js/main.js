/* =========================================================
   설정 (CONFIG)
   - GITHUB_USERNAME을 본인 GitHub 아이디로 변경하세요.
   ========================================================= */
const CONFIG = {
  GITHUB_USERNAME: "kyu99-dev", // ← 본인 GitHub 아이디
  SCROLL_NAV_THRESHOLD: 60, // 네비 배경 변경 기준 (README 명시)
  SCROLL_TOP_THRESHOLD: 300, // 스크롤탑 버튼 노출 기준 (README 명시)
  OBSERVER_THRESHOLD: 0.2, // Intersection Observer 임계값 (README 명시)
  TYPING_WORDS: ["코디세이 학습자", "꾸준한 도전자", "문제 해결가"],
};

/* =========================================================
   1) 다크 모드 토글 (상태 → 렌더링 #1)
      이벤트 → 테마 상태 변경 → 전체 화면 스타일 변경 + localStorage 저장

      구현 근거
      - 테마는 버튼 하나가 아니라 문서 전체 색상 체계에 영향을 주는 전역 상태이므로,
        개별 요소보다 documentElement(html)에 상태를 부여하는 방식이 적합함.
      - data-theme 속성과 함께 classList.toggle("dark", isDark)를 동기화해
        전역 CSS 변수 전환과 클래스 기반 테마 선택자(.dark) 모두 일관되게 동작하도록 구성함.
   ========================================================= */
const initTheme = () => {
  const root = document.documentElement;
  const toggleBtn = document.querySelector("#theme-toggle");
  const icon = toggleBtn.querySelector("i");

  // 저장된 설정 또는 시스템 설정 감지 (보너스: prefers-color-scheme)
  const saved = localStorage.getItem("theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const initial = saved || (prefersDark ? "dark" : "light");

  const applyTheme = (theme) => {
    const isDark = theme === "dark";
    // 전역 테마 상태를 html 루트에 속성(data-theme)과 클래스(.dark)로 동기화한다.
    root.setAttribute("data-theme", theme);
    root.classList.toggle("dark", isDark);
    icon.className = isDark ? "fa-solid fa-sun" : "fa-solid fa-moon";
    toggleBtn.setAttribute("aria-pressed", String(isDark));
  };

  applyTheme(initial);

  // 이벤트 속성(onclick) 대신 addEventListener를 사용해
  // 마크업과 동작을 분리하고, 이후 같은 요소에 다른 동작이 추가되어도
  // 충돌 없이 유지보수할 수 있도록 했다.
  toggleBtn.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    localStorage.setItem("theme", next); // 상태 유지
  });
};

/* =========================================================
   2) 햄버거 메뉴 토글

      구현 근거
      - 메뉴 열림/닫힘은 DOM의 시각 상태를 직접 바꾸는 상호작용이므로 class 토글이 적합함.
      - addEventListener를 사용해 구조(HTML)와 동작(JS)을 분리했고,
        링크 클릭 닫기 동작도 별도 함수로 분리해 재사용성과 유지보수성을 높임.
   ========================================================= */
const initNavToggle = () => {
  const toggle = document.querySelector("#nav-toggle");
  const menu = document.querySelector("#nav-menu");

  const closeMenu = () => {
    menu.classList.remove("active");
    toggle.classList.remove("active");
    toggle.setAttribute("aria-expanded", "false");
  };

  toggle.addEventListener("click", () => {
    const isOpen = menu.classList.toggle("active");
    toggle.classList.toggle("active");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  // 메뉴 링크 클릭 시 닫기 (부드러운 스크롤은 CSS scroll-behavior로 처리)
  document.querySelectorAll(".nav__link").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });
};

/* =========================================================
   3) 스크롤 처리: 네비 스타일 변경 + 스크롤탑 버튼
   ========================================================= */
const initScroll = () => {
  const header = document.querySelector("#header");
  const scrollTopBtn = document.querySelector("#scroll-top");

  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle("scrolled", y > CONFIG.SCROLL_NAV_THRESHOLD);
    scrollTopBtn.classList.toggle("show", y > CONFIG.SCROLL_TOP_THRESHOLD);
  };

  window.addEventListener("scroll", onScroll);
  onScroll();

  scrollTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
};

/* =========================================================
   4) 스크롤 애니메이션 (Intersection Observer)
   ========================================================= */
const initReveal = () => {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: CONFIG.OBSERVER_THRESHOLD }
  );

  items.forEach((el) => observer.observe(el));
};

/* =========================================================
   5) 타이핑 효과 (보너스)
   ========================================================= */
const initTyping = () => {
  const el = document.querySelector("#typed-name");
  const words = CONFIG.TYPING_WORDS;
  if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let wordIndex = 0;
  let charIndex = 0;
  let deleting = false;

  const tick = () => {
    const current = words[wordIndex];
    charIndex += deleting ? -1 : 1;
    el.textContent = current.slice(0, charIndex);

    let delay = deleting ? 60 : 120;
    if (!deleting && charIndex === current.length) {
      delay = 1600;
      deleting = true;
    } else if (deleting && charIndex === 0) {
      deleting = false;
      wordIndex = (wordIndex + 1) % words.length;
      delay = 300;
    }
    setTimeout(tick, delay);
  };
  tick();
};

/* =========================================================
   6) Contact 폼 유효성 검사 + Formspree 실제 전송 (보너스)
      입력 → 유효성 상태 변경 → 에러 메시지 표시/숨김 → fetch POST 전송
   ========================================================= */
const initForm = () => {
  const form = document.querySelector("#contact-form");
  const submitBtn = document.querySelector("#form-submit");
  const success = document.querySelector("#form-success");
  const fail = document.querySelector("#form-fail");
  const failText = document.querySelector("#form-fail-text");
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const defaultBtnHTML = submitBtn.innerHTML;

  const setError = (id, message) => {
    const group = document.querySelector(`#${id}`).closest(".form__group");
    const errorEl = document.querySelector(`#${id}-error`);
    const valid = message === "";
    group.classList.toggle("invalid", !valid);
    errorEl.textContent = message;
    return valid;
  };

  const validators = {
    name: (v) => (v.trim() === "" ? "이름을 입력해주세요." : ""),
    email: (v) =>
      v.trim() === ""
        ? "이메일을 입력해주세요."
        : !emailRegex.test(v.trim())
        ? "올바른 이메일 형식이 아닙니다."
        : "",
    message: (v) => (v.trim() === "" ? "메시지를 입력해주세요." : ""),
  };

  const validateField = (field) =>
    setError(field.id, validators[field.id](field.value));

  const hideFeedback = () => {
    success.hidden = true;
    fail.hidden = true;
  };

  // 실시간 input 검증
  ["name", "email", "message"].forEach((id) => {
    const field = document.querySelector(`#${id}`);
    field.addEventListener("input", () => {
      validateField(field);
      hideFeedback();
    });
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault(); // 기본 동작 방지
    hideFeedback();

    const fields = ["name", "email", "message"].map((id) =>
      document.querySelector(`#${id}`)
    );
    const allValid = fields.map(validateField).every(Boolean);
    if (!allValid) return;

    const endpoint = form.getAttribute("action") || "";
    if (!endpoint || endpoint.includes("YOUR_FORM_ID")) {
      failText.textContent =
        "Formspree 폼 ID가 아직 설정되지 않았습니다. index.html의 action URL을 본인 Form ID로 변경해주세요.";
      fail.hidden = false;
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "전송 중...";

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        const msg =
          data?.errors?.map((e) => e.message).join(", ") ||
          "메시지 전송에 실패했습니다. 잠시 후 다시 시도해주세요.";
        throw new Error(msg);
      }

      success.hidden = false; // 성공 메시지 표시
      form.reset();
      fields.forEach((f) => f.closest(".form__group").classList.remove("invalid"));
    } catch (error) {
      failText.textContent = error.message;
      fail.hidden = false;
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = defaultBtnHTML;
    }
  });
};

/* =========================================================
   7) GitHub API 연동 (상태 → 렌더링 #2)
      fetch + async/await → 로딩/성공/에러/빈 상태 렌더링

      구현 근거
      - CONFIG는 사용자명, threshold처럼 실행 전부터 정해진 "고정 설정값"만 모아둠.
      - 반면 저장소 목록과 선택된 필터 언어처럼 실행 중 달라지는 값은 전용 state 객체로 분리해 관리함.
      - 상태 변경 시 이전 값과 비교(state.selectedLanguage === lang)해 불필요한 리렌더를 방지하고,
        동적 필터 버튼에는 상위 컨테이너 이벤트 위임을 적용해 중복 리스너 등록을 막음.
   ========================================================= */
const initProjects = () => {
  const statusEl = document.querySelector("#projects-status");
  const gridEl = document.querySelector("#projects-grid");
  const filtersEl = document.querySelector("#project-filters");

  // 실행 중 변경되는 프로젝트 상태 전용 객체.
  // CONFIG(고정 설정)와 분리해 필터링/재렌더링의 단일 기준 데이터로 사용한다.
  const state = {
    allRepos: [],
    selectedLanguage: "All",
  };

  const renderState = (html) => {
    statusEl.innerHTML = html;
    gridEl.innerHTML = "";
    filtersEl.hidden = true;
  };

  const showLoading = () =>
    renderState(`
      <div class="state">
        <div class="spinner" role="status" aria-label="로딩 중"></div>
        <p>프로젝트를 불러오는 중...</p>
      </div>`);

  const showError = (msg) => {
    renderState(`
      <div class="state">
        <i class="fa-solid fa-triangle-exclamation state__icon" aria-hidden="true"></i>
        <p>${msg}</p>
        <button class="btn btn--primary state__retry" id="retry-btn" type="button">
          <i class="fa-solid fa-rotate-right" aria-hidden="true"></i> 다시 시도
        </button>
      </div>`);
    document.querySelector("#retry-btn").addEventListener("click", loadRepos);
  };

  const showEmpty = () =>
    renderState(`
      <div class="state">
        <i class="fa-regular fa-folder-open state__icon" aria-hidden="true"></i>
        <p>표시할 프로젝트가 없습니다.</p>
      </div>`);

  // map으로 데이터를 카드 HTML로 변환 + 템플릿 리터럴
  const repoToCard = ({ name, description, html_url, language, stargazers_count, forks_count }) => `
    <article class="project-card">
      <div class="project-card__head">
        <i class="fa-regular fa-folder" aria-hidden="true"></i>
        <h3 class="project-card__title">${name}</h3>
      </div>
      <p class="project-card__desc">${description || "설명이 없습니다."}</p>
      <div class="project-card__meta">
        ${language ? `<span class="project-card__lang">${language}</span>` : ""}
        <span><i class="fa-regular fa-star" aria-hidden="true"></i> ${stargazers_count}</span>
        <span><i class="fa-solid fa-code-fork" aria-hidden="true"></i> ${forks_count}</span>
      </div>
      <a class="project-card__link" href="${html_url}" target="_blank" rel="noopener noreferrer">
        저장소 보기 <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
      </a>
    </article>`;

  const renderCards = (repos) => {
    statusEl.innerHTML = "";
    gridEl.innerHTML = repos.map(repoToCard).join("");
  };

  // 보너스: 언어별 필터링 (filter 활용)
  const renderFilters = () => {
    const languages = [
      "All",
      ...new Set(state.allRepos.map((r) => r.language).filter(Boolean)),
    ];
    filtersEl.hidden = false;
    filtersEl.innerHTML = languages
      .map(
        (lang) =>
          `<button class="filter-btn ${lang === state.selectedLanguage ? "active" : ""}" data-lang="${lang}" type="button">${lang}</button>`
      )
      .join("");
  };

  // 동적으로 생성되는 필터 버튼은 상위 요소(#project-filters)에 이벤트 위임으로 한 번만 등록해
  // 재렌더링 시 중복 등록을 방지하고 유지보수성을 높인다.
  filtersEl.addEventListener("click", (event) => {
    const btn = event.target.closest(".filter-btn");
    if (!btn) return;

    const { lang } = btn.dataset;
    // 이미 선택된 필터를 다시 클릭한 경우 불필요한 DOM 리렌더링을 건너뛴다.
    if (state.selectedLanguage === lang) return;

    state.selectedLanguage = lang;
    filtersEl
      .querySelectorAll(".filter-btn")
      .forEach((b) => b.classList.toggle("active", b === btn));

    const filtered =
      lang === "All"
        ? state.allRepos
        : state.allRepos.filter((r) => r.language === lang);
    renderCards(filtered);
  });

  async function loadRepos() {
    showLoading();
    try {
      const url = `https://api.github.com/users/${CONFIG.GITHUB_USERNAME}/repos?sort=updated&per_page=100`;
      const response = await fetch(url);

      if (!response.ok) {
        if (response.status === 403) {
          throw new Error(
            "GitHub API 요청 한도를 초과했습니다. 잠시 후 다시 시도해주세요."
          );
        }
        throw new Error("프로젝트를 불러올 수 없습니다.");
      }

      const data = await response.json();

      // 포크가 아닌 저장소 우선, 스타 순 정렬
      state.allRepos = data
        .filter((repo) => !repo.fork)
        .sort((a, b) => b.stargazers_count - a.stargazers_count);
      state.selectedLanguage = "All";

      if (state.allRepos.length === 0) {
        showEmpty();
        return;
      }

      renderCards(state.allRepos);
      renderFilters();
    } catch (error) {
      showError(error.message);
    }
  }

  loadRepos();
};

/* =========================================================
   8) Magic 이스터에그
   ========================================================= */
const initMagic = () => {
  const trigger = document.querySelector("#magic-btn");
  const modal = document.querySelector("#magic-modal");
  const card = document.querySelector("#magic-card");
  const cardFront = document.querySelector("#magic-card-front");
  const rankTop = document.querySelector("#magic-rank-top");
  const suitTop = document.querySelector("#magic-suit-top");
  const rankBottom = document.querySelector("#magic-rank-bottom");
  const suitBottom = document.querySelector("#magic-suit-bottom");
  const pipsEl = document.querySelector("#magic-pips");
  if (!trigger || !modal || !card || !cardFront) return;

  const suits = ["♠", "♥", "♦", "♣"];
  const ranks = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
  const deck = suits.flatMap((suit) => ranks.map((rank) => ({ rank, suit })));

  let forceThreeDiamonds = false;

  const renderCardFront = ({ rank, suit }) => {
    const isRed = suit === "♥" || suit === "♦";
    cardFront.classList.toggle("is-red", isRed);
    rankTop.textContent = rank;
    suitTop.textContent = suit;
    rankBottom.textContent = rank;
    suitBottom.textContent = suit;

    pipsEl.className = "magic-card__pips";

    if (rank === "A") {
      pipsEl.classList.add("magic-card__pips--single");
      pipsEl.innerHTML = `<span>${suit}</span>`;
      return;
    }

    if (["J", "Q", "K"].includes(rank)) {
      pipsEl.classList.add("magic-card__pips--single");
      pipsEl.innerHTML = `
        <div class="magic-card__court">
          <span>${rank}</span>
          <span class="magic-card__court-suit">${suit}</span>
        </div>`;
      return;
    }

    const count = Number(rank);
    if (count >= 4) {
      pipsEl.classList.add("magic-card__pips--grid");
    }
    pipsEl.innerHTML = Array.from({ length: count }, () => `<span>${suit}</span>`).join("");
  };

  const pickCard = () => {
    if (forceThreeDiamonds) return { rank: "3", suit: "♦" };
    return deck[Math.floor(Math.random() * deck.length)];
  };

  const openModal = (event) => {
    forceThreeDiamonds = event.shiftKey;
    card.classList.remove("is-flipped");
    modal.hidden = false;
  };

  const closeModal = () => {
    modal.hidden = true;
    card.classList.remove("is-flipped");
    forceThreeDiamonds = false;
  };

  trigger.addEventListener("click", openModal);

  card.addEventListener("click", (event) => {
    event.stopPropagation();
    if (card.classList.contains("is-flipped")) {
      closeModal();
      return;
    }
    if (event.shiftKey) forceThreeDiamonds = true;
    renderCardFront(pickCard());
    card.classList.add("is-flipped");
  });

  modal.addEventListener("click", closeModal);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hidden) closeModal();
  });
};

/* =========================================================
   9) 전체 페이지 우주 배경 + 별똥별(유성) 애니메이션
      - 다크 모드: 어두운 밤하늘 + 빛나는 별과 유성
      - 라이트 모드: 밝은 배경 + 어두운 별과 유성
      - 외부 라이브러리 없이 순수 Canvas 2D API로 구현
   ========================================================= */
const initSpaceCanvas = () => {
  const canvas = document.querySelector("#space-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const root = document.documentElement;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const DARK_STAR_COLORS = ["#ffffff", "#e0e7ff", "#c4b5fd", "#a5f3fc", "#fde68a"];
  const LIGHT_STAR_COLORS = ["#0f172a", "#1e1b4b", "#312e81", "#3b0764", "#1e293b"];

  let width = 0;
  let height = 0;
  let stars = [];
  let meteors = [];
  let sparkles = [];
  let animationId = null;
  let nextMeteorAt = 0;

  const isDarkTheme = () => root.getAttribute("data-theme") === "dark";

  const createStars = () => {
    const count = Math.min(200, Math.max(100, Math.floor((width * height) / 8500)));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.55 + 0.35,
      baseAlpha: Math.random() * 0.55 + 0.2,
      twinkleSpeed: Math.random() * 0.022 + 0.007,
      phase: Math.random() * Math.PI * 2,
      colorIndex: Math.floor(Math.random() * DARK_STAR_COLORS.length),
    }));
  };

  const spawnMeteor = (now) => {
    const startX = Math.random() * width * 0.9 + width * 0.1;
    const startY = Math.random() * height * 0.45;
    const angle = (Math.PI / 180) * (130 + Math.random() * 20); // 오른쪽 위 → 왼쪽 아래 대각선 낙하
    const speed = 10 + Math.random() * 6;
    meteors.push({
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      length: 110 + Math.random() * 95,
      life: 0,
      maxLife: 44 + Math.random() * 24,
    });
    nextMeteorAt = now + 1000 + Math.random() * 1500;
  };

  const drawStar = (star, dark) => {
    const twinkle = 0.5 + 0.5 * Math.sin(star.phase);
    const alpha = star.baseAlpha * twinkle * (dark ? 1 : 0.72);
    const color = dark ? DARK_STAR_COLORS[star.colorIndex] : LIGHT_STAR_COLORS[star.colorIndex];

    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.globalAlpha = alpha;
    ctx.fill();

    // 큰 별에 은은한 십자 광채 추가
    if (star.radius > 1.45) {
      const flare = star.radius * 3;
      ctx.strokeStyle = color;
      ctx.globalAlpha = alpha * (dark ? 0.35 : 0.28);
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(star.x - flare, star.y);
      ctx.lineTo(star.x + flare, star.y);
      ctx.moveTo(star.x, star.y - flare);
      ctx.lineTo(star.x, star.y + flare);
      ctx.stroke();
    }
  };

  const drawMeteor = (meteor, opacity, dark) => {
    const speed = Math.hypot(meteor.vx, meteor.vy);
    const tailX = meteor.x - (meteor.vx / speed) * meteor.length;
    const tailY = meteor.y - (meteor.vy / speed) * meteor.length;

    const grad = ctx.createLinearGradient(meteor.x, meteor.y, tailX, tailY);
    if (dark) {
      grad.addColorStop(0, `rgba(255, 255, 255, ${opacity})`);
      grad.addColorStop(0.25, `rgba(165, 243, 252, ${opacity * 0.75})`);
      grad.addColorStop(0.6, `rgba(167, 139, 250, ${opacity * 0.3})`);
      grad.addColorStop(1, "rgba(124, 58, 237, 0)");
    } else {
      grad.addColorStop(0, `rgba(15, 23, 42, ${opacity * 0.9})`);
      grad.addColorStop(0.28, `rgba(49, 46, 129, ${opacity * 0.58})`);
      grad.addColorStop(0.65, `rgba(108, 92, 231, ${opacity * 0.22})`);
      grad.addColorStop(1, "rgba(108, 92, 231, 0)");
    }

    ctx.globalAlpha = 1;
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(meteor.x, meteor.y);
    ctx.lineTo(tailX, tailY);
    ctx.stroke();

    // 별똥별 머리 광채 (라이트 모드: 어두운 흑색 코어 + 인디고 오라 / 다크 모드: 백색 광채)
    const headGlow = ctx.createRadialGradient(meteor.x, meteor.y, 0, meteor.x, meteor.y, 7);
    if (dark) {
      headGlow.addColorStop(0, `rgba(255, 255, 255, ${opacity})`);
      headGlow.addColorStop(0.4, `rgba(165, 243, 252, ${opacity * 0.6})`);
      headGlow.addColorStop(1, "rgba(165, 243, 252, 0)");
    } else {
      headGlow.addColorStop(0, `rgba(9, 11, 24, ${opacity * 0.95})`);
      headGlow.addColorStop(0.45, `rgba(49, 46, 129, ${opacity * 0.45})`);
      headGlow.addColorStop(1, "rgba(108, 92, 231, 0)");
    }
    ctx.fillStyle = headGlow;
    ctx.beginPath();
    ctx.arc(meteor.x, meteor.y, 7, 0, Math.PI * 2);
    ctx.fill();
  };

  const drawFrame = (now) => {
    const dark = isDarkTheme();
    ctx.clearRect(0, 0, width, height);

    for (const star of stars) {
      if (!reducedMotion) {
        star.phase += star.twinkleSpeed;
      }
      drawStar(star, dark);
    }

    if (reducedMotion) {
      drawMeteor({ x: width * 0.72, y: height * 0.24, vx: -9, vy: 7, length: 130 }, 0.7, dark);
      drawMeteor({ x: width * 0.34, y: height * 0.56, vx: -9, vy: 7, length: 95 }, 0.45, dark);
      ctx.globalAlpha = 1;
      return;
    }

    if (now > nextMeteorAt && meteors.length < 3) {
      spawnMeteor(now);
    }

    for (let i = meteors.length - 1; i >= 0; i--) {
      const meteor = meteors[i];
      meteor.x += meteor.vx;
      meteor.y += meteor.vy;
      meteor.life += 1;

      const progress = meteor.life / meteor.maxLife;
      const opacity = Math.sin(progress * Math.PI);

      if (Math.random() < 0.45 && sparkles.length < 60) {
        sparkles.push({
          x: meteor.x + (Math.random() - 0.5) * 4,
          y: meteor.y + (Math.random() - 0.5) * 4,
          radius: Math.random() * 1.2 + 0.4,
          alpha: opacity * 0.75,
          decay: 0.03 + Math.random() * 0.025,
        });
      }

      drawMeteor(meteor, opacity, dark);

      if (meteor.life >= meteor.maxLife || meteor.x < -160 || meteor.y > height + 160) {
        meteors.splice(i, 1);
      }
    }

    for (let i = sparkles.length - 1; i >= 0; i--) {
      const s = sparkles[i];
      s.alpha -= s.decay;
      if (s.alpha <= 0) {
        sparkles.splice(i, 1);
        continue;
      }
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.fillStyle = dark ? "#e0f2fe" : "#1e1b4b";
      ctx.globalAlpha = s.alpha * (dark ? 1 : 0.75);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
  };

  const loop = (now) => {
    if (document.hidden) {
      animationId = null;
      return;
    }
    drawFrame(now);
    animationId = requestAnimationFrame(loop);
  };

  const startLoop = () => {
    if (reducedMotion || animationId || document.hidden) return;
    nextMeteorAt = performance.now() + 450;
    animationId = requestAnimationFrame(loop);
  };

  const stopLoop = () => {
    if (!animationId) return;
    cancelAnimationFrame(animationId);
    animationId = null;
  };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    createStars();
    if (reducedMotion) drawFrame(0);
  };

  resize();
  window.addEventListener("resize", resize);

  if (reducedMotion) {
    const themeToggle = document.querySelector("#theme-toggle");
    if (themeToggle) {
      themeToggle.addEventListener("click", () => {
        requestAnimationFrame(() => drawFrame(0));
      });
    }
    return;
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopLoop();
    else startLoop();
  });

  startLoop();
};

/* =========================================================
   초기화
   ========================================================= */
const init = () => {
  document.querySelector("#year").textContent = new Date().getFullYear();
  initTheme();
  initNavToggle();
  initScroll();
  initReveal();
  initTyping();
  initForm();
  initProjects();
  initMagic();
  initSpaceCanvas();
};

document.addEventListener("DOMContentLoaded", init);
