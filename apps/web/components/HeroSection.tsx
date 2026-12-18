"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Play, Sparkles } from "lucide-react";
import Link from "next/link";
import { SaveButton } from "./Watchlist";

const picks = [
  ["jujutsu-kaisen", "Jujutsu Kaisen", "2020", "Aksi", "Supranatural", "Demi menyelamatkan teman-temannya, Yuji menelan jari terkutuk dan menjadi wadah bagi Raja Kutukan."],
  ["solo-leveling", "Solo Leveling", "2024", "Aksi", "Fantasi", "Setelah nyaris tewas di dungeon ganda, Jinwoo menerima misi misterius yang membuatnya bisa naik level."],
  ["sousou-no-frieren", "Sousou no Frieren", "2023", "Petualangan", "Fantasi", "Puluhan tahun setelah mengalahkan Raja Iblis, Frieren menelusuri kembali jejak persahabatan yang dulu ia anggap singkat."],
  ["chainsaw-man", "Chainsaw Man", "2022", "Aksi", "Horor", "Denji hanya ingin hidup sederhana. Kontrak dengan Pochita justru memberinya jantung iblis dan sepasang gergaji mesin."],
  ["kimetsu-no-yaiba", "Kimetsu no Yaiba", "2019", "Aksi", "Fantasi", "Tanjiro bergabung dengan pasukan pembasmi iblis untuk mencari cara mengembalikan adiknya menjadi manusia."],
];

export function HeroSection() {
  const [index, select] = useState(0);
  const [slug, title, year, genre, theme, summary] = picks[index];
  const href = "/anime/" + slug + "?source=oploverz";
  return (
    <section className="spot" aria-label="Anime pilihan" aria-roledescription="karusel">
      <div className="spot-art" style={{ backgroundImage: "url(/" + slug + ".jpg)" }} />
      <div className="spot-copy" aria-live="polite">
        <span className="kicker"><Sparkles size={16} /> Pilihan editor</span>
        <h1>{title}</h1>
        <div className="facts"><b>Sub Indo</b>{year}<i />{genre}<i />{theme}</div>
        <p>{summary}</p>
        <div className="flex gap-3">
          <Link href={href} className="start-show"><Play size={17} fill="currentColor"/>Pilih episode</Link>
          <SaveButton href={href} title={title} />
        </div>
      </div>
      <div className="switcher">
        {picks.map(([id, name], i) => <button key={id} aria-label={name} aria-pressed={index === i} onClick={() => select(i)} />)}
      </div>
      <div className="arrows">
        <button aria-label="Sebelumnya" onClick={() => select((index + picks.length - 1) % picks.length)}><ChevronLeft /></button>
        <button aria-label="Berikutnya" onClick={() => select((index + 1) % picks.length)}><ChevronRight /></button>
      </div>
    </section>
  );
}
