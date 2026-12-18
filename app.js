(function () {
  const DATA = window.WEDDING_DATA;
  if (!DATA) return;

  const STORAGE_KEYS = {
    guestbook: "wedding_guestbook_20270327",
    rsvp: "wedding_rsvp_20270327",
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
    if (!stillOpen) {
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
    document.getElementById("localRsvpNote").hidden = Boolean(DATA.rsvp?.webhookUrl);

    document.title = DATA.meta.title;
    document.getElementById("heroTopDate").textContent = event.dateShort;
    document.getElementById("heroPhoto").src = DATA.photos?.hero || DATA.themes?.ivory?.coverImage || photos.gallery[0].src;
    document.getElementById("heroGroomName").textContent = couple.groom.name;
    document.getElementById("heroBrideName").textContent = couple.bride.name;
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
    if (photos.interlude) {
      const interludeImg = document.getElementById("interludePhoto");
      const interludeCap = document.getElementById("interludeCaption");
      if (interludeImg && photos.interlude.src) interludeImg.src = photos.interlude.src;
      if (interludeCap && photos.interlude.caption) interludeCap.textContent = photos.interlude.caption;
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

    const heads = ["일", "월", "화", "수", "목", "금", "토"];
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

  /* ---------- Calendar Save (.ics & Google Calendar) ---------- */
  function initCalendarActions() {
    const icsBtn = document.getElementById("downloadIcsBtn");
    const googleLink = document.getElementById("googleCalLink");
    const { event, couple } = DATA;
    const summary = `${couple.groom.name} ♥ ${couple.bride.name} 결혼식`;
    const location = `${event.venueName} ${event.hallName} (${event.address})`;
    const details = `${event.dateKorean} · ${event.venueName} ${event.hallName}`;

    if (googleLink) {
      // 2027-03-27 14:40 KST == 05:40 UTC; +2h -> 07:40 UTC
      const startMs = new Date(event.isoDate).getTime();
      const endMs = startMs + 2 * 60 * 60 * 1000;
      const toUtcCal = (ms) => new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
      const params = new URLSearchParams({
        action: "TEMPLATE",
        text: summary,
        dates: `${toUtcCal(startMs)}/${toUtcCal(endMs)}`,
        location,
        details
      });
      googleLink.href = `https://calendar.google.com/calendar/render?${params.toString()}`;
    }

    if (icsBtn) {
      icsBtn.addEventListener("click", () => {
        const y = String(event.year);
        const m = String(event.month).padStart(2, "0");
        const d = String(event.day).padStart(2, "0");
        const ics = [
          "BEGIN:VCALENDAR",
          "VERSION:2.0",
          "PRODID:-//GeonDahui//WeddingInvitation//KO",
          "CALSCALE:GREGORIAN",
          "BEGIN:VEVENT",
          `UID:wedding-${y}${m}${d}@geondahui`,
          `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z")}`,
          `DTSTART;TZID=Asia/Seoul:${y}${m}${d}T144000`,
          `DTEND;TZID=Asia/Seoul:${y}${m}${d}T164000`,
          `SUMMARY:${summary}`,
          `LOCATION:${location}`,
          `DESCRIPTION:${details}`,
          "BEGIN:VALARM",
          "TRIGGER:-P1D",
          "ACTION:DISPLAY",
          `DESCRIPTION:${summary} 내일입니다`,
          "END:VALARM",
          "END:VEVENT",
          "END:VCALENDAR"
        ].join("\r\n");

        const blob = new Blob(["\ufeff" + ics], { type: "text/calendar;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${couple.groom.name}_${couple.bride.name}_결혼식.ics`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast("예식 일정이 캘린더 파일(.ics)로 저장되었습니다.");
      });
    }
  }

  /* ---------- Pagesisters-Style Slider + Concept Grid Gallery & Unified Lightbox ---------- */
  let activeConceptId = "all";
  let galleryViewMode = "slider"; // "slider" | "grid"
  let sliderIdx = 0;
  let currentLightboxList = [];
  let currentPhotoIdx = 0;

  function getFilteredGallery() {
    const allPhotos = DATA.photos.gallery || [];
    if (activeConceptId === "all") return allPhotos;
    return allPhotos.filter((p) => p.concept === activeConceptId);
  }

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
        sliderIdx = 0;
        renderGalleryTabs();
        renderGallery(false);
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

  function updateSliderStage(scrollThumbIntoView) {
    const list = getFilteredGallery();
    if (!list.length) return;
    sliderIdx = ((sliderIdx % list.length) + list.length) % list.length;
    const photo = list[sliderIdx];

    const stage = document.getElementById("galleryStage");
    const stageImg = document.getElementById("galleryStageImg");
    const counter = document.getElementById("galleryStageCounter");
    const caption = document.getElementById("galleryStageCaption");
    const thumbsWrap = document.getElementById("galleryThumbs");

    if (stage) stage.classList.toggle("is-landscape", photo.orientation === "landscape");
    if (stageImg) {
      stageImg.src = photo.src;
      stageImg.alt = photo.caption;
    }
    if (counter) counter.textContent = `${sliderIdx + 1} / ${list.length}`;
    if (caption) caption.textContent = photo.caption;

    if (thumbsWrap) {
      const thumbBtns = thumbsWrap.querySelectorAll(".gallery-thumb-btn");
      thumbBtns.forEach((b, idx) => {
        const active = idx === sliderIdx;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
        if (active && scrollThumbIntoView) {
          b.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
        }
      });
    }
  }

  function renderGallery(scrollThumbIntoView = false) {
    const sliderWrap = document.getElementById("gallerySliderWrap");
    const container = document.getElementById("editorialGallery");
    const metaEl = document.getElementById("galleryConceptMeta");
    const thumbsWrap = document.getElementById("galleryThumbs");
    if (!container || !sliderWrap) return;

    const concepts = DATA.photos.concepts || [];
    const allPhotos = DATA.photos.gallery || [];
    const filtered = getFilteredGallery();

    if (activeConceptId === "all") {
      if (metaEl) metaEl.textContent = `${concepts.length}가지 컨셉 · 총 ${allPhotos.length}장`;
    } else {
      const selected = concepts.find((c) => c.id === activeConceptId);
      if (metaEl) metaEl.textContent = selected ? `${selected.eng} · ${filtered.length}장` : "";
    }

    if (galleryViewMode === "slider") {
      sliderWrap.style.display = "flex";
      container.style.display = "none";

      if (thumbsWrap) {
        thumbsWrap.innerHTML = "";
        filtered.forEach((photo, idx) => {
          const tBtn = document.createElement("button");
          tBtn.type = "button";
          tBtn.role = "option";
          tBtn.className = "gallery-thumb-btn" + (idx === sliderIdx ? " active" : "");
          tBtn.setAttribute("aria-label", `${idx + 1}번째 사진: ${photo.caption}`);
          tBtn.setAttribute("aria-selected", String(idx === sliderIdx));
          tBtn.innerHTML = `<img src="${photo.src}" alt="" loading="lazy" />`;
          tBtn.addEventListener("click", () => {
            sliderIdx = idx;
            updateSliderStage(true);
          });
          thumbsWrap.appendChild(tBtn);
        });
      }
      updateSliderStage(scrollThumbIntoView);
      return;
    }

    sliderWrap.style.display = "none";
    container.style.display = "flex";
    container.innerHTML = "";

    if (activeConceptId === "all") {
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
      const grid = document.createElement("div");
      grid.className = "gallery-grid";
      filtered.forEach((photo, idx) => {
        grid.appendChild(createGalleryCard(photo, filtered, idx));
      });
      container.appendChild(grid);
    }
  }

  function initGalleryControls() {
    const collection = DATA.photos.gallery;
    document.getElementById("albumCount").textContent = collection.length;
    const sequence = document.getElementById("photoSequence");
    for (const number of ["11", "14", "17"]) {
      const index = collection.findIndex(photo => photo.src.endsWith("wedding-" + number + ".jpg"));
      if (index !== -1) sequence.appendChild(createGalleryCard(collection[index], collection, index));
    }

    document.querySelectorAll(".gallery-view-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.getAttribute("data-gallery-view");
        if (!mode || mode === galleryViewMode) return;
        galleryViewMode = mode;
        document.querySelectorAll(".gallery-view-btn").forEach((b) => {
          const active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        renderGallery(false);
      });
    });

    const stage = document.getElementById("galleryStage");
    const stageImg = document.getElementById("galleryStageImg");
    document.getElementById("galleryStagePrev")?.addEventListener("click", (e) => {
      e.stopPropagation();
      sliderIdx--;
      updateSliderStage(true);
    });
    document.getElementById("galleryStageNext")?.addEventListener("click", (e) => {
      e.stopPropagation();
      sliderIdx++;
      updateSliderStage(true);
    });
    stageImg?.addEventListener("click", () => {
      openLightbox(getFilteredGallery(), sliderIdx);
    });

    if (stage) {
      let touchStartX = 0;
      stage.addEventListener("touchstart", (e) => {
        touchStartX = e.changedTouches[0].screenX;
      }, { passive: true });
      stage.addEventListener("touchend", (e) => {
        const delta = e.changedTouches[0].screenX - touchStartX;
        if (Math.abs(delta) > 36) {
          sliderIdx += delta < 0 ? 1 : -1;
          updateSliderStage(true);
        }
      });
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
        const actions = document.createElement("div");
        actions.className = "account-actions";

        if (acc.kakaopayUrl) {
          const kp = document.createElement("a");
          kp.className = "copy-mini-btn btn-kpay";
          kp.href = acc.kakaopayUrl;
          kp.target = "_blank";
          kp.rel = "noopener noreferrer";
          kp.textContent = "카카오페이";
          actions.appendChild(kp);
        }
        if (acc.tossUrl) {
          const ts = document.createElement("a");
          ts.className = "copy-mini-btn btn-toss";
          ts.href = acc.tossUrl;
          ts.target = "_blank";
          ts.rel = "noopener noreferrer";
          ts.textContent = "토스";
          actions.appendChild(ts);
        }

        const copyBtn = document.createElement("button");
        copyBtn.type = "button";
        copyBtn.className = "copy-mini-btn";
        copyBtn.textContent = "복사";
        copyBtn.addEventListener("click", () => {
          copyText(acc.number, `${acc.name}님의 계좌번호가 복사되었습니다.`);
        });
        actions.appendChild(copyBtn);
        row.appendChild(actions);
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
    const charterCheck = document.getElementById("rsvpCharterCheck");
    const charterSeatsWrap = document.getElementById("charterSeatsWrap");
    const phoneInput = document.getElementById("rsvpPhone");
    const countSelect = document.getElementById("rsvpCount");
    const countCustomWrap = document.getElementById("rsvpCountCustomWrap");
    const countCustomInput = document.getElementById("rsvpCountCustom");

    document.getElementById("openRsvpBtn").addEventListener("click", () => {
      openModal(rsvpModal);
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
      if (DATA.rsvp?.webhookUrl) {
        fetch(DATA.rsvp.webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        }).catch(() => {});
      }
      renderSavedRsvp();
      closeModal(rsvpModal);
      showToast("참석 · 버스 수요조사가 저장되었습니다. 감사합니다!");
    });
  }

  /* ---------- 2-Stage 3:4 Silent Hero Intro Over Cover Photo ---------- */
  function initHeroVideoIntro() {
    const heroFrame = document.getElementById("heroFrame");
    const envelopeVideo = document.getElementById("heroEnvelopeVideo");
    const bloomVideo = document.getElementById("heroBloomVideo");
    const stage = document.getElementById("introStage");
    const introCfg = DATA.heroIntro || {};
    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!stage || !heroFrame || !envelopeVideo || !bloomVideo || !introCfg.envelopeVideoUrl || !introCfg.bloomVideoUrl || reducedMotion) {
      if (stage) stage.hidden = true;
      envelopeVideo?.classList.add("is-hidden");
      bloomVideo?.classList.add("is-hidden");
      return;
    }

    if (envelopeVideo.getAttribute("src") !== introCfg.envelopeVideoUrl) {
      envelopeVideo.src = introCfg.envelopeVideoUrl;
    }
    // Reserve the initial connection for the envelope.
    function preloadBloom() {
      if (settled || bloomVideo.hasAttribute("src")) return;
      bloomVideo.preload = "auto";
      bloomVideo.src = introCfg.bloomVideoUrl;
    }

    [envelopeVideo, bloomVideo].forEach((v) => {
      v.muted = true;
      v.defaultMuted = true;
      v.playsInline = true;
      v.loop = false;
      v.setAttribute("muted", "");
      v.setAttribute("playsinline", "");
      v.setAttribute("webkit-playsinline", "");
    });

    // A full-height presentation on phones. The inline photo always reserves its final space.
    const portrait = matchMedia("(max-aspect-ratio: 4/5)");
    stage.classList.toggle("immersive", scrollY < 4 && !location.hash);

    // "playing-envelope" | "needs-tap-envelope" | "waiting-tap" | "playing-bloom" | "done"
    let phase = "playing-envelope";
    let settled = false;
    let loadWatchdog = null;

    function detachListeners() {
      document.removeEventListener("click", handleIntroTap);
    }

    function clearWatchdog() {
      clearTimeout(loadWatchdog);
      loadWatchdog = null;
    }

    function finishIntro() {
      settled = true;
      phase = "done";
      clearWatchdog();
      detachListeners();
      stopWaiting();
      window.removeEventListener("scroll", skipOnScroll);
      document.removeEventListener("keydown", skipWithEscape);
      portrait.removeEventListener("change", fallbackToHero);
      stage.hidden = true;
      document.body.classList.remove("cover-landing");
      envelopeVideo.pause();
      bloomVideo.pause();
    }

    function cleanupToHero() {
      if (settled) return;
      phase = "landing";
      clearWatchdog();
      const box = heroFrame.getBoundingClientRect();
      if (!stage.classList.contains("immersive") || !stage.animate) {
        bloomVideo.classList.add("is-faded");
        setTimeout(finishIntro, 360);
        return;
      }
      // Keep the final frame opaque until it is exactly aligned with the print.
      // Do not let lines of type peek out behind the moving frame.
      document.body.classList.add("cover-landing");
      const landing = stage.animate([
        { top: "0px", left: "0px", width: stage.clientWidth + "px", height: stage.clientHeight + "px" },
        { top: box.top + "px", left: box.left + "px", width: box.width + "px", height: box.height + "px" }
      ], { duration: 820, easing: "cubic-bezier(.32,0,.16,1)", fill: "forwards" });
      landing.onfinish = () => {
        if (settled) return;
        document.body.classList.remove("cover-landing");
        stage.animate([{opacity:1},{opacity:0}], {duration:260,fill:"forwards"}).onfinish = finishIntro;
      };
    }

    function fallbackToHero() {
      if (!settled) finishIntro();
    }
    function skipOnScroll() {
      if (scrollY > 8) fallbackToHero();
    }
    function skipWithEscape(e) {
      if (e.key === "Escape") fallbackToHero();
    }
    if (stage.classList.contains("immersive")) {
      window.addEventListener("scroll", skipOnScroll, { passive: true });
      document.addEventListener("keydown", skipWithEscape);
      portrait.addEventListener("change", fallbackToHero);
    }

    function startBloom() {
      if (phase !== "waiting-tap" || settled) return;
      phase = "playing-bloom";
      stopWaiting();
      detachListeners();

      preloadBloom();
      loadWatchdog = setTimeout(fallbackToHero, 12000);
      bloomVideo.currentTime = 0;
      const playPromise = bloomVideo.play();
      Promise.resolve(playPromise).then(() => {
        clearWatchdog();
        if (settled) return;
        stage.classList.add("blooming");
        // Wait one animation frame after bloom playback begins so envelope fades with zero gap
        window.requestAnimationFrame(() => {
          envelopeVideo.classList.add("is-faded");
          setTimeout(() => {
            if (!settled) envelopeVideo.classList.add("is-hidden");
          }, 240);
        });
      }).catch(() => {
        fallbackToHero();
      });
    }

    function handleIntroTap(e) {
      if (settled) return;
      const target = e.target;
      if (target && (target.closest("#bgmToggleBtn") || target.closest(".modal-backdrop") || target.closest(".lightbox"))) {
        return;
      }
      if (target && !target.closest("#heroFrame") && target.closest("a, button, input, textarea, select, summary, label")) {
        return;
      }

      if (phase === "needs-tap-envelope") {
        phase = "playing-envelope";
        stopWaiting();
        loadWatchdog = setTimeout(fallbackToHero, 12000);
        envelopeVideo.play().catch(fallbackToHero);
      } else if (phase === "waiting-tap") {
        startBloom();
      }
    }

    envelopeVideo.addEventListener("error", fallbackToHero);
    bloomVideo.addEventListener("error", fallbackToHero);


    envelopeVideo.addEventListener("playing", () => { clearWatchdog(); preloadBloom(); }, { once: true });

    function awaitGesture() {
      heroFrame.classList.add("intro-interactive");
      heroFrame.setAttribute("role","button");
      heroFrame.tabIndex = 0;
      heroFrame.setAttribute("aria-label", "청첩장 영상 이어 보기");
      heroFrame.onkeydown = e => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); heroFrame.click(); }
      };
    }

    function stopWaiting() {
      heroFrame.removeAttribute("role");
      heroFrame.removeAttribute("aria-label");
      heroFrame.removeAttribute("tabindex");
      heroFrame.onkeydown = null;
      heroFrame.classList.remove("intro-interactive");
    }

    envelopeVideo.addEventListener("ended", () => {
      if (settled || phase === "playing-bloom") return;
      phase = "waiting-tap";
      awaitGesture();
    });

    bloomVideo.addEventListener("ended", () => {
      cleanupToHero();
    });

    document.addEventListener("click", handleIntroTap);

    // If a slow connection stalls the intro, keep the invitation usable.
    loadWatchdog = setTimeout(() => {
      if (phase === "playing-envelope" && !settled) {
        fallbackToHero();
      }
    }, 15000);

    // Attempt muted autoplay immediately on page entry
    if (envelopeVideo.paused) {
      const autoPromise = envelopeVideo.play();
      if (autoPromise && typeof autoPromise.catch === "function") {
        autoPromise.catch(() => {
          if (!settled && phase === "playing-envelope") {
            clearWatchdog();
            phase = "needs-tap-envelope";
            awaitGesture();
          }
        });
      }
    }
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

    async function playBgm(showMessage, toastText) {
      if (!useSynthFallback && audioEl) {
        try {
          if (audioEl.readyState === 0) audioEl.load();
          audioEl.volume = 0.05;
          await audioEl.play();
          let stepVol = 0.05;
          const fadeTimer = setInterval(() => {
            if (audioEl.paused) {
              clearInterval(fadeTimer);
              return;
            }
            stepVol = Math.min(0.58, stepVol + 0.08);
            audioEl.volume = stepVol;
            if (stepVol >= 0.58) clearInterval(fadeTimer);
          }, 80);
          syncBgmUi(true);
          if (showMessage) showToast(toastText || `${DATA.bgmTitle} 재생 중`);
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
          if (showMessage) showToast(toastText || `${DATA.bgmTitle} 재생 중`);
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

    if (DATA.bgmAutoStartOnTap) {
      const unlockOnce = async (e) => {
        if (e.target && e.target.closest("#bgmToggleBtn")) return;
        if (!isPlaying && !userPausedBgm) {
          const started = await playBgm(false);
          if (started) {
            document.removeEventListener("click", unlockOnce);
          }
        } else {
          document.removeEventListener("click", unlockOnce);
        }
      };
      document.addEventListener("click", unlockOnce);
    }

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

  /* ---------- Wedding Photo Long-Press / Drag Save Protection ---------- */
  function initPhotoProtection() {
    const protectedSelector = "#heroPhoto, .photo-sequence img, .closing-photo img, #bridgePhoto, #interludePhoto, .gallery-stage img, #editorialGallery img, .gallery-thumbs img, #lightboxImg";
    document.addEventListener("contextmenu", (e) => {
      if (e.target && e.target.closest(protectedSelector)) {
        e.preventDefault();
      }
    });
    document.addEventListener("dragstart", (e) => {
      if (e.target && e.target.closest(protectedSelector)) {
        e.preventDefault();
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

    const shareButton = document.getElementById("kakaoShareBtn");
    if (DATA.kakaoJsKey && window.Kakao?.isInitialized()) {
      shareButton.textContent = "카카오톡으로 공유";
    } else if (!navigator.share) {
      shareButton.hidden = true;
    }
    shareButton.addEventListener("click", async () => {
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
      } else if (navigator.share) {
        try {
          await navigator.share({ title: DATA.meta.title, url: window.location.href });
        } catch (error) {
          if (error.name !== "AbortError") showToast("링크 복사를 이용해 주세요.");
        }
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
  initCalendarActions();
  startCountdown();
  renderGalleryTabs();
  initGalleryControls();
  renderGallery(false);
  initGuestPhotoUpload();
  initLightbox();
  initPhotoProtection();
  renderAccounts();
  initModals();
  initGuestbook();
  initBgmPlayer();
  initSharingAndButtons();
  initScrollReveal();
  initHeroVideoIntro();
})();
