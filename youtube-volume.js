(() => {
  const defaults = {
    youtubeVolumeEnabled: true,
    youtubeVolumeStep: 5,
    youtubeFloatEnabled: true,
    youtubeFloatPosition: "bottom-right",
    youtubeFloatWidth: 360,
    language: "vi"
  };
  let settings = { ...defaults, youtubeVolumeEnabled: false, youtubeFloatEnabled: false };
  let indicator;
  let hideIndicator;
  let floating;
  let seekDrag;
  let dismissed = false;
  let frame;
  let watchKey;
  const floatClass = "dev-workbench-youtube-float";
  const floatProperties = ["width", "height", "scale", "left", "top"];

  function clearSeekDrag() {
    if (!seekDrag) return;
    const { bar, pointerId, marker } = seekDrag;
    seekDrag = null;
    marker.remove();
    if (bar.hasPointerCapture(pointerId)) bar.releasePointerCapture(pointerId);
  }

  function getFloatingSeekBar(target) {
    const container = target.closest?.(".ytp-progress-bar-container");
    if (!container || !floating?.player.contains(container)) return null;
    return container.querySelector(".ytp-progress-bar");
  }

  function getSeekFraction(bar, clientX) {
    const rect = bar.getBoundingClientRect();
    if (!rect.width) return null;
    return Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
  }

  function seekFloatingVideo(video, fraction) {
    const ranges = video.seekable;
    if (!ranges.length) return;
    const start = ranges.start(0);
    const end = ranges.end(ranges.length - 1);
    if (end > start) video.currentTime = start + (end - start) * fraction;
  }

  function restorePlayer() {
    if (!floating) return;
    clearSeekDrag();
    const { player, anchor, close, ownsPopover } = floating;
    floating = null;
    if (ownsPopover) {
      if (player.matches(":popover-open")) player.hidePopover();
      player.removeAttribute("popover");
    }
    player.classList.remove(floatClass);
    for (const property of floatProperties) player.style.removeProperty(`--dw-youtube-float-${property}`);
    close.remove();
    anchor.remove();
  }

  function floatPlayer(player, video, rect) {
    const anchor = document.createElement("div");
    anchor.setAttribute("aria-hidden", "true");
    anchor.className = "dev-workbench-youtube-float-anchor";
    const style = getComputedStyle(player);
    const position = style.position;
    Object.assign(anchor.style, {
      width: `${rect.width}px`,
      height: `${rect.height}px`,
      margin: style.margin,
      position,
      top: position === "absolute" ? `${player.offsetTop - parseFloat(style.marginTop)}px` : style.top,
      left: position === "absolute" ? `${player.offsetLeft - parseFloat(style.marginLeft)}px` : style.left
    });
    player.before(anchor);

    const close = document.createElement("button");
    close.type = "button";
    close.className = "dev-workbench-youtube-float-close";
    close.addEventListener("click", event => {
      event.stopPropagation();
      dismissed = true;
      restorePlayer();
    });
    player.append(close);
    const ownsPopover = typeof player.showPopover === "function" && !player.hasAttribute("popover");
    floating = { player, video, anchor, close, ownsPopover, width: rect.width, height: rect.height };
    player.classList.add(floatClass);
    if (ownsPopover) {
      // Keep YouTube's DOM and video intact while escaping ancestor clipping and stacking.
      player.setAttribute("popover", "manual");
      player.showPopover();
    }
  }

  function updateFloatingPlayer() {
    const currentKey = location.pathname === "/watch" ? new URLSearchParams(location.search).get("v") : null;
    if (watchKey !== currentKey) {
      restorePlayer();
      dismissed = false;
      watchKey = currentKey;
    }

    const player = currentKey ? document.querySelector("#movie_player") : null;
    const video = player?.querySelector("video.html5-main-video");
    if (floating && (floating.player !== player || floating.video !== video || !floating.anchor.isConnected)) {
      restorePlayer();
    }
    if (!settings.youtubeFloatEnabled || !video || document.fullscreenElement ||
        document.pictureInPictureElement || player.classList.contains("ytp-player-minimized")) {
      restorePlayer();
      return;
    }

    const masthead = document.querySelector("#masthead-container");
    const top = Math.max(0, Math.min(80, masthead?.getBoundingClientRect().bottom ?? 0));
    const rect = (floating?.anchor ?? player).getBoundingClientRect();
    if (!rect.width || !rect.height || rect.bottom > top) {
      dismissed = false;
      restorePlayer();
      return;
    }
    if (dismissed || video.ended || (!floating && video.paused)) {
      if (video.ended) restorePlayer();
      return;
    }
    if (!floating) floatPlayer(player, video, rect);

    const { width, height, close } = floating;
    const viewportWidth = document.documentElement.clientWidth;
    const viewportHeight = document.documentElement.clientHeight;
    const desiredWidth = Math.max(240, Math.min(960, Number(settings.youtubeFloatWidth) || 360));
    const scale = Math.min(desiredWidth / width, (viewportWidth - 24) / width,
      (viewportHeight - top - 24) / height);
    if (scale <= 0) {
      restorePlayer();
      return;
    }
    const position = settings.youtubeFloatPosition;
    const left = position === "top-left" || position === "bottom-left";
    const atTop = position === "top-left" || position === "top-right";
    const values = {
      width: `${width}px`,
      height: `${height}px`,
      scale,
      left: `${left ? 12 : viewportWidth - width * scale - 12}px`,
      top: `${atTop ? top + 12 : viewportHeight - height * scale - 12}px`
    };
    for (const property of floatProperties) {
      player.style.setProperty(`--dw-youtube-float-${property}`, values[property]);
    }
    const label = settings.language === "en" ? "Close floating player" : "Đóng trình phát nổi";
    close.title = label;
    close.setAttribute("aria-label", label);
  }

  function scheduleFloatUpdate() {
    if (frame !== undefined || (!settings.youtubeFloatEnabled && !floating)) return;
    frame = requestAnimationFrame(() => {
      frame = undefined;
      updateFloatingPlayer();
    });
  }

  document.addEventListener("pointerdown", event => {
    if (event.button !== 0 || !event.isPrimary || seekDrag || !floating?.video.seekable.length) return;
    const bar = getFloatingSeekBar(event.target);
    if (!bar) return;
    const fraction = getSeekFraction(bar, event.clientX);
    if (fraction === null) return;

    event.preventDefault();
    event.stopPropagation();
    const marker = document.createElement("span");
    marker.className = "dev-workbench-youtube-seek-marker";
    marker.setAttribute("aria-hidden", "true");
    marker.style.left = `${fraction * 100}%`;
    bar.append(marker);
    seekDrag = { bar, marker, pointerId: event.pointerId };
    if (bar.tabIndex >= 0) bar.focus({ preventScroll: true });
    bar.setPointerCapture(event.pointerId);
  }, true);

  document.addEventListener("pointermove", event => {
    if (event.pointerId !== seekDrag?.pointerId) return;
    const { bar, marker } = seekDrag;
    const fraction = getSeekFraction(bar, event.clientX);
    if (fraction !== null) marker.style.left = `${fraction * 100}%`;
    event.stopPropagation();
  }, true);

  document.addEventListener("pointerup", event => {
    if (event.pointerId !== seekDrag?.pointerId) return;
    const fraction = getSeekFraction(seekDrag.bar, event.clientX);
    clearSeekDrag();
    event.stopPropagation();
    if (floating && fraction !== null) seekFloatingVideo(floating.video, fraction);
  }, true);

  for (const type of ["pointercancel", "lostpointercapture"]) {
    document.addEventListener(type, event => {
      if (event.pointerId === seekDrag?.pointerId) clearSeekDrag();
    }, true);
  }

  document.addEventListener("click", event => {
    // A pointer gesture handled above still emits a click. Leave keyboard activation to YouTube.
    if (event.detail && getFloatingSeekBar(event.target) && floating.video.seekable.length) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);

  function showVolume(player, percent) {
    if (!indicator) {
      indicator = document.createElement("div");
      indicator.className = "dev-workbench-youtube-volume";
      indicator.setAttribute("role", "status");
    }
    if (indicator.parentElement !== player) player.append(indicator);
    indicator.textContent = `${percent}%`;
    indicator.hidden = false;
    clearTimeout(hideIndicator);
    hideIndicator = setTimeout(() => { indicator.hidden = true; }, 1200);
  }

  chrome.storage.local.get(defaults).then(values => {
    settings = values;
    scheduleFloatUpdate();
  }).catch(() => {});

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;
    for (const key of Object.keys(defaults)) {
      if (changes[key]) settings[key] = changes[key].newValue ?? defaults[key];
    }
    scheduleFloatUpdate();
  });

  window.addEventListener("scroll", scheduleFloatUpdate, { passive: true });
  window.addEventListener("resize", scheduleFloatUpdate);
  document.addEventListener("yt-navigate-start", restorePlayer);
  document.addEventListener("yt-navigate-finish", scheduleFloatUpdate);
  for (const type of ["playing", "ended", "fullscreenchange", "enterpictureinpicture", "leavepictureinpicture"]) {
    document.addEventListener(type, scheduleFloatUpdate, true);
  }

  document.addEventListener("wheel", event => {
    if (!settings.youtubeVolumeEnabled || location.pathname !== "/watch" ||
        !event.cancelable || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey ||
        Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;

    const player = event.target.closest?.("#movie_player");
    const video = player?.querySelector("video.html5-main-video");
    if (!video) return;

    event.preventDefault();
    const direction = event.deltaY < 0 ? 1 : -1;
    const current = video.muted ? 0 : video.volume * 100;
    const next = Math.min(100, Math.max(0, Math.round(current + direction * settings.youtubeVolumeStep)));
    if (!video.muted || next > 0) {
      const useFallback = player.dispatchEvent(new CustomEvent("dev-workbench:set-youtube-volume", {
        bubbles: true,
        cancelable: true,
        detail: next
      }));
      if (useFallback) {
        video.volume = next / 100;
        if (video.muted) video.muted = false;
      }
    }
    showVolume(player, next);
  }, { passive: false });
})();
