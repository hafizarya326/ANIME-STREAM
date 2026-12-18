"use client";

import { useRef, useSyncExternalStore } from "react";
import { Bookmark, Check, Plus, X } from "lucide-react";
import Link from "next/link";

type Entry = {href: string; title: string};
const key = "anime-stream:saved";
function subscribe(update: () => void) {
  window.addEventListener("storage", update);
  window.addEventListener(key, update);
  return () => {
    window.removeEventListener("storage", update);
    window.removeEventListener(key, update);
  };
}
function read() {
  try { return localStorage.getItem(key) || "[]"; } catch { return "[]"; }
}
function useList(): Entry[] {
  const data = useSyncExternalStore(subscribe, read, () => "[]");
  try {
    return JSON.parse(data).filter((x: Entry) => typeof x.title === "string" && x.href.startsWith("/anime/"));
  } catch { return []; }
}
function write(items: Entry[]) {
  try {
    localStorage.setItem(key, JSON.stringify(items));
    window.dispatchEvent(new Event(key));
  } catch { window.alert("Penyimpanan browser tidak tersedia."); }
}
export function SaveButton({href, title, compact}: Entry & {compact?: boolean}) {
  const list = useList();
  const saved = list.some(x => x.href === href);
  const Icon = saved ? Check : compact ? Bookmark : Plus;
  return <button className={compact ? "pin" : "save-show"} aria-label={(saved ? "Hapus dari daftar " : "Simpan ") + title}
    aria-pressed={saved} onClick={() => write(saved ? list.filter(x => x.href !== href) : [{href,title}, ...list])}>
    <Icon size={compact ? 16 : 19}/>{!compact && (saved ? "Tersimpan" : "Daftar saya")}
  </button>;
}
export function Watchlist() {
  const list = useList();
  const modal = useRef<HTMLDialogElement>(null);
  return <>
    <button aria-label="Buka daftar saya" className="library" onClick={() => modal.current?.showModal()}>
      <Bookmark size={20} />{list.length > 0 && <b>{list.length}</b>}
    </button>
    <dialog ref={modal} className="saved-list" aria-label="Daftar saya">
      <div><h2>Daftar saya</h2><button aria-label="Tutup" onClick={() => modal.current?.close()}><X /></button></div>
      {!list.length && <p>Tekan ikon penanda di poster untuk menyimpan anime di browser ini.</p>}
      {list.map(x => <div key={x.href}><Link href={x.href} onClick={() => modal.current?.close()}>{x.title}</Link>
        <button aria-label={"Hapus " + x.title} onClick={() => write(list.filter(y => y.href !== x.href))}><X size={18}/></button></div>)}
    </dialog>
  </>;
}
