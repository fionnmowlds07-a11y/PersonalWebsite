/** Calls f for every new picture of a playing video. Most browsers say when there is one, but Firefox only says so about 25 times
    a second however fast the video is, so there it's timed instead, the way rowvision.app draws its footage on every refresh. */
export const onPicture = (v: HTMLVideoElement, f: () => void, rate = 60) => {
  if (!navigator.userAgent.includes('Firefox') && 'requestVideoFrameCallback' in v) { const next = () => { f(); v.requestVideoFrameCallback(next); }; v.requestVideoFrameCallback(next); return; }
  let going = false, last = 0; const each = (now: number) => { if (v.paused) { going = false; return; } requestAnimationFrame(each); if (v.readyState > 1 && now - last > 1000 / rate - 5) { last = now; f(); } };
  const go = () => { if (!going) { going = true; requestAnimationFrame(each); } }; v.addEventListener('playing', go); v.addEventListener('seeked', () => { if (v.paused) f(); }); if (!v.paused) go();
};
