(function () {
  const data = Array.isArray(window.PROTAGONISTS) ? window.PROTAGONISTS : [];
  const track = document.getElementById("track");
  const viewport = document.getElementById("viewport");
  const dotsContainer = document.getElementById("dots");
  const counter = document.getElementById("counter");
  const progressBar = document.getElementById("progressBar");
  const prevBtn = document.querySelector(".nav.prev");
  const nextBtn = document.querySelector(".nav.next");

  if (!track || !viewport || !dotsContainer || !counter || !prevBtn || !nextBtn || data.length === 0) {
    return;
  }

  let current = 0;
  let isDragging = false;
  let dragStartX = 0;
  let dragDeltaX = 0;

  const buildElement = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (typeof text === "string") node.textContent = text;
    return node;
  };

  const getSlideWidth = () => {
    const firstSlide = track.querySelector(".slide");
    if (!firstSlide) return 246;
    const style = window.getComputedStyle(track);
    const gap = Number.parseFloat(style.gap || "0") || 0;
    return firstSlide.getBoundingClientRect().width + gap;
  };

  const getLayoutMetrics = () => {
    const slideWidth = getSlideWidth();
    const viewportWidth = viewport.getBoundingClientRect().width;
    const style = window.getComputedStyle(track);
    const gap = Number.parseFloat(style.gap || "0") || 0;
    const totalWidth = data.length * slideWidth - gap;
    const maxOffset = Math.max(0, totalWidth - viewportWidth);
    return { slideWidth, maxOffset };
  };

  const getOffsetForIndex = (index) => {
    const { slideWidth, maxOffset } = getLayoutMetrics();
    const rawOffset = index * slideWidth;
    return Math.max(0, Math.min(rawOffset, maxOffset));
  };

  const emitHeight = () => {
    const height = 460;
    window.parent.postMessage(
      {
        type: "hoiby-carousel-resize",
        height
      },
      "*"
    );
  };

  const createAvatar = (entry) => {
    const avatar = buildElement("div", "avatar");

    if (entry.imageUrl) {
      avatar.style.backgroundImage = `url("${entry.imageUrl}")`;
      avatar.setAttribute("role", "img");
      avatar.setAttribute("aria-label", `${entry.name} Bild`);
    } else {
      avatar.style.backgroundImage =
        "linear-gradient(145deg, rgba(38,89,255,0.35), rgba(7,24,77,0.6))";
      avatar.setAttribute("role", "img");
      avatar.setAttribute("aria-label", `${entry.name} Platzhalter`);
    }

    return avatar;
  };

  const createSlide = (entry, idx) => {
    const slide = buildElement("article", "slide");
    slide.setAttribute("aria-label", `Karte ${idx + 1}`);

    const card = buildElement("div", "card");
    const avatarWrap = buildElement("div", "avatar-wrap");
    const content = buildElement("div", "content");
    const tag = buildElement("span", "tag", entry.roleTag || "Tag Info");
    const nameRow = buildElement("h2", "name-row");
    const name = buildElement("span", "name", entry.name || "Unbekannt");
    const age = buildElement("span", "age", entry.age ? `(${entry.age})` : "");
    const description = buildElement("p", "description", entry.description || "");

    avatarWrap.appendChild(createAvatar(entry));
    avatarWrap.appendChild(tag);

    nameRow.appendChild(name);
    if (entry.age) nameRow.appendChild(age);

    content.appendChild(nameRow);
    content.appendChild(description);

    card.appendChild(avatarWrap);
    card.appendChild(content);
    slide.appendChild(card);

    return slide;
  };

  const createDots = () => {
    data.forEach((_, idx) => {
      const dot = buildElement("button", "dot");
      dot.type = "button";
      dot.setAttribute("aria-label", `Gehe zu Karte ${idx + 1}`);
      dot.addEventListener("click", () => goTo(idx));
      dotsContainer.appendChild(dot);
    });
  };

  const updateStatus = () => {
    const { maxOffset } = getLayoutMetrics();
    const offset = getOffsetForIndex(current);
    const isAtStart = offset <= 0.5;
    const isAtEnd = offset >= maxOffset - 0.5;
    const visualIndex = isAtEnd ? data.length - 1 : current;
    track.style.transform = `translateX(-${offset}px)`;

    counter.textContent = `${visualIndex + 1} / ${data.length}`;
    prevBtn.disabled = isAtStart;
    nextBtn.disabled = isAtEnd;

    if (progressBar) {
      const ratio = maxOffset <= 0 ? 1 : offset / maxOffset;
      const progress = Math.max(0, Math.min(1, ratio));
      progressBar.style.width = `${progress * 100}%`;
    }

    [...dotsContainer.children].forEach((dot, idx) => {
      dot.classList.toggle("active", idx === visualIndex);
    });

    emitHeight();
  };

  const goTo = (index) => {
    const safeIndex = Math.max(0, Math.min(index, data.length - 1));
    current = safeIndex;
    updateStatus();
  };

  const next = () => goTo(current + 1);
  const prev = () => goTo(current - 1);

  const onPointerDown = (event) => {
    isDragging = true;
    dragStartX = event.clientX;
    dragDeltaX = 0;
    track.style.transition = "none";
  };

  const onPointerMove = (event) => {
    if (!isDragging) return;
    dragDeltaX = event.clientX - dragStartX;
    const { maxOffset } = getLayoutMetrics();
    const offset = getOffsetForIndex(current);
    const nextOffset = Math.max(-36, Math.min(offset - dragDeltaX, maxOffset + 36));
    track.style.transform = `translateX(-${nextOffset}px)`;
  };

  const onPointerUp = () => {
    if (!isDragging) return;

    isDragging = false;
    track.style.transition = "";

    const threshold = getSlideWidth() * 0.2;
    if (dragDeltaX < -threshold) next();
    else if (dragDeltaX > threshold) prev();
    else updateStatus();
  };

  data.forEach((entry, idx) => {
    track.appendChild(createSlide(entry, idx));
  });

  createDots();

  prevBtn.addEventListener("click", prev);
  nextBtn.addEventListener("click", next);

  viewport.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerUp);

  window.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") next();
    if (event.key === "ArrowLeft") prev();
  });

  window.addEventListener("resize", updateStatus);

  updateStatus();
})();
