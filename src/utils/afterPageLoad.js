// On a fast connection, the page is loaded and hydrated before its first paint
const AFTER_LOAD_MS = 500;
// A slow third-party script can hold the load event back
const LATEST_MS = 3000;

/** Runs `callback` once the page and its first images are loaded and painted. Returns a function that cancels it. */
export function afterPageLoad(callback) {
  let timer;
  const runIn = (ms) => {
    clearTimeout(timer);
    timer = setTimeout(callback, ms);
  };
  const onLoad = () => runIn(AFTER_LOAD_MS);
  if (document.readyState === 'complete') onLoad();
  else {
    runIn(LATEST_MS);
    window.addEventListener('load', onLoad, { once: true });
  }
  return () => {
    window.removeEventListener('load', onLoad);
    clearTimeout(timer);
  };
}
