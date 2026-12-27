"use client";

import { useSyncExternalStore } from "react";

function subscribe(onStoreChange: () => void) {
  window.addEventListener("online", onStoreChange);
  window.addEventListener("offline", onStoreChange);

  return () => {
    window.removeEventListener("online", onStoreChange);
    window.removeEventListener("offline", onStoreChange);
  };
}

const getSnapshot = () => !navigator.onLine;
const getServerSnapshot = () => false;

export function OfflineNotice() {
  const isOffline = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  if (!isOffline) {
    return null;
  }

  return (
    <p
      role="status"
      className="mt-4 rounded-xl bg-background px-4 py-3 text-sm leading-relaxed text-muted-foreground"
    >
      Kamu sedang offline. Foto yang sudah dimuat tetap tersedia; muat ulang
      halaman setelah koneksi kembali.
    </p>
  );
}
