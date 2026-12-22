let middleResizeObserver=null;
let middleResizeHandler=null;
export function setupScrollInteractions(){
 if(middleResizeObserver){middleResizeObserver.disconnect();middleResizeObserver=null;}
 if(middleResizeHandler){window.removeEventListener("resize",middleResizeHandler);middleResizeHandler=null;}
 // Scroll stages: the title/content ratio is calculated from the Middle Area
// height remaining after the Layout Pill Button, so the component does not
// distort the established 2:3 title-to-content allocation.
const middle = document.querySelector(".middle-area");
const title = document.querySelector(".document-title-area");
const content = document.querySelector(".content-area");
const layoutPill = document.querySelector(".layout-pill-wrap");
if (middle && title && content) {
  const availableHeight = () => Math.max(0, middle.clientHeight - (layoutPill?.offsetHeight || 0));
  let expandedHeight = availableHeight() * 2 / 5;
  let minimumHeight = availableHeight() / 10;
  let titleHeight = expandedHeight;
  let lastTouchY = null;
  let touchVelocity = 0;
  let touchFrame = null;
  let wheelRemainder = 0;
  let wheelFrame = null;

  const applyTitleHeight = value => {
    titleHeight = Math.max(minimumHeight, Math.min(expandedHeight, value));
    title.style.flex = "0 0 " + titleHeight + "px";
    title.style.height = titleHeight + "px";
  };

  const resizeMiddle = () => {
    const previousExpanded = expandedHeight;
    const wasExpanded = titleHeight >= previousExpanded - 1;
    expandedHeight = availableHeight() * 2 / 5;
    minimumHeight = availableHeight() / 10;
    const resizedHeight = wasExpanded || previousExpanded <= 0
      ? expandedHeight
      : titleHeight / previousExpanded * expandedHeight;
    applyTitleHeight(resizedHeight);
  };
  if (typeof ResizeObserver !== "undefined") {
    middleResizeObserver = new ResizeObserver(resizeMiddle);
    middleResizeObserver.observe(middle);
  } else {
    middleResizeHandler = resizeMiddle;
    window.addEventListener("resize", middleResizeHandler);
  }

  const handleScrollIntent = delta => {
    let remaining = delta;

    if (remaining < 0 && titleHeight > minimumHeight) {
      const amount = Math.min(titleHeight - minimumHeight, -remaining);
      applyTitleHeight(titleHeight - amount);
      remaining += amount;
    } else if (remaining > 0 && middle.scrollTop > 0) {
      const amount = Math.min(middle.scrollTop, remaining);
      middle.scrollTop -= amount;
      remaining -= amount;
    }

    if (remaining < 0 && titleHeight <= minimumHeight) {
      middle.scrollTop += -remaining;
    } else if (remaining > 0 && middle.scrollTop <= 0 && titleHeight < expandedHeight) {
      applyTitleHeight(titleHeight + remaining);
    }
  };

  const animateWheel = () => {
    const step = wheelRemainder * 0.22;
    if (Math.abs(wheelRemainder) < 0.45) {
      handleScrollIntent(wheelRemainder);
      wheelRemainder = 0;
      wheelFrame = null;
      return;
    }
    handleScrollIntent(step);
    wheelRemainder -= step;
    wheelFrame = requestAnimationFrame(animateWheel);
  };

  applyTitleHeight(expandedHeight);

  middle.addEventListener("wheel", event => {
    event.preventDefault();
    stopTouchMomentum();
    const unit = event.deltaMode === 1 ? 16
      : event.deltaMode === 2 ? middle.clientHeight : 1;
    // Wheel/trackpad remains supported as a secondary input.
    wheelRemainder += -event.deltaY * unit * 0.65;
    wheelRemainder = Math.max(-middle.clientHeight * 2,
      Math.min(middle.clientHeight * 2, wheelRemainder));
    if (wheelFrame === null) wheelFrame = requestAnimationFrame(animateWheel);
  }, { passive: false });

  // Mobile touch is the primary scroll input: direct finger tracking
  // plus short momentum after release for a natural swipe experience.
  const stopTouchMomentum = () => {
    if (touchFrame !== null) cancelAnimationFrame(touchFrame);
    touchFrame = null;
    touchVelocity = 0;
  };

  const animateTouchMomentum = () => {
    if (Math.abs(touchVelocity) < 0.35) {
      stopTouchMomentum();
      return;
    }
    handleScrollIntent(touchVelocity);
    touchVelocity *= 0.86;
    touchFrame = requestAnimationFrame(animateTouchMomentum);
  };

  middle.addEventListener("touchstart", event => {
    stopTouchMomentum();
    if (wheelFrame !== null) cancelAnimationFrame(wheelFrame);
    wheelFrame = null;
    wheelRemainder = 0;
    lastTouchY = event.touches[0]?.clientY ?? null;
  }, { passive: true });

  middle.addEventListener("touchmove", event => {
    const currentY = event.touches[0]?.clientY;
    if (lastTouchY === null || currentY === undefined) return;
    const fingerDelta = currentY - lastTouchY;

    // At the fully expanded title and top of the middle scroller,
    // leave downward pull gestures to the browser for native pull-to-refresh.
    if (fingerDelta > 0 && middle.scrollTop <= 0 &&
        titleHeight >= expandedHeight - 1) {
      lastTouchY = currentY;
      touchVelocity = 0;
      return;
    }

    event.preventDefault();
    const scrollDelta = fingerDelta * 0.72;
    handleScrollIntent(scrollDelta);
    touchVelocity = scrollDelta;
    lastTouchY = currentY;
  }, { passive: false });

  middle.addEventListener("touchend", () => {
    lastTouchY = null;
    if (Math.abs(touchVelocity) >= 0.35 && touchFrame === null) {
      touchFrame = requestAnimationFrame(animateTouchMomentum);
    }
  }, { passive: true });

  middle.addEventListener("touchcancel", () => {
    lastTouchY = null;
    stopTouchMomentum();
  }, { passive: true });
}
document.getElementById("sign-out-button")?.addEventListener("click", handleSignOut);
}
