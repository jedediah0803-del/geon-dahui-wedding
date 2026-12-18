(function () {
  const DATA = window.WEDDING_DATA;
  if (!DATA) return;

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

    document.getElementById("calendarPlace").textContent = event.venueName + " " + event.hallName;
    const mapDialog = document.getElementById("venueDetail");
    document.getElementById("venuePlan").onclick = () => {
      mapDialog.showModal();
      const view = mapDialog.querySelector(".venue-scroll");
      view.scrollLeft = view.scrollWidth * (540 / 888) - view.clientWidth / 2;
    };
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

      const until = Math.floor((target + 32400000) / 86400000) - Math.floor((now + 32400000) / 86400000);
      captionEl.innerHTML = until ? `두 사람의 결혼식까지 <strong>${until}일</strong> 남았습니다.` : "오늘, 두 사람이 결혼합니다.";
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

  let currentLightboxList = [];
  let currentPhotoIdx = 0;

  function countLabel(index, length) {
    return [index + 1, length].map(n => String(n).padStart(2, "0")).join("  /  ");
  }

  function initGalleryControls() {
    const strip = document.getElementById("filmstrip");
    const photos = DATA.photos.gallery;
    const counter = document.getElementById("photoCount");
    const grid = document.getElementById("albumGrid");
    const toggle = document.getElementById("showAlbum");
    let selected = 0;
    toggle.onclick = () => {
      const opening = grid.hidden;
      if (opening) selected = Math.max(0, Math.min(photos.length - 1, index()));
      grid.hidden = !opening;
      strip.hidden = opening;
      counter.parentElement.hidden = opening;
      toggle.setAttribute("aria-expanded", String(opening));
      toggle.querySelector("span").textContent = opening ? "한 장씩" : "전체 보기";
      if (opening) {
        const thumb = grid.children[selected];
        grid.scrollTop = thumb.offsetTop - (grid.clientHeight - thumb.offsetHeight) / 2;
      } else {
        strip.scrollTo({left:selected * strip.clientWidth, behavior:"instant"});
        counter.textContent = countLabel(selected, photos.length);
      }
    };
    photos.forEach((photo, i) => {
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("aria-label", "사진 " + (i + 1) + " 크게 보기");
      const image = new Image();
      image.loading = "lazy";
      image.src = photo.src;
      image.alt = photo.caption;
      if (photo.orientation === "landscape") image.classList.add("wide-print");
      button.append(image);
      button.onclick = () => openLightbox(photos, i);
      strip.append(button);
      const thumb = button.cloneNode(true);
      thumb.onclick = () => {
        selected = i;
        openLightbox(photos, i);
      };
      grid.append(thumb);
    });
    const index = () => Math.round(strip.scrollLeft / strip.clientWidth);
    function step(direction) {
      const next = (index() + direction + photos.length) % photos.length;
      strip.scrollLeft = next * strip.clientWidth;
    }
    counter.textContent = countLabel(0, photos.length);
    strip.onscroll = () => {
      const label = countLabel(Math.max(0, Math.min(index(), photos.length - 1)), photos.length);
      if (counter.textContent !== label) counter.textContent = label;
    };
    document.getElementById("photoPrev").onclick = () => step(-1);
    document.getElementById("photoNext").onclick = () => step(1);
  }

  function openLightbox(list, idx) {
    currentLightboxList = Array.isArray(list) && list.length ? list : DATA.photos.gallery;
    currentPhotoIdx = Math.max(0, Math.min(idx || 0, currentLightboxList.length - 1));
    updateLightbox();
    openModal(document.getElementById("lightbox"));
  }

  function closeLightbox() {
    closeModal(document.getElementById("lightbox"));
    if (currentLightboxList === DATA.photos.gallery) {
      const strip = document.getElementById("filmstrip");
      if (!strip.hidden) strip.scrollTo({left:currentPhotoIdx * strip.clientWidth, behavior:"instant"});
    }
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

  function formToken() {
    return Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2,"0")).join("");
  }

  // Re-encode in the browser to strip location metadata before sharing.
  async function photoSizes(file) {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.src = url;
    const canvas = document.createElement("canvas");
    function jpeg(edge, byteLimit) {
      const ratio = Math.min(1, edge / Math.max(img.naturalWidth, img.naturalHeight));
      canvas.width = Math.max(1, Math.round(ratio * img.naturalWidth));
      canvas.height = Math.max(1, Math.round(ratio * img.naturalHeight));
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(img,0,0,canvas.width,canvas.height);
      for (const quality of [.88,.78,.66,.52,.39,.25]) {
        const data = canvas.toDataURL("image/jpeg",quality);
        if (data.startsWith("data:image/jpeg;base64,") && data.length * .75 <= byteLimit) return data;
      }
      throw new Error("Image too large");
    }
    try {
      await img.decode();
      return { image:jpeg(1600,1500000), thumb:jpeg(300,50000) };
    } finally {
      canvas.width = canvas.height = 0;
      URL.revokeObjectURL(url);
    }
  }

  function initGuestPhotoUpload() {
    const grid = document.getElementById("guestPhotoGrid");
    const status = document.getElementById("guestPhotoStatus");
    const input = document.getElementById("guestPhotoInput");
    const nameInput = document.getElementById("guestPhotoName");
    const choose = document.getElementById("guestPhotoPickBtn");
    const more = document.getElementById("guestMore");
    const reload = document.getElementById("guestReload");
    const dialog = document.getElementById("guestPreview");
    const photo = dialog.querySelector("img");
    const caption = dialog.querySelector("figcaption");
    const del = document.getElementById("guestDelete");
    const key = id => "weddingPhotoOwner_" + id;
    let selected, busy = false, generation = 0;
    const tokens = new Map();
    function owner(id) {
      try { return tokens.get(id) || localStorage.getItem(key(id)); }
      catch { return tokens.get(id); }
    }
    dialog.querySelector(".modal-close").onclick = () => dialog.close();
    dialog.onclose = () => {
      selected = null;
      photo.removeAttribute("src");
      setBackgroundLocked(false);
    };
    async function preview(item) {
      selected = item;
      photo.src = item.thumb;
      caption.textContent = "사진을 불러오고 있어요.";
      del.hidden = !owner(item.id);
      del.disabled = false;
      dialog.showModal();
      setBackgroundLocked(true);
      try {
        const {image} = await window.weddingRequest({action:"photo",id:item.id});
        if (!image?.startsWith("data:image/jpeg;base64,")) throw new Error();
        if (selected !== item) return;
        photo.src = image;
        caption.textContent = item.name;
      } catch {
        if (selected === item) caption.textContent = "큰 사진을 불러오지 못했어요.";
      }
    }
    del.onclick = async () => {
      const item = selected, secret = owner(item.id);
      if (!secret || !confirm("공유 앨범에서 이 사진을 삭제할까요?")) return;
      del.disabled = true;
      try {
        const result = await window.weddingRequest({action:"removePhoto",id:item.id,secret});
        if (!result.ok) throw new Error();
        tokens.delete(item.id);
        try { localStorage.removeItem(key(item.id)); } catch {}
        if (selected === item) dialog.close();
        load();
      } catch {
        if (selected === item) {
          caption.textContent = "삭제되지 않았어요. 다시 시도해 주세요.";
          del.disabled = false;
        }
      }
    };
    function tile(item) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "guest-photo-tile";
      const img = new Image();
      img.src = item.thumb;
      img.alt = (item.name || "하객") + " 님의 사진 크게 보기";
      btn.append(img);
      btn.onclick = () => preview(item);
      return btn;
    }
    async function load(append=false) {
      if (busy) return;
      const current = ++generation;
      more.disabled = reload.disabled = true;
      status.textContent = "사진을 불러오고 있어요.";
      try {
        const result = await window.weddingRequest({action:"photos",offset:append ? grid.childElementCount : 0});
        if (generation !== current) return;
        const tiles = result.photos.map(tile);
        if (append) grid.append(...tiles);
        else grid.replaceChildren(...tiles);
        more.hidden = !result.more;
        status.textContent = grid.childElementCount ? "" : "첫 사진을 남겨 주세요.";
      } catch {
        if (generation === current) status.textContent = "앨범을 불러오지 못했어요. 새로고침해 주세요.";
      } finally {
        if (generation === current) more.disabled = reload.disabled = false;
      }
    }
    reload.onclick = () => load();
    more.onclick = () => load(true);
    choose.onclick = () => input.click();
    input.onchange = async () => {
      const files = Array.from(input.files);
      input.value = "";
      if (!files.length || busy || !confirm("선택한 사진 " + files.length + "장을 청첩장을 보는 모든 분께 공개할까요?")) return;
      generation++;
      busy = reload.disabled = more.disabled = choose.disabled = nameInput.disabled = true;
      let saved = 0;
      const failed = [];
      for (const [i,file] of files.entries()) {
        status.textContent = "사진을 올리는 중입니다. " + (i+1) + " / " + files.length;
        const id = formToken(), secret = formToken();
        try {
          const sizes = await photoSizes(file);
          tokens.set(id,secret);
          try { localStorage.setItem(key(id),secret); } catch {}
          const result = await window.weddingRequest({action:"upload",id,secret,name:nameInput.value.trim(),...sizes});
          if (!result.ok) throw new Error();
          saved++;
        } catch { failed.push(i+1); }
      }
      busy = reload.disabled = more.disabled = choose.disabled = nameInput.disabled = false;
      document.getElementById("guestUploadResult").textContent = failed.length
        ? failed.join(", ") + "번째 사진의 등록을 확인하지 못했어요. 앨범을 확인해 주세요."
        : saved + "장을 공유했어요.";
      await load();
    };
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) load();
      },{rootMargin:"40% 0px"}).observe(grid);
    } else load();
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
      trigger.setAttribute("aria-expanded", "false");
      trigger.addEventListener("click", () => {
        trigger.setAttribute("aria-expanded", String(item.classList.toggle("open")));
      });

      const panel = document.createElement("div");
      panel.className = "accordion-panel";
      if (DATA.accounts.notice) {
        const notice = document.createElement("p");
        notice.className = "account-note";
        notice.textContent = DATA.accounts.notice;
        panel.appendChild(notice);
      }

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
        if (!acc.bank.includes("예시")) actions.appendChild(copyBtn);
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

      // Modern browsers contain sheet overscroll natively, even during a quick reversal.
      if (window.CSS?.supports("overscroll-behavior-y", "contain")) return;
      // Prevent background iOS Safari scroll bleed on older devices.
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
        sheetTouchStartY = e.touches[0].clientY;
        const atTop = sheet.scrollTop <= 0 && dy > 0;
        const atBottom = sheet.scrollTop + sheet.clientHeight >= sheet.scrollHeight - 1 && dy < 0;
        if (atTop || atBottom) {
          e.preventDefault();
        }
      }, { passive: false });
    });



    const rsvpModal = document.getElementById("rsvpModal");
    const form = document.getElementById("rsvpForm");
    const charter = document.getElementById("rsvpCharterCheck");
    const phone = document.getElementById("rsvpPhone");
    const count = document.getElementById("rsvpCount");
    const custom = document.getElementById("rsvpCountCustom");
    const submit = form.querySelector("button[type=submit]");
    const reopen = document.getElementById("openRsvpBtn");
    const sentKey = "weddingRsvpDelivered_20270327";
    let opened = false, pending;
    function show() {
      opened = true;
      openModal(rsvpModal);
      rsvpModal.querySelector(".modal-sheet").scrollTop = 0;
      rsvpModal.querySelector(".modal-close").focus({preventScroll:true});
    }
    reopen.onclick = show;
    window.addEventListener("coverready", () => {
      try { if (localStorage.getItem(sentKey)) return; } catch {}
      // Let the cover stand on its own before the invitation sheet enters.
      setTimeout(() => {
        if (opened || scrollY > innerHeight / 3) return;
        if (!document.querySelector(".modal-backdrop.open,.lightbox.open,dialog[open]")) show();
      }, 1200);
    }, {once:true});
    rsvpModal.onkeydown = event => {
      if (event.key === "Escape") closeModal(rsvpModal);
    };
    const seats = document.getElementById("rsvpCharterSeats");
    const departure = document.getElementById("rsvpDeparture");
    const partySize = () => count.value === "기타" ? custom.valueAsNumber : parseInt(count.value,10);
    function sync() {
      custom.disabled = count.value !== "기타";
      custom.required = !custom.disabled;
      document.getElementById("rsvpCountCustomWrap").hidden = custom.disabled;
      phone.disabled = seats.disabled = departure.disabled = !charter.checked;
      phone.required = seats.required = charter.checked;
      document.getElementById("charterSeatsWrap").hidden = !charter.checked;
      const size = partySize();
      if (!charter.checked || !Number.isInteger(size) || size < 1 || size > 30) {
        seats.replaceChildren();
      } else if (seats.options.length !== size + 1) {
        const selected = seats.value;
        seats.replaceChildren(new Option("선택해 주세요", ""));
        for (let n = 1; n <= size; n++) seats.add(new Option(n + "명", String(n)));
        seats.value = size === 1 ? "1" : Number(selected) <= size ? selected : "";
      }
    }
    form.onchange = sync;
    custom.oninput = sync;
    sync();
    form.onsubmit = async event => {
      event.preventDefault();
      if (submit.disabled) return;
      const bus = charter.checked;
      const payload = {
        side:form.elements.side.value, name:document.getElementById("rsvpName").value.trim(),
        attend:"참석", count:partySize(),
        // The existing private sheet requires a meal status even when no meal is requested.
        meal:"미정",
        charter:bus, phone:bus ? phone.value.replace(/[+\s()-]/g,"") : "",
        charterNote:bus ? [seats.value + "명", departure.value.trim()].filter(Boolean).join(" / ") : ""
      };
      if (!payload.name) return showToast("성함을 입력해 주세요.");
      if (bus && !/^\d{9,15}$/.test(payload.phone)) return showToast("연락처를 확인해 주세요.");
      const signature = JSON.stringify(payload);
      if (pending?.signature !== signature) pending = {id:formToken(),signature};
      for (const el of form.elements) el.disabled = true;
      submit.textContent = "전달 중…";
      try {
        const result = await window.weddingRequest({action:"rsvp",id:pending.id,...payload});
        if (!result.ok) throw new Error();
        try { localStorage.setItem(sentKey,"1"); } catch {}
        pending = null;
        form.reset();
        closeModal(rsvpModal);
        showToast(bus ? "참석 인원과 버스 신청을 전달했습니다." : "참석 인원을 전달했습니다.");
      } catch {
        showToast("접수를 확인하지 못했어요. 다시 시도해 주세요.");
      } finally {
        for (const el of form.elements) el.disabled = false;
        submit.textContent = "전달하기";
        sync();
      }
    };
  }

  /* ---------- 2-Stage 3:4 Silent Hero Intro Over Cover Photo ---------- */
  function initHeroVideoIntro() {
    const heroFrame = document.getElementById("heroFrame");
    const envelopeVideo = document.getElementById("heroEnvelopeVideo");
    const bloomVideo = document.getElementById("heroBloomVideo");
    const stage = document.getElementById("introStage");
    const introCfg = DATA.heroIntro || {};
    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function signalCover() {
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content","#ffffff");
      document.body.classList.remove("intro-running");
      requestAnimationFrame(() => window.dispatchEvent(new Event("coverready")));
    }

    if (location.hash || scrollY > 4 || !stage || !heroFrame || !envelopeVideo || !bloomVideo || !introCfg.envelopeVideoUrl || !introCfg.bloomVideoUrl || reducedMotion) {
      if (stage) stage.hidden = true;
      envelopeVideo?.removeAttribute("autoplay");
      envelopeVideo?.pause();
      envelopeVideo?.classList.add("is-hidden");
      bloomVideo?.classList.add("is-hidden");
      signalCover();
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

    stage.classList.add("immersive");
    document.body.classList.add("intro-running");

    // "playing-envelope" | "animated-print" | "waiting-tap" | "playing-bloom" | "done"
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

    const scene = stage.querySelector(".intro-scene");
    // Inner photo edges in the 834 × 1112 final envelope frame, excluding the paper.
    function placePrint() {
      const {width, height, top, left} = envelopeVideo.getBoundingClientRect();
      const bounds = scene.getBoundingClientRect();
      const fit = getComputedStyle(envelopeVideo).objectFit === "contain" ? Math.min : Math.max;
      const scale = fit(width / 834, height / 1112);
      Object.assign(bloomVideo.style, {
        left: (left - bounds.left + width / 2 - 287.5 * scale) + "px",
        top: (top - bounds.top + height / 2 - 378 * scale) + "px",
        width: (551 * scale) + "px",
        height: (731 * scale) + "px"
      });
    }
    const observer = new ResizeObserver(placePrint);
    observer.observe(scene);
    observer.observe(envelopeVideo);

    function finishIntro() {
      if (settled) return;
      observer.disconnect();
      settled = true;
      phase = "done";
      clearWatchdog();
      detachListeners();
      stopWaiting();

      document.removeEventListener("keydown", skipWithEscape);

      stage.hidden = true;
      bloomVideo.classList.remove("visible");
      envelopeVideo.pause();
      bloomVideo.pause();
      signalCover();
    }

    function cleanupToHero() {
      if (settled) return;
      phase = "landing";
      clearWatchdog();
      observer.disconnect();
      const print = bloomVideo.getBoundingClientRect();
      const cover = heroFrame.getBoundingClientRect();
      const origin = scene.getBoundingClientRect();
      if (!scene.animate || !print.width || !print.height) return finishIntro();
      // Carry the paper and the photo together until only the cover remains.
      const sx = cover.width / print.width, sy = cover.height / print.height;
      const x = cover.left - origin.left - (print.left - origin.left) * sx;
      const y = cover.top - origin.top - (print.top - origin.top) * sy;
      stage.classList.add("landing");
      const move = scene.animate([
        {transform:"none"},
        {transform:"translate("+x+"px,"+y+"px) scale("+sx+","+sy+")"}
      ], {duration:1050, easing:"cubic-bezier(.4,0,.16,1)",fill:"forwards"});
      move.onfinish = () => {
        if (settled) return;
        stage.animate([{opacity:1},{opacity:0}],{duration:420,fill:"forwards"}).onfinish = finishIntro;
      };
    }

    function fallbackToHero() {
      if (!settled) finishIntro();
    }
    function skipWithEscape(e) {
      if (e.key === "Escape" && (phase === "waiting-tap" || phase === "playing-bloom")) fallbackToHero();
    }
    document.addEventListener("keydown", skipWithEscape);

    // Blend the paused opening frame into the print before the tap cue appears.
    function preparePrint() {
      if (phase !== "waiting-tap" || bloomVideo.readyState < 2) return;
      placePrint();
      bloomVideo.classList.add("visible");
    }
    bloomVideo.addEventListener("loadeddata", preparePrint);

    function startBloom() {
      if (phase !== "waiting-tap" || settled) return;
      if (bloomVideo.error) return fallbackToHero();
      phase = "playing-bloom";
      stopWaiting();
      detachListeners();
      preloadBloom();
      loadWatchdog = setTimeout(fallbackToHero, 12000);
      function firstFrame() {
        if (settled || phase !== "playing-bloom") return;
        clearWatchdog();
        placePrint();
        bloomVideo.classList.add("visible");
      }
      if (bloomVideo.requestVideoFrameCallback) {
        bloomVideo.requestVideoFrameCallback(firstFrame);
      } else {
        bloomVideo.addEventListener("playing", firstFrame, {once:true});
      }
      bloomVideo.play().catch(fallbackToHero);
    }

    let pointerBeganBeforeEnd = false;
    heroFrame.addEventListener("pointerdown", () => {
      pointerBeganBeforeEnd = phase !== "waiting-tap";
    });
    function handleIntroTap(e) {
      if (settled) return;
      const target = e.target;
      if (target && (target.closest("#bgmToggleBtn") || target.closest(".modal-backdrop") || target.closest(".lightbox"))) {
        return;
      }
      if (target && !target.closest("#heroFrame") && target.closest("a, button, input, textarea, select, summary, label")) {
        return;
      }

      if (phase === "waiting-tap" && (e.detail === 0 || !pointerBeganBeforeEnd)) {
        startBloom();
      }
    }

    // Keep the same envelope sequence when inline video cannot start.
    function showAnimatedPrint() {
      if (settled || phase !== "playing-envelope") return;
      phase = "animated-print";
      clearWatchdog();
      envelopeVideo.removeAttribute("autoplay");
      envelopeVideo.pause();
      const print = new Image();
      print.alt = "";
      print.className = "hero-intro-video is-envelope";
      print.style.objectPosition = "center";
      print.onload = () => {
        if (settled || phase !== "animated-print") return;
        clearWatchdog();
        envelopeVideo.after(print);
        envelopeVideo.style.visibility = "hidden";
        preloadBloom();
        loadWatchdog = setTimeout(waitForBloomTap, 3250);
      };
      print.onerror = fallbackToHero;
      loadWatchdog = setTimeout(fallbackToHero, 12000);
      print.src = "assets/videos/envelope-once.webp";
    }
    envelopeVideo.addEventListener("error", showAnimatedPrint);
    bloomVideo.addEventListener("error", () => {
      if (phase === "playing-bloom") fallbackToHero();
    });
    // Avoid trapping visitors in an unusable player on a stalled connection.
    for (const video of [envelopeVideo,bloomVideo]) {
      video.addEventListener("waiting", () => {
        if (video.paused || video.ended || settled || phase === "animated-print") return;
        clearWatchdog();
        loadWatchdog = setTimeout(video === envelopeVideo && !video.currentTime ? showAnimatedPrint : fallbackToHero, 12000);
      });
      video.addEventListener("playing", () => {
        if (video === envelopeVideo && phase === "animated-print") return video.pause();
        clearWatchdog();
        if (video === envelopeVideo) preloadBloom();
      });
    }


    function awaitGesture() {
      heroFrame.classList.add("intro-interactive");
      heroFrame.setAttribute("role","button");
      heroFrame.tabIndex = 0;
      heroFrame.setAttribute("aria-label", stage.querySelector(".touch-invite span").textContent);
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

    function waitForBloomTap() {
      if (settled || !["playing-envelope","animated-print"].includes(phase)) return;
      clearWatchdog();
      phase = "waiting-tap";
      preparePrint();
      awaitGesture();
    }
    envelopeVideo.addEventListener("ended", () => {
      if (phase === "playing-envelope") waitForBloomTap();
    });

    bloomVideo.addEventListener("ended", () => {
      cleanupToHero();
    });

    document.addEventListener("click", handleIntroTap);

    if (envelopeVideo.ended) {
      preloadBloom();
      waitForBloomTap();
    } else if (envelopeVideo.error) {
      showAnimatedPrint();
    } else if (!envelopeVideo.paused) {
      if (!envelopeVideo.currentTime) loadWatchdog = setTimeout(showAnimatedPrint, 10000);
      preloadBloom();
    } else {
      loadWatchdog = setTimeout(showAnimatedPrint, 10000);
      envelopeVideo.play().catch(() => {
        if (envelopeVideo.paused && !envelopeVideo.ended) showAnimatedPrint();
      });
    }
  }

  window.weddingRequest = async function(payload) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 45000);
    try {
      const res = await fetch(DATA.guestbookUrl, {
        method:payload ? "POST" : "GET", credentials:"omit", referrerPolicy:"no-referrer",
        cache:"no-store", signal:controller.signal, body:payload ? JSON.stringify(payload) : undefined
      });
      if (!res.ok) throw new Error("offline");
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      return result;
    } finally { clearTimeout(timeout); }
  };

  function initGuestbook() {
    const form = document.getElementById("guestbookForm");
    const submit = form.querySelector("button");
    const list = document.getElementById("letterList");
    const prev = document.getElementById("letterPrev");
    const next = document.getElementById("letterNext");
    const retry = document.getElementById("letterRetry");
    const keys = new Map();
    const key = id => "letterOwner_" + id;
    function owner(id) {
      try { return keys.get(id) || localStorage.getItem(key(id)); }
      catch { return keys.get(id); }
    }
    let entries = [], page = 0, revision = 0, visible = false, loading = false, busy = false, pending;
    function render() {
      const pages = Math.ceil(entries.length/3);
      page = Math.min(page, Math.max(0,pages-1));
      prev.parentElement.hidden = pages < 2;
      document.getElementById("letterCount").textContent = countLabel(page, pages);
      list.replaceChildren();
      if (!entries.length) list.textContent = "두 사람에게 첫 축하 글을 남겨 주세요.";
      for (const row of entries.slice(page*3,page*3+3)) {
        const article = document.createElement("article");
        const by = document.createElement("strong");
        by.textContent = row.name;
        const message = document.createElement("p");
        message.textContent = row.message;
        article.append(by);
        const secret = owner(row.id);
        if (secret) {
          const del = document.createElement("button");
          del.type = "button";
          del.textContent = "삭제";
          del.setAttribute("aria-label", "내 축하 글 삭제");
          del.onclick = async () => {
            if (busy || !confirm("작성한 축하 글을 삭제할까요?")) return;
            revision++;
            busy = del.disabled = true;
            try {
              const r = await window.weddingRequest({action:"removeLetter",id:row.id,secret});
              if (!r.ok) throw new Error();
              keys.delete(row.id);
              try { localStorage.removeItem(key(row.id)); } catch {}
              entries = entries.filter(x => x.id !== row.id);
              render();
              showToast("축하 글을 삭제했습니다.");
            } catch { showToast("삭제하지 못했어요. 다시 시도해 주세요."); }
            finally { busy = del.disabled = false; }
          };
          article.append(del);
        }
        article.append(message);
        list.append(article);
      }
    }
    prev.onclick = () => { page = (page || Math.ceil(entries.length/3))-1; render(); };
    next.onclick = () => { page = (page+1)%Math.ceil(entries.length/3); render(); };
    async function refresh() {
      if (loading || busy || document.hidden) return;
      loading = true;
      const start = revision;
      try {
        const result = await window.weddingRequest();
        if (start !== revision) return;
        if (!Array.isArray(result.entries)) throw new Error();
        const current = page && entries[page*3]?.id;
        const changed = JSON.stringify(entries) !== JSON.stringify(result.entries);
        entries = result.entries;
        page = Math.max(0,Math.floor(entries.findIndex(x => x.id === current)/3));
        retry.hidden = true;
        if (changed || !entries.length) render();
      } catch {
        if (!entries.length) list.textContent = "축하 글을 불러오지 못했어요.";
        retry.hidden = false;
      } finally { loading = false; }
    }
    retry.onclick = refresh;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([record]) => {
        visible = record.isIntersecting;
        if (visible) refresh();
      }, {rootMargin:"60% 0px"}).observe(list);
    } else { visible = true; refresh(); }
    setInterval(() => { if (visible) refresh(); },30000);
    document.addEventListener("visibilitychange", () => { if (visible) refresh(); });
    form.onsubmit = async event => {
      event.preventDefault();
      if (busy) return;
      const name = document.getElementById("gbName").value.trim();
      const message = document.getElementById("gbMessage").value.trim();
      if (!name || !message) return showToast("이름과 축하 글을 입력해 주세요.");
      if (/https?:\/\/|www\./i.test(name+message)) return showToast("링크를 빼고 작성해 주세요.");
      if (pending?.name !== name || pending?.message !== message) {
        pending = {action:"letter",id:formToken(),secret:formToken(),name,message};
        keys.set(pending.id,pending.secret);
        try { localStorage.setItem(key(pending.id),pending.secret); } catch {}
      }
      revision++;
      busy = true;
      for (const control of form.elements) control.disabled = true;
      submit.textContent = "등록 중…";
      try {
        const {entry} = await window.weddingRequest(pending);
        if (entry?.id !== pending.id) throw new Error();
        entries = [entry,...entries.filter(x => x.id !== entry.id)];
        page = 0;
        pending = null;
        retry.hidden = true;
        render();
        form.reset();
        showToast("축하 글을 등록했습니다.");
      } catch { showToast("등록을 확인하지 못했어요. 다시 시도해 주세요."); }
      finally {
        for (const control of form.elements) control.disabled = false;
        submit.textContent = "축하 글 남기기";
        busy = false;
      }
    };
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
      if (label) label.textContent = playing ? DATA.bgmTitle : "BGM";
      btn.setAttribute("aria-label", DATA.bgmTitle + (playing ? " 일시 정지" : " 재생"));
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
    const protectedSelector = "#heroPhoto, .filmstrip img, .album-grid img, .closing-photo img, #bridgePhoto, #interludePhoto, #lightboxImg";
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

  /* ---------- Boot ---------- */
  populateContent();
  renderCalendar();
  initCalendarActions();
  startCountdown();
  initGalleryControls();
  initGuestPhotoUpload();
  initLightbox();
  initPhotoProtection();
  renderAccounts();
  initModals();
  initGuestbook();
  initBgmPlayer();
  initSharingAndButtons();
  // Let the browser finish its gesture before settling a nearby section edge.
  function initPageRest() {
    const mobile = matchMedia("(max-width:600px) and (orientation:portrait) and (prefers-reduced-motion:no-preference)");
    let timer, frame, touching = false, moved = false;
    const cancel = () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      frame = 0;
      moved = false;
    };
    const blocked = () => touching || !mobile.matches || document.body.matches(".intro-running,.scroll-locked") ||
      document.querySelector("dialog[open],input:focus,textarea:focus,select:focus") || window.visualViewport?.scale > 1;
    function rest() {
      if (!moved || blocked()) return;
      moved = false;
      let delta = Infinity;
      for (const section of document.querySelectorAll("main > *")) {
        const top = section.getBoundingClientRect().top;
        if (Math.abs(top) < Math.abs(delta)) delta = top;
      }
      if (Math.abs(delta) < 2 || Math.abs(delta) > Math.min(36,innerHeight*.045)) return;
      const y = scrollY, start = performance.now();
      let last = y;
      function tick(now) {
        if (blocked() || Math.abs(scrollY-last)>1) return cancel();
        const t = Math.min(1,Math.max(0,(now-start)/165));
        window.scrollTo(0,y+delta*(1-(1-t)**3));
        last = scrollY;
        frame = t < 1 ? requestAnimationFrame(tick) : 0;
      }
      frame = requestAnimationFrame(tick);
    }
    const schedule = () => {clearTimeout(timer); timer = setTimeout(rest, 110)};
    for (const name of ["pointerdown","keydown","wheel","resize"]) window.addEventListener(name,cancel,{passive:true});
    window.addEventListener("touchstart",()=>{cancel();touching=true},{passive:true});
    for (const name of ["touchend","touchcancel"]) window.addEventListener(name,e=>{
      touching = e.touches.length > 0;
      if (!touching && moved) schedule();
    },{passive:true});
    window.addEventListener("scroll",()=>{
      if (frame || !mobile.matches) return;
      moved = true;
      clearTimeout(timer);
      if (!touching && !("onscrollend" in document)) schedule();
    },{passive:true});
    document.addEventListener("scrollend",schedule);
  }
  initPageRest();
  initHeroVideoIntro();
})();
