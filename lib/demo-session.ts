"use client";

import { useSyncExternalStore } from "react";

const key = "phishguard.demo-session";
const change = "phishguard:demo-session";
let fallback = false;

function readSession() {
  try {
    return localStorage.getItem(key) === "active" || sessionStorage.getItem(key) === "active";
  } catch {
    return fallback;
  }
}

function subscribe(callback: () => void) {
  window.addEventListener(change, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(change, callback);
    window.removeEventListener("storage", callback);
  };
}

export function useDemoSession() {
  return useSyncExternalStore(subscribe, readSession, () => false);
}

export function startDemoSession(remember = false) {
  fallback = true;
  try {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
    (remember ? localStorage : sessionStorage).setItem(key, "active");
  } catch {
    // The demo also works in memory when storage is unavailable.
  }
  window.dispatchEvent(new Event(change));
}

export function endDemoSession() {
  fallback = false;
  try {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  } catch {
    // In-memory state has already been cleared.
  }
  window.dispatchEvent(new Event(change));
}
