"use client";

/*
 * hCaptcha "I am human" box — free with Web3Forms (their shared site key, no account needed).
 * The token goes to Web3Forms as "h-captcha-response"; Web3Forms checks it on their server.
 * To make it compulsory there too: app.web3forms.com → form settings → Block Spam → hCaptcha.
 */
import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

export const HCAPTCHA_SITEKEY = "50b2fe65-b00b-4b9e-ad62-3ba471098be2";
const SRC = "https://js.hcaptcha.com/1/api.js?render=explicit&recaptchacompat=off";

let loader;
function loadHCaptcha() {
  if (typeof window === "undefined") return Promise.reject(new Error("no window"));
  if (window.hcaptcha?.render) return Promise.resolve(window.hcaptcha);
  if (!loader) {
    loader = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = SRC;
      s.async = true;
      s.defer = true;
      s.onload = () => {
        // api.js defines window.hcaptcha a tick after load
        const wait = () => (window.hcaptcha?.render ? resolve(window.hcaptcha) : setTimeout(wait, 50));
        wait();
      };
      s.onerror = () => {
        loader = null;
        reject(new Error("hCaptcha failed to load"));
      };
      document.head.appendChild(s);
    });
  }
  return loader;
}

/* onToken(token | "") is called when solved, expired or reset */
const HCaptcha = forwardRef(function HCaptcha({ onToken, theme = "light", className = "" }, ref) {
  const box = useRef(null);
  const id = useRef(null);
  const cb = useRef(onToken);
  useEffect(() => {
    cb.current = onToken;
  }, [onToken]);

  useImperativeHandle(ref, () => ({
    reset() {
      if (id.current !== null) window.hcaptcha?.reset(id.current);
      cb.current?.("");
    },
  }));

  useEffect(() => {
    let alive = true;
    loadHCaptcha()
      .then((h) => {
        if (!alive || !box.current || id.current !== null) return;
        id.current = h.render(box.current, {
          sitekey: HCAPTCHA_SITEKEY,
          theme,
          callback: (t) => cb.current?.(t),
          "expired-callback": () => cb.current?.(""),
          "error-callback": () => cb.current?.(""),
        });
      })
      .catch((e) => console.error(e));
    return () => {
      alive = false;
      if (id.current !== null) {
        try {
          window.hcaptcha?.remove(id.current);
        } catch {}
        id.current = null;
      }
    };
  }, [theme]);

  return <div ref={box} className={`min-h-[78px] ${className}`} />;
});

export default HCaptcha;
