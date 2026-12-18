(function () {
  const DATA = window.WEDDING_DATA;
  if (!DATA) return;

  const STORAGE_KEYS = {
    guestbook: "wedding_guestbook_20270327",
    rsvp: "wedding_rsvp_20270327",
    rsvpHideUntil: "wedding_rsvp_hide_until_20270327"
  };

  function setBackgroundLocked(locked) {
    document.body.classList.toggle("scroll-locked", locked);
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
    document.getElementById("heroPhoto").src = DATA.photos?.hero || DATA.themes?.ivory?.coverImage || photos.gallery[0].src;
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
    if (photos.welcome && document.getElementById("welcomePhoto")) {
      document.getElementById("welcomePhoto").src = photos.welcome;
    }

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

    document.getElementById("charterBadge").textContent = `ROUND-TRIP BUS · ${transport.charterBus.badge}`;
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

  /* ---------- Concept-Curated Editorial Gallery & Unified Lightbox ---------- */
  let activeConceptId = "all";
  let currentLightboxList = [];
  let currentPhotoIdx = 0;

  function renderGalleryTabs() {
    const tabsEl = document.getElementById("galleryTabs");
    if (!tabsEl || !DATA.photos.concepts) return;
    tabsEl.innerHTML = "";

    const totalCount = DATA.photos.gallery.length;
    const items = [{ id: "all", label: `전체 (${totalCount})` }].concat(
      DATA.photos.concepts.map((c) => {
        const cnt = DATA.photos.gallery.filter((p) => p.concept === c.id).length;
        return { id: c.id, label: `${c.label} (${cnt})` };
      })
    );

    items.forEach((tab) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.role = "tab";
      btn.className = "gallery-tab-btn" + (activeConceptId === tab.id ? " active" : "");
      btn.setAttribute("aria-selected", String(activeConceptId === tab.id));
      btn.textContent = tab.label;
      btn.addEventListener("click", () => {
        activeConceptId = tab.id;
        renderGalleryTabs();
        renderGallery();
      });
      tabsEl.appendChild(btn);
    });
  }

  function createGalleryCard(photo, listForLightbox, idxInList) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "gallery-item" + (photo.orientation === "landscape" ? " is-landscape" : "");
    btn.setAttribute("aria-label", `${photo.caption} 크게 보기`);
    btn.innerHTML = `<img src="${photo.src}" alt="${photo.caption}" loading="lazy" />`;
    btn.addEventListener("click", () => openLightbox(listForLightbox, idxInList));
    return btn;
  }

  function renderGallery() {
    const container = document.getElementById("editorialGallery");
    const metaEl = document.getElementById("galleryConceptMeta");
    if (!container) return;
    container.innerHTML = "";

    const concepts = DATA.photos.concepts || [];
    const allPhotos = DATA.photos.gallery || [];

    if (activeConceptId === "all") {
      if (metaEl) metaEl.textContent = `${concepts.length}가지 컨셉 · 총 ${allPhotos.length}장의 웨딩 화보`;
      concepts.forEach((concept, cIdx) => {
        const groupPhotos = allPhotos.filter((p) => p.concept === concept.id);
        if (!groupPhotos.length) return;

        const block = document.createElement("div");
        block.className = "gallery-concept-block";

        const heading = document.createElement("div");
        heading.className = "gallery-concept-heading";
        heading.innerHTML = `<span class="gallery-concept-title">${concept.label}</span><span class="gallery-concept-eng">0${cIdx + 1} · ${concept.eng}</span>`;
        block.appendChild(heading);

        const grid = document.createElement("div");
        grid.className = "gallery-grid";
        groupPhotos.forEach((photo) => {
          const globalIdx = allPhotos.indexOf(photo);
          grid.appendChild(createGalleryCard(photo, allPhotos, globalIdx));
        });
        block.appendChild(grid);
        container.appendChild(block);
      });
    } else {
      const selected = concepts.find((c) => c.id === activeConceptId);
      const filtered = allPhotos.filter((p) => p.concept === activeConceptId);
      if (metaEl) {
        metaEl.textContent = selected ? `${selected.eng} · ${filtered.length}장` : "";
      }
      const grid = document.createElement("div");
      grid.className = "gallery-grid";
      filtered.forEach((photo, idx) => {
        grid.appendChild(createGalleryCard(photo, filtered, idx));
      });
      container.appendChild(grid);
    }
  }

  function openLightbox(list, idx) {
    currentLightboxList = Array.isArray(list) && list.length ? list : DATA.photos.gallery;
    currentPhotoIdx = Math.max(0, Math.min(idx || 0, currentLightboxList.length - 1));
    updateLightbox();
    openModal(document.getElementById("lightbox"));
  }

  function closeLightbox() {
    closeModal(document.getElementById("lightbox"));
  }

  function updateLightbox() {
    const list = currentLightboxList.length ? currentLightboxList : DATA.photos.gallery;
    const item = list[currentPhotoIdx];
    if (!item) return;
    document.getElementById("lightboxImg").src = item.src;
    document.getElementById("lightboxImg").alt = item.caption || "사진 크게 보기";
    document.getElementById("lightboxCaption").textContent = item.caption || "";
    document.getElementById("lightboxCounter").textContent = `${currentPhotoIdx + 1} / ${list.length}`;
  }

  function initLightbox() {
    const lb = document.getElementById("lightbox");
    document.getElementById("lightboxClose").addEventListener("click", closeLightbox);
    document.getElementById("lightboxPrev").addEventListener("click", () => {
      const len = currentLightboxList.length || 1;
      currentPhotoIdx = (currentPhotoIdx - 1 + len) % len;
      updateLightbox();
    });
    document.getElementById("lightboxNext").addEventListener("click", () => {
      const len = currentLightboxList.length || 1;
      currentPhotoIdx = (currentPhotoIdx + 1) % len;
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
        const len = currentLightboxList.length || 1;
        currentPhotoIdx = delta < 0
          ? (currentPhotoIdx + 1) % len
          : (currentPhotoIdx - 1 + len) % len;
        updateLightbox();
      }
    });
  }

  /* ---------- Guest Photo Upload (IndexedDB Persistent Snap Album) ---------- */
  function initGuestPhotoUpload() {
    const cfg = DATA.guestUpload || {};
    const noticeEl = document.getElementById("guestUploadNotice");
    const nameInput = document.getElementById("guestPhotoName");
    const fileInput = document.getElementById("guestPhotoInput");
    const pickBtn = document.getElementById("guestPhotoPickBtn");
    const albumWrap = document.getElementById("sharedAlbumWrap");
    const albumLink = document.getElementById("sharedAlbumLink");
    const statusEl = document.getElementById("guestPhotoStatus");
    const gridEl = document.getElementById("guestPhotoGrid");

    if (!fileInput || !pickBtn || !gridEl) return;

    if (cfg.notice && noticeEl) noticeEl.textContent = cfg.notice;
    if (cfg.sharedAlbumUrl && albumWrap && albumLink) {
      albumWrap.style.display = "block";
      albumLink.href = cfg.sharedAlbumUrl;
    }

    const DB_NAME = "wedding_guest_snaps_20270327";
    const STORE_NAME = "photos";
    let memoryFallback = [];

    function openSnapDb() {
      return new Promise((resolve, reject) => {
        if (!("indexedDB" in window)) {
          reject(new Error("no-idb"));
          return;
        }
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            db.createObjectStore(STORE_NAME, { keyPath: "id" });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    }

    async function loadPhotos() {
      try {
        const db = await openSnapDb();
        return await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_NAME, "readonly");
          const req = tx.objectStore(STORE_NAME).getAll();
          req.onsuccess = () => resolve((req.result || []).sort((a, b) => b.createdAt - a.createdAt));
          req.onerror = () => reject(req.error);
        });
      } catch {
        return [...memoryFallback];
      }
    }

    async function savePhoto(entry) {
      try {
        const db = await openSnapDb();
        await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_NAME, "readwrite");
          tx.objectStore(STORE_NAME).put(entry);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      } catch {
        memoryFallback.unshift(entry);
      }
    }

    async function deletePhoto(id) {
      try {
        const db = await openSnapDb();
        await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_NAME, "readwrite");
          tx.objectStore(STORE_NAME).delete(id);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      } catch {
        memoryFallback = memoryFallback.filter((p) => p.id !== id);
      }
    }

    function compressImageToDataUrl(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("read-failed"));
        reader.onload = () => {
          const img = new Image();
          img.onerror = () => reject(new Error("img-failed"));
          img.onload = () => {
            const maxDim = 1280;
            let { width, height } = img;
            if (width > maxDim || height > maxDim) {
              if (width >= height) {
                height = Math.round((height * maxDim) / width);
                width = maxDim;
              } else {
                width = Math.round((width * maxDim) / height);
                height = maxDim;
              }
            }
            const canvas = document.createElement("canvas");
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL("image/jpeg", 0.82));
          };
          img.src = reader.result;
        };
        reader.readAsDataURL(file);
      });
    }

    async function renderUploadedPhotos() {
      const photos = await loadPhotos();
      gridEl.innerHTML = "";
      if (!photos.length) {
        statusEl.textContent = "아직 올라온 사진이 없습니다. 첫 사진을 남겨보세요!";
        return;
      }

      statusEl.textContent = `지금까지 ${photos.length}장의 사진이 담겼습니다. (터치해 크게 보기)`;
      const lightboxItems = photos.map((p) => ({
        src: p.dataUrl,
        caption: p.author ? `${p.author}님이 올린 사진` : "하객 스냅 사진"
      }));

      photos.forEach((p, idx) => {
        const tile = document.createElement("div");
        tile.className = "guest-photo-tile";

        const img = document.createElement("img");
        img.src = p.dataUrl;
        img.alt = p.author ? `${p.author}님의 사진` : "하객 업로드 사진";
        img.addEventListener("click", () => openLightbox(lightboxItems, idx));
        tile.appendChild(img);

        if (p.author) {
          const badge = document.createElement("span");
          badge.className = "guest-photo-author";
          badge.textContent = p.author;
          tile.appendChild(badge);
        }

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "guest-photo-del";
        delBtn.setAttribute("aria-label", "사진 삭제");
        delBtn.textContent = "×";
        delBtn.addEventListener("click", async (e) => {
          e.stopPropagation();
          await deletePhoto(p.id);
          await renderUploadedPhotos();
          showToast("올린 사진을 삭제했습니다.");
        });
        tile.appendChild(delBtn);

        gridEl.appendChild(tile);
      });
    }

    pickBtn.addEventListener("click", () => fileInput.click());

    fileInput.addEventListener("change", async () => {
      const files = Array.from(fileInput.files || []).filter((f) => f.type.startsWith("image/"));
      if (!files.length) return;

      const author = nameInput.value.trim();
      pickBtn.disabled = true;
      pickBtn.textContent = "사진 담는 중...";

      let added = 0;
      for (let i = 0; i < files.length; i++) {
        try {
          const dataUrl = await compressImageToDataUrl(files[i]);
          const entry = {
            id: `snap-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`,
            author,
            fileName: files[i].name,
            dataUrl,
            createdAt: Date.now() + i
          };
          await savePhoto(entry);
          added++;

          if (cfg.uploadEndpoint) {
            fetch(cfg.uploadEndpoint, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(entry)
            }).catch(() => {});
          }
        } catch {
          // Skip unreadable image file
        }
      }

      fileInput.value = "";
      pickBtn.disabled = false;
      pickBtn.textContent = "사진 선택해서 올리기";
      await renderUploadedPhotos();
      if (added > 0) {
        showToast(`${added}장의 사진이 올라갔습니다!`);
      } else {
        showToast("사진을 불러오지 못했습니다. 다른 이미지로 시도해주세요.");
      }
    });

    renderUploadedPhotos();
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
          (d.charter ? `<br />서울/경기 왕복 전세버스: 탑승 희망${d.charterNote ? ` (${d.charterNote})` : ""}` : "");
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

      // Start wedding BGM smoothly from this user gesture unless user explicitly paused
      if (typeof window.__startWeddingBgm === "function") {
        window.__startWeddingBgm();
      }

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

  /* ---------- Rock-Solid BGM Player (MP3 Audio + Auto Gesture Start + WebAudio Fallback) ---------- */
  function initBgmPlayer() {
    const btn = document.getElementById("bgmToggleBtn");
    const label = document.getElementById("bgmLabel");
    const audioEl = document.getElementById("bgmAudio");
    let isPlaying = false;
    let userPausedBgm = false;
    let useSynthFallback = !DATA.bgmAudioUrl || !audioEl;
    let audioCtx = null;
    let synthTimer = null;

    const melody = [
      261.63, 329.63, 392.00, 523.25, 493.88, 392.00,
      349.23, 440.00, 523.25, 659.25, 587.33, 523.25,
      293.66, 349.23, 440.00, 587.33, 523.25, 440.00,
      392.00, 493.88, 587.33, 493.88, 392.00, 329.63
    ];
    let step = 0;

    function syncBgmUi(playing) {
      isPlaying = playing;
      btn?.classList.toggle("playing", playing);
      if (label) label.textContent = playing ? "ON" : "BGM";
    }

    if (audioEl && DATA.bgmAudioUrl) {
      audioEl.src = DATA.bgmAudioUrl;
      audioEl.volume = 0.65;
      audioEl.loop = true;

      audioEl.addEventListener("play", () => syncBgmUi(true));
      audioEl.addEventListener("pause", () => syncBgmUi(false));
      audioEl.addEventListener("error", () => {
        useSynthFallback = true;
      });
    }

    function playSoftNote(freq) {
      if (!audioCtx) return;
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.14, now + 0.05);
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
      clearInterval(synthTimer);
      synthTimer = setInterval(() => {
        playSoftNote(melody[step % melody.length]);
        step++;
      }, 650);
      syncBgmUi(true);
      return true;
    }

    function stopSynth() {
      clearInterval(synthTimer);
      synthTimer = null;
      syncBgmUi(false);
    }

    async function playBgm(showMessage) {
      if (!useSynthFallback && audioEl) {
        try {
          if (audioEl.readyState === 0) audioEl.load();
          await audioEl.play();
          syncBgmUi(true);
          if (showMessage) showToast(`${DATA.bgmTitle} 재생 중`);
          return true;
        } catch {
          // If MP3 failed after user clicked toggle directly, gracefully fall back to synth
          if (showMessage && startSynth()) {
            showToast("샘플 피아노 BGM 재생 중");
            return true;
          }
          return false;
        }
      } else {
        if (startSynth()) {
          if (showMessage) showToast(`${DATA.bgmTitle} 재생 중`);
          return true;
        }
        return false;
      }
    }

    function pauseBgm() {
      if (!useSynthFallback && audioEl) {
        audioEl.pause();
      }
      stopSynth();
      syncBgmUi(false);
    }

    window.__startWeddingBgm = () => {
      if (isPlaying || userPausedBgm) return;
      playBgm(false);
    };

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && isPlaying) {
        pauseBgm();
      }
    });

    btn.addEventListener("click", async () => {
      if (isPlaying) {
        userPausedBgm = true;
        pauseBgm();
      } else {
        userPausedBgm = false;
        const ok = await playBgm(true);
        if (!ok) {
          showToast("브라우저 오디오 재생을 시작할 수 없습니다.");
        }
      }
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

  /* ---------- Smooth Native Document Scroll Reveal & GPU Progress Bar ---------- */
  function initScrollReveal() {
    const revealEls = document.querySelectorAll(".reveal");
    const progressEl = document.getElementById("scrollProgress");
    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!("IntersectionObserver" in window) || reducedMotion) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    } else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      }, { root: null, threshold: 0.08, rootMargin: "0px 0px -24px 0px" });

      revealEls.forEach((el) => io.observe(el));
    }

    let ticking = false;
    function updateProgress() {
      ticking = false;
      if (!progressEl) return;
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.max(0, Math.min(1, scrollY / maxScroll));
      progressEl.style.transform = `scaleX(${ratio})`;
    }

    window.addEventListener("scroll", () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateProgress);
      }
    }, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });
    updateProgress();
  }

  /* ---------- Boot ---------- */
  populateContent();
  renderCalendar();
  startCountdown();
  renderGalleryTabs();
  renderGallery();
  initGuestPhotoUpload();
  initLightbox();
  renderAccounts();
  initModals();
  initGuestbook();
  initBgmPlayer();
  initSharingAndButtons();
  initScrollReveal();
  initRibbonIntro();
})();
