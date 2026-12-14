/* =========================================================
   설정 (CONFIG)
   - GITHUB_USERNAME을 본인 GitHub 아이디로 변경하세요.
   ========================================================= */
const CONFIG = {
  GITHUB_USERNAME: "kyu99-dev", // ← 본인 GitHub 아이디
  SCROLL_NAV_THRESHOLD: 60, // 네비 배경 변경 기준 (README 명시)
  SCROLL_TOP_THRESHOLD: 300, // 스크롤탑 버튼 노출 기준 (README 명시)
  OBSERVER_THRESHOLD: 0.2, // Intersection Observer 임계값 (README 명시)
  TYPING_WORDS: ["프론트엔드 개발자", "꾸준한 학습자", "문제 해결가"],
};

/* =========================================================
   1) 다크 모드 토글 (상태 → 렌더링 #1)
      이벤트 → 테마 상태 변경 → 전체 화면 스타일 변경 + localStorage 저장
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
    root.setAttribute("data-theme", theme);
    const isDark = theme === "dark";
    icon.className = isDark ? "fa-solid fa-sun" : "fa-solid fa-moon";
    toggleBtn.setAttribute("aria-pressed", String(isDark));
  };

  applyTheme(initial);

  toggleBtn.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    localStorage.setItem("theme", next); // 상태 유지
  });
};

/* =========================================================
   2) 햄버거 메뉴 토글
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
   6) Contact 폼 유효성 검사 (상태 → 렌더링 #3)
      입력 → 유효성 상태 변경 → 에러 메시지 표시/숨김
   ========================================================= */
const initForm = () => {
  const form = document.querySelector("#contact-form");
  const success = document.querySelector("#form-success");
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

  // 실시간 input 검증
  ["name", "email", "message"].forEach((id) => {
    const field = document.querySelector(`#${id}`);
    field.addEventListener("input", () => {
      validateField(field);
      success.hidden = true;
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault(); // 기본 동작 방지

    const fields = ["name", "email", "message"].map((id) =>
      document.querySelector(`#${id}`)
    );
    const allValid = fields.map(validateField).every(Boolean);

    if (allValid) {
      success.hidden = false; // 성공 메시지 표시
      form.reset();
      fields.forEach((f) => f.closest(".form__group").classList.remove("invalid"));
    }
  });
};

/* =========================================================
   7) GitHub API 연동 (상태 → 렌더링 #2)
      fetch + async/await → 로딩/성공/에러/빈 상태 렌더링
   ========================================================= */
const initProjects = () => {
  const statusEl = document.querySelector("#projects-status");
  const gridEl = document.querySelector("#projects-grid");
  const filtersEl = document.querySelector("#project-filters");

  let allRepos = [];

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
        <button class="btn btn--primary" id="retry-btn" type="button" style="margin-top:1rem">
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
      ...new Set(allRepos.map((r) => r.language).filter(Boolean)),
    ];
    filtersEl.hidden = false;
    filtersEl.innerHTML = languages
      .map(
        (lang, i) =>
          `<button class="filter-btn ${i === 0 ? "active" : ""}" data-lang="${lang}" type="button">${lang}</button>`
      )
      .join("");

    filtersEl.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const { lang } = btn.dataset;
        filtersEl
          .querySelectorAll(".filter-btn")
          .forEach((b) => b.classList.toggle("active", b === btn));
        const filtered =
          lang === "All" ? allRepos : allRepos.filter((r) => r.language === lang);
        renderCards(filtered);
      });
    });
  };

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
      allRepos = data
        .filter((repo) => !repo.fork)
        .sort((a, b) => b.stargazers_count - a.stargazers_count);

      if (allRepos.length === 0) {
        showEmpty();
        return;
      }

      renderCards(allRepos);
      renderFilters();
    } catch (error) {
      showError(error.message);
    }
  }

  loadRepos();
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
};

document.addEventListener("DOMContentLoaded", init);
