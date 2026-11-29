import { useEffect, useState } from "react";
import jagannathSplash from "@/assets/jagannath-eyes-splash.png.asset.json";

const SPLASH_SEEN_KEY = "tera-parba:splash-seen";

export function SplashScreen() {
  const [visible, setVisible] = useState(false);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (window.sessionStorage.getItem(SPLASH_SEEN_KEY)) return;
    window.sessionStorage.setItem(SPLASH_SEEN_KEY, "1");
    setVisible(true);
    const fadeTimer = window.setTimeout(() => setFading(true), 1150);
    const hideTimer = window.setTimeout(() => setVisible(false), 1650);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => setVisible(false)}
      aria-label="Enter Tera Parba"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-sacred-deep px-6 text-center text-sacred-deep-foreground transition-opacity duration-500 ${
        fading ? "opacity-0" : "opacity-100"
      }`}
    >
      <div className="relative h-56 w-56 overflow-hidden rounded-full border border-sacred-gold/30 shadow-2xl">
        <img
          src={jagannathSplash.url}
          alt="Lord Jagannath"
          className="h-full w-full scale-110 object-cover object-center"
        />
      </div>
      <p className="font-odia mt-7 text-xl tracking-wide text-sacred-gold">ତେର ପର୍ବ</p>
      <h1 className="font-display mt-1 text-3xl font-medium tracking-tight">Tera Parba</h1>
      <p className="mt-2 text-xs tracking-widest uppercase text-sacred-deep-foreground/65">
        Jai Jagannath
      </p>
    </button>
  );
}