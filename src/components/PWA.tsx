"use client";
import { useEffect } from "react";
export default function PWA() {
  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production")
      navigator.serviceWorker.register("/sw.js").catch(() => {
        /* Installation is optional; game continues online. */
      });
  }, []);
  return null;
}
