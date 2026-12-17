(function () {
  const DATA = window.WEDDING_DATA;
  if (!DATA) return;

  const STORAGE_KEYS = {
    guestbook: "wedding_guestbook_20270327",
    rsvp: "wedding_rsvp_20270327",
    rsvpHideUntil: "wedding_rsvp_hide_until_20270327"
  };

  function setBackgroundLocked(locked) {
    const shell = document.getElementById("invitationShell") || document.querySelector(".invitation-shell");
    if (shell) shell.classList.toggle("scroll-locked", locked);
  }

  function openModal(modalEl) {
    if (!modalEl) return;
    modalEl.classList.add("open");
    setBackgroundLocked(true);
  }

  function closeModal(modalEl) {
    if (!modalEl) return;
    modalEl.classList.remove("open");
    const stillOpen = document.querySelector(".modal-backdrop.open, .lightbox.open");
    const introActive = !document.getElementById("ribbonIntro")?.classList.contains("is-hidden");
    if (!stillOpen && !introActive) {
      setBackgroundLocked(false);
    }
  }

  /* ---------- Toast ---------- */
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
  }

  /* ---------- Clipboard ---------- */
  async function copyText(text, successMsg) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      showToast(successMsg);
    } catch {
      showToast("복사에 실패했습니다. 직접 길게 눌러 복사해주세요.");
    }
  }

  /* ---------- Populate Core Content ---------- */
  function populateContent() {
    const { couple, event, greeting, photos, transport, accounts } = DATA;

    document.title = DATA.meta.title;
    document.getElementById("heroTopDate").textContent = event.dateShort;
    document.getElementById("heroPhoto").src = DATA.themes?.ivory?.coverImage || photos.gallery[0].src;
    document.getElementById("heroGroomName").textContent = couple.groom.name.split("").join(" ");
    document.getElementById("heroBrideName").textContent = couple.bride.name.split("").join(" ");
    document.getElementById("heroEngNames").textContent = `${couple.groom.engName} & ${couple.bride.engName}`;
    document.getElementById("heroMeta").innerHTML = `${event.dateKorean}<br />${event.venueName} ${event.hallName}`;

    document.getElementById("greetingQuote").textContent = greeting.title;
    const bodyEl = document.getElementById("greetingBody");
    bodyEl.innerHTML = "";
    greeting.paragraphs.forEach((pText) => {
      const p = document.createElement("p");
      p.textContent = pText;
      bodyEl.appendChild(p);
    });

    document.getElementById("bridgePhoto").src = photos.bridge;

    document.getElementById("groomParents").textContent = `${couple.groom.father} · ${couple.groom.mother}`;
    document.getElementById("groomRelation").textContent = `의 ${couple.groom.relation}`;
    document.getElementById("groomChild").textContent = couple.groom.name;

    document.getElementById("brideParents").textContent = `${couple.bride.father} · ${couple.bride.mother}`;
    document.getElementById("brideRelation").textContent = `의 ${couple.bride.relation}`;
    document.getElementById("brideChild").textContent = couple.bride.name;

    document.getElementById("venueName").textContent = `${event.venueName} ${event.hallName}`;
    document.getElementById("venueAddress").textContent = event.address;

    const query = encodeURIComponent(event.mapSearchQuery);
    document.getElementById("naverMapLink").href = `https://map.naver.com/p/search/${query}`;
    document.getElementById("kakaoMapLink").href = `https://map.kakao.com/link/search/${query}`;
    document.getElementById("tmapLink").href = `https://www.tmap.co.kr/tmap2/mobile/route.jsp?name=${query}`;

    function fillTransport(summaryId, detailsId, item) {
      document.getElementById(summaryId).textContent = item.summary;
      const ul = document.getElementById(detailsId);
      ul.innerHTML = "";
      item.details.forEach((line) => {
        const li = document.createElement("li");
        li.textContent = line;
        ul.appendChild(li);
      });
    }

    fillTransport("transportCarSummary", "transportCarDetails", transport.car);
    fillTransport("transportKtxSummary", "transportKtxDetails", transport.ktx);
    fillTransport("transportBusSummary", "transportBusDetails", transport.bus);

    document.getElementById("charterBadge").textContent = `SEOUL CHARTER BUS · ${transport.charterBus.badge}`;
    document.getElementById("charterTitle").textContent = transport.charterBus.title;
    document.getElementById("charterDesc").textContent = transport.charterBus.description;

    if (transport.charterBus.externalFormUrl) {
      const wrap = document.getElementById("externalBusFormWrap");
      const link = document.getElementById("externalBusFormLink");
      wrap.style.display = "block";
      link.href = transport.charterBus.externalFormUrl;
    }

    document.getElementById("accountsNotice").textContent = accounts.notice;
  }

  /* ---------- Editorial Hairline Calendar & Typographic D-Day ---------- */
  function renderCalendar() {
    const { year, month, day } = DATA.event;
    const grid = document.getElementById("calendarGrid");
    if (!grid) return;
    grid.innerHTML = "";

    const heads = ["S", "M", "T", "W", "T", "F", "S"];
    heads.forEach((label, idx) => {
      const h = document.createElement("div");
      h.className = "cal-head" + (idx === 0 ? " sun" : idx === 6 ? " sat" : "");
      h.textContent = label;
      grid.appendChild(h);
    });

    const firstWeekday = new Date(year, month - 1, 1).getDay();
    const daysInMonth = new Date(year, month, 0).getDate();

    for (let i = 0; i < firstWeekday; i++) {
      grid.appendChild(document.createElement("div"));
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const wd = new Date(year, month - 1, d).getDay();
      const cell = document.createElement("div");
      cell.className = "cal-day" + (wd === 0 ? " sun" : wd === 6 ? " sat" : "");
      if (d === day) cell.classList.add("wedding-day");
      cell.textContent = String(d);
      grid.appendChild(cell);
    }
  }

  function startCountdown() {
    const target = new Date(DATA.event.isoDate).getTime();

    function update() {
      const now = Date.now();
      const diff = target - now;
      const captionEl = document.getElementById("ddayCaption");

      if (diff <= 0) {
        document.getElementById("ddayDays").textContent = "0";
        document.getElementById("ddayHours").textContent = "00";
        document.getElementById("ddayMinutes").textContent = "00";
        document.getElementById("ddaySeconds").textContent = "00";
        captionEl.innerHTML = "강건 · 김다희의 결혼식을 함께 축복해 주셔서 감사합니다.";
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);

      document.getElementById("ddayDays").textContent = String(days);
      document.getElementById("ddayHours").textContent = String(hours).padStart(2, "0");
      document.getElementById("ddayMinutes").textContent = String(mins).padStart(2, "0");
      document.getElementById("ddaySeconds").textContent = String(secs).padStart(2, "0");

      captionEl.innerHTML = `강건 ♥ 김다희의 결혼식이 <strong>${days}일</strong> 남았습니다.`;
    }

    update();
    setInterval(update, 1000);
  }

  /* ---------- Pure Editorial Gallery & Lightbox ---------- */
  let currentPhotoIdx = 0;

  function renderGallery() {
    const container = document.getElementById("editorialGallery");
    if (!container) return;
    container.innerHTML = "";

    DATA.photos.gallery.forEach((photo, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gallery-item" + (idx === 0 ? " featured" : "");
      btn.setAttribute("aria-label", `${photo.caption} 크게 보기`);
      btn.innerHTML = `<img src="${photo.src}" alt="${photo.caption}" loading="lazy" />`;
      btn.addEventListener("click", () => openLightbox(idx));
      container.appendChild(btn);
    });
  }

  function openLightbox(idx) {
    currentPhotoIdx = idx;
    updateLightbox();
    openModal(document.getElementById("lightbox"));
  }

  function closeLightbox() {
    closeModal(document.getElementById("lightbox"));
  }

  function updateLightbox() {
    const list = DATA.photos.gallery;
    const item = list[currentPhotoIdx];
    document.getElementById("lightboxImg").src = item.src;
    document.getElementById("lightboxImg").alt = item.caption;
    document.getElementById("lightboxCaption").textContent = item.caption;
    document.getElementById("lightboxCounter").textContent = `${currentPhotoIdx + 1} / ${list.length}`;
  }

  function initLightbox() {
    const lb = document.getElementById("lightbox");
    document.getElementById("lightboxClose").addEventListener("click", closeLightbox);
    document.getElementById("lightboxPrev").addEventListener("click", () => {
      currentPhotoIdx = (currentPhotoIdx - 1 + DATA.photos.gallery.length) % DATA.photos.gallery.length;
      updateLightbox();
    });
    document.getElementById("lightboxNext").addEventListener("click", () => {
      currentPhotoIdx = (currentPhotoIdx + 1) % DATA.photos.gallery.length;
      updateLightbox();
    });

    lb.addEventListener("click", (e) => {
      if (e.target === lb) closeLightbox();
    });

    let touchStartX = 0;
    lb.addEventListener("touchstart", (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    lb.addEventListener("touchend", (e) => {
      const delta = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(delta) > 40) {
        currentPhotoIdx = delta < 0
          ? (currentPhotoIdx + 1) % DATA.photos.gallery.length
          : (currentPhotoIdx - 1 + DATA.photos.gallery.length) % DATA.photos.gallery.length;
        updateLightbox();
      }
    });
  }

  /* ---------- Accounts Accordion ---------- */
  function renderAccounts() {
    const container = document.getElementById("accountsAccordion");
    if (!container) return;
    container.innerHTML = "";

    const groups = [
      { title: "신랑 측 계좌번호", list: DATA.accounts.groom },
      { title: "신부 측 계좌번호", list: DATA.accounts.bride }
    ];

    groups.forEach((group) => {
      const item = document.createElement("div");
      item.className = "accordion-item";

      const trigger = document.createElement("button");
      trigger.type = "button";
      trigger.className = "accordion-trigger";
      trigger.innerHTML = `<span>${group.title}</span><span class="accordion-chevron">▾</span>`;
      trigger.addEventListener("click", () => item.classList.toggle("open"));

      const panel = document.createElement("div");
      panel.className = "accordion-panel";

      group.list.forEach((acc) => {
        const row = document.createElement("div");
        row.className = "account-row";
        row.innerHTML = `
          <div class="account-info">
            <div class="account-holder">${acc.role} · ${acc.name}</div>
            <div class="account-number">${acc.bank} ${acc.number}</div>
          </div>
        `;
        const copyBtn = document.createElement("button");
        copyBtn.type = "button";
        copyBtn.className = "copy-mini-btn";
        copyBtn.textContent = "복사";
        copyBtn.addEventListener("click", () => {
          copyText(acc.number, `${acc.name}님의 계좌번호가 복사되었습니다.`);
        });
        row.appendChild(copyBtn);
        panel.appendChild(row);
      });

      item.appendChild(trigger);
      item.appendChild(panel);
      container.appendChild(item);
    });
  }

  /* ---------- Modals (Contact & RSVP + Bus) + iOS Scroll Lock ---------- */
  function initModals() {
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        closeModal(document.getElementById(btn.getAttribute("data-close-modal")));
      });
    });

    document.querySelectorAll(".modal-backdrop").forEach((bd) => {
      bd.addEventListener("click", (e) => {
        if (e.target === bd) closeModal(bd);
      });

      // Prevent background iOS Safari scroll bleed on backdrop & modal-sheet edges
      let sheetTouchStartY = 0;
      bd.addEventListener("touchstart", (e) => {
        sheetTouchStartY = e.touches[0].clientY;
      }, { passive: true });

      bd.addEventListener("touchmove", (e) => {
        const sheet = e.target.closest(".modal-sheet");
        if (!sheet) {
          e.preventDefault();
          return;
        }
        const canScroll = sheet.scrollHeight > sheet.clientHeight;
        if (!canScroll) {
          e.preventDefault();
          return;
        }
        const dy = e.touches[0].clientY - sheetTouchStartY;
        const atTop = sheet.scrollTop <= 0 && dy > 0;
        const atBottom = sheet.scrollTop + sheet.clientHeight >= sheet.scrollHeight - 1 && dy < 0;
        if (atTop || atBottom) {
          e.preventDefault();
        }
      }, { passive: false });
    });

    document.getElementById("openContactBtn").addEventListener("click", () => {
      const { groom, bride } = DATA.couple;
      const body = document.getElementById("contactModalBody");
      const rows = [
        { label: "신랑", name: groom.name, phone: groom.phone },
        { label: "신랑 아버지", name: groom.father, phone: "" },
        { label: "신랑 어머니", name: groom.mother, phone: "" },
        { label: "신부", name: bride.name, phone: bride.phone },
        { label: "신부 아버지", name: bride.father, phone: "" },
        { label: "신부 어머니", name: bride.mother, phone: "" }
      ];

      body.innerHTML = rows.map((r) => `
        <div class="account-row">
          <div class="account-info">
            <div class="account-holder">${r.label} · ${r.name}</div>
            <div class="account-number">${r.phone || "연락처 추후 등록 예정"}</div>
          </div>
          ${r.phone
            ? `<a class="copy-mini-btn" style="text-decoration:none;" href="tel:${r.phone}">전화</a>`
            : `<button type="button" class="copy-mini-btn" disabled style="opacity:0.5;cursor:default;">예정</button>`}
        </div>
      `).join("");

      openModal(document.getElementById("contactModal"));
    });

    const rsvpModal = document.getElementById("rsvpModal");
    const rsvpWelcomeModal = document.getElementById("rsvpWelcomeModal");
    const welcomeHideCheck = document.getElementById("welcomeHideTodayCheck");
    const charterCheck = document.getElementById("rsvpCharterCheck");
    const charterSeatsWrap = document.getElementById("charterSeatsWrap");
    const phoneInput = document.getElementById("rsvpPhone");
    const countSelect = document.getElementById("rsvpCount");
    const countCustomWrap = document.getElementById("rsvpCountCustomWrap");
    const countCustomInput = document.getElementById("rsvpCountCustom");

    document.getElementById("openRsvpBtn").addEventListener("click", () => {
      openModal(rsvpModal);
    });

    document.getElementById("welcomeGoRsvpBtn")?.addEventListener("click", () => {
      openModal(rsvpModal);
      closeModal(rsvpWelcomeModal);
    });

    welcomeHideCheck?.addEventListener("change", () => {
      if (welcomeHideCheck.checked) {
        const tomorrow = Date.now() + 24 * 60 * 60 * 1000;
        localStorage.setItem(STORAGE_KEYS.rsvpHideUntil, String(tomorrow));
        closeModal(rsvpWelcomeModal);
      } else {
        localStorage.removeItem(STORAGE_KEYS.rsvpHideUntil);
      }
    });

    countSelect.addEventListener("change", () => {
      const isCustom = countSelect.value === "기타";
      countCustomWrap.style.display = isCustom ? "block" : "none";
      countCustomInput.required = isCustom;
      if (isCustom) countCustomInput.focus();
    });

    charterCheck.addEventListener("change", () => {
      const checked = charterCheck.checked;
      charterSeatsWrap.style.display = checked ? "block" : "none";
      phoneInput.required = checked;
    });

    function renderSavedRsvp() {
      const raw = localStorage.getItem(STORAGE_KEYS.rsvp);
      const box = document.getElementById("rsvpSummaryBox");
      if (!raw || !box) return;
      try {
        const d = JSON.parse(raw);
        box.classList.add("visible");
        box.innerHTML = `<strong>전달 완료 (${d.side} · ${d.name})</strong><br />${d.attend} · ${d.count} · ${d.meal}` +
          (d.charter ? `<br />서울 전세버스: 탑승 희망${d.charterNote ? ` (${d.charterNote})` : ""}` : "");
      } catch {
        box.classList.remove("visible");
      }
    }

    renderSavedRsvp();

    document.getElementById("rsvpForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const rawCount = countSelect.value;
      const finalCount = rawCount === "기타"
        ? `${Math.max(1, parseInt(countCustomInput.value || "1", 10))}명`
        : rawCount;

      const payload = {
        side: document.querySelector('input[name="side"]:checked')?.value || "신랑측",
        name: document.getElementById("rsvpName").value.trim(),
        phone: charterCheck.checked ? phoneInput.value.trim() : "",
        attend: document.querySelector('input[name="attend"]:checked')?.value || "참석",
        count: finalCount,
        meal: document.getElementById("rsvpMeal").value,
        charter: charterCheck.checked,
        charterNote: charterCheck.checked ? document.getElementById("rsvpCharterSeats").value.trim() : "",
        submittedAt: new Date().toISOString()
      };

      localStorage.setItem(STORAGE_KEYS.rsvp, JSON.stringify(payload));
      renderSavedRsvp();
      closeModal(rsvpModal);
      showToast("참석 · 버스 수요조사가 저장되었습니다. 감사합니다!");
    });
  }

  /* ---------- Video-Ready Cinematic Red Ribbon Opening ---------- */
  function initRibbonIntro() {
    const intro = document.getElementById("ribbonIntro");
    const introVideo = document.getElementById("introVideo");
    const introPhoto = document.getElementById("introPhoto");
    const rsvpWelcomeModal = document.getElementById("rsvpWelcomeModal");
    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let state = "idle"; // "idle" | "playing" | "done"

    function maybeShowInitialRsvp() {
      const alreadySubmitted = Boolean(localStorage.getItem(STORAGE_KEYS.rsvp));
      const hideUntil = parseInt(localStorage.getItem(STORAGE_KEYS.rsvpHideUntil) || "0", 10);
      if (!alreadySubmitted && Date.now() > hideUntil) {
        openModal(rsvpWelcomeModal);
      }
    }

    if (!intro || reducedMotion) {
      intro?.classList.add("is-hidden");
      setBackgroundLocked(false);
      setTimeout(maybeShowInitialRsvp, 200);
      return;
    }

    setBackgroundLocked(true);

    if (DATA.introStillUrl && introPhoto) {
      introPhoto.src = DATA.introStillUrl;
    }

    if (DATA.introVideoUrl && introVideo) {
      introVideo.src = DATA.introVideoUrl;
      if (DATA.introStillUrl) introVideo.poster = DATA.introStillUrl;
      introVideo.style.display = "block";
      if (introPhoto) introPhoto.style.display = "none";
      introVideo.addEventListener("ended", dismissIntro);
    }

    function dismissIntro() {
      if (state === "done") return;
      state = "done";
      intro.classList.add("stage-exit");
      setTimeout(() => {
        if (introVideo) introVideo.pause();
        intro.classList.add("is-hidden");
        setBackgroundLocked(false);
        setTimeout(maybeShowInitialRsvp, 180);
      }, 450);
    }

    function startIntro() {
      // Never interrupt if video is currently playing or already finished
      if (state !== "idle") return;

      if (DATA.introVideoUrl && introVideo) {
        state = "playing";
        intro.classList.add("is-playing");
        introVideo.play().catch(() => {
          dismissIntro();
        });
      } else {
        dismissIntro();
      }
    }

    function handleTap(e) {
      if (e.type === "touchend") e.preventDefault();
      startIntro();
    }

    intro.addEventListener("touchend", handleTap, { passive: false });
    intro.addEventListener("click", handleTap);
    intro.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        startIntro();
      }
    });
  }

  /* ---------- Guestbook (iPhone iMessage Thread) ---------- */
  function loadGuestbook() {
    const raw = localStorage.getItem(STORAGE_KEYS.guestbook);
    if (!raw) return [...DATA.sampleGuestbook];
    try {
      return JSON.parse(raw);
    } catch {
      return [...DATA.sampleGuestbook];
    }
  }

  function saveGuestbook(entries) {
    localStorage.setItem(STORAGE_KEYS.guestbook, JSON.stringify(entries));
  }

  function renderGuestbook(justSentId) {
    const listEl = document.getElementById("guestbookList");
    if (!listEl) return;
    const entries = loadGuestbook();
    listEl.innerHTML = "";

    entries.forEach((entry, idx) => {
      const row = document.createElement("div");
      const isJustSent = entry.id === justSentId;
      row.className = "imsg-row" + (entry.isMine ? " mine" : "") + (isJustSent ? " just-sent" : "");
      if (!isJustSent) {
        row.style.transitionDelay = `${idx * 260}ms`;
      }

      const sender = document.createElement("div");
      sender.className = "imsg-sender";
      sender.textContent = entry.name;

      const bubble = document.createElement("div");
      bubble.className = "imsg-bubble";
      bubble.textContent = entry.message;

      row.appendChild(sender);
      row.appendChild(bubble);

      if (entry.isMine) {
        const meta = document.createElement("div");
        meta.className = "imsg-meta";
        meta.textContent = "전송됨";
        row.appendChild(meta);
      }

      listEl.appendChild(row);
    });
  }

  function initGuestbook() {
    renderGuestbook();
    const form = document.getElementById("guestbookForm");
    const msgInput = document.getElementById("gbMessage");

    msgInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        form.requestSubmit();
      }
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("gbName").value.trim();
      const message = msgInput.value.trim();
      if (!name || !message) return;

      const id = `gb-${Date.now()}`;
      const entries = loadGuestbook();
      entries.push({
        id,
        name,
        message,
        isMine: true
      });
      saveGuestbook(entries);
      msgInput.value = "";
      renderGuestbook(id);
      const listEl = document.getElementById("guestbookList");
      listEl?.lastElementChild?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      showToast("축하 메시지가 전송되었습니다.");
    });
  }

  /* ---------- BGM Player ---------- */
  function initBgmPlayer() {
    const btn = document.getElementById("bgmToggleBtn");
    const label = document.getElementById("bgmLabel");
    let isPlaying = false;
    let audioEl = null;
    let audioCtx = null;
    let synthTimer = null;

    const melody = [
      261.63, 329.63, 392.00, 523.25, 493.88, 392.00,
      349.23, 440.00, 523.25, 659.25, 587.33, 523.25,
      293.66, 349.23, 440.00, 587.33, 523.25, 440.00,
      392.00, 493.88, 587.33, 493.88, 392.00, 329.63
    ];
    let step = 0;

    function playSoftNote(freq) {
      if (!audioCtx) return;
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.045, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 1.4);
    }

    function startSynth() {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) {
        showToast("이 브라우저에서는 오디오 재생이 지원되지 않습니다.");
        return false;
      }
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();
      playSoftNote(melody[step % melody.length]);
      step++;
      synthTimer = setInterval(() => {
        playSoftNote(melody[step % melody.length]);
        step++;
      }, 650);
      return true;
    }

    function stopSynth() {
      clearInterval(synthTimer);
      synthTimer = null;
    }

    btn.addEventListener("click", async () => {
      if (DATA.bgmAudioUrl) {
        if (!audioEl) {
          audioEl = new Audio(DATA.bgmAudioUrl);
          audioEl.loop = true;
        }
        if (isPlaying) {
          audioEl.pause();
          isPlaying = false;
        } else {
          try {
            await audioEl.play();
            isPlaying = true;
          } catch {
            showToast("음악 재생에 실패했습니다.");
          }
        }
      } else {
        if (isPlaying) {
          stopSynth();
          isPlaying = false;
        } else {
          if (startSynth()) {
            isPlaying = true;
            showToast(`${DATA.bgmTitle} 재생 중`);
          }
        }
      }

      btn.classList.toggle("playing", isPlaying);
      label.textContent = isPlaying ? "ON" : "BGM";
    });
  }

  /* ---------- KakaoTalk Share & Links ---------- */
  function initSharingAndButtons() {
    document.getElementById("copyAddressBtn").addEventListener("click", () => {
      copyText(DATA.event.address, "예식장 주소가 복사되었습니다.");
    });

    document.getElementById("copyLinkBtn").addEventListener("click", () => {
      copyText(window.location.href, "청첩장 링크가 복사되었습니다.");
    });

    if (DATA.kakaoJsKey && window.Kakao && !window.Kakao.isInitialized()) {
      window.Kakao.init(DATA.kakaoJsKey);
    }

    document.getElementById("kakaoShareBtn").addEventListener("click", () => {
      if (DATA.kakaoJsKey && window.Kakao && window.Kakao.isInitialized()) {
        const shareUrl = window.location.href;
        const imgUrl = new URL(DATA.meta.ogImage, window.location.href).href;
        window.Kakao.Share.sendDefault({
          objectType: "feed",
          content: {
            title: DATA.meta.title,
            description: DATA.meta.description,
            imageUrl: imgUrl,
            link: { mobileWebUrl: shareUrl, webUrl: shareUrl }
          },
          buttons: [
            {
              title: "모바일 청첩장 보기",
              link: { mobileWebUrl: shareUrl, webUrl: shareUrl }
            }
          ]
        });
      } else {
        copyText(
          window.location.href,
          "링크가 복사되었습니다. (카카오톡 버튼 활성화: data.js에 kakaoJsKey 입력 필요)"
        );
      }
    });
  }

  /* ---------- Scroll Reveal, Gallery Stagger, Progress & Parallax ---------- */
  function initScrollReveal() {
    const scroller = document.querySelector(".invitation-shell");
    const revealEls = document.querySelectorAll(".reveal");
    const galleryItems = document.querySelectorAll(".gallery-item");
    const progressEl = document.getElementById("scrollProgress");
    const heroPhotoEl = document.getElementById("heroPhoto");
    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!scroller) return;

    if (!reducedMotion) {
      scroller.classList.add("snap-down");
    }

    if (!("IntersectionObserver" in window) || reducedMotion) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
      galleryItems.forEach((el) => el.classList.add("is-visible"));
    } else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      }, { root: scroller, threshold: 0.12, rootMargin: "0px 0px -36px 0px" });

      revealEls.forEach((el) => io.observe(el));
      galleryItems.forEach((el, idx) => {
        el.style.transitionDelay = `${idx * 90}ms`;
        io.observe(el);
      });
    }

    let touchStartY = 0;
    let lastScrollY = scroller.scrollTop || 0;
    let ticking = false;

    function setSnapDown(enabled) {
      if (reducedMotion) return;
      const anyModalOpen = document.querySelector(".modal-backdrop.open, .lightbox.open");
      if (anyModalOpen) return;
      scroller.classList.toggle("snap-down", enabled);
    }

    scroller.addEventListener("wheel", (e) => {
      if (e.deltaY > 2) setSnapDown(true);
      else if (e.deltaY < -2) setSnapDown(false);
    }, { passive: true });

    scroller.addEventListener("touchstart", (e) => {
      touchStartY = e.touches[0].clientY;
    }, { passive: true });

    scroller.addEventListener("touchmove", (e) => {
      const dy = e.touches[0].clientY - touchStartY;
      // Swiping finger up (dy < 0) scrolls down; swiping finger down (dy > 0) scrolls up
      if (dy < -6) {
        setSnapDown(true);
      } else if (dy > 6) {
        setSnapDown(false);
      }
    }, { passive: true });

    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const scrollY = scroller.scrollTop || 0;
        const delta = scrollY - lastScrollY;
        if (delta > 3) setSnapDown(true);
        else if (delta < -3) setSnapDown(false);
        lastScrollY = scrollY;

        const maxScroll = Math.max(1, scroller.scrollHeight - scroller.clientHeight);
        if (progressEl) {
          progressEl.style.width = `${Math.min(100, (scrollY / maxScroll) * 100)}%`;
        }
        if (heroPhotoEl && !reducedMotion && scrollY < 720) {
          heroPhotoEl.style.transform = `translate3d(0, ${Math.round(scrollY * 0.14)}px, 0) scale(1.03)`;
        }
        ticking = false;
      });
    }

    scroller.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Boot ---------- */
  populateContent();
  renderCalendar();
  startCountdown();
  renderGallery();
  initLightbox();
  renderAccounts();
  initModals();
  initGuestbook();
  initBgmPlayer();
  initSharingAndButtons();
  initScrollReveal();
  initRibbonIntro();
})();
