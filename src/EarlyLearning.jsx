import React, { useRef, useState } from "react";
import { quranFolder, quranTracks } from "./data/quranTracks";
import "./early.css";

export const activities = [
  ["quran", "🎧", "Hafalan Al-Qur’an", "Dengar, ulangi, dan tandai hafalan"],
  ["hijaiyah", "📖", "Belajar Mengaji", "Huruf hijaiyah sampai bacaan sambung"],
  ["math", "🍎", "Matematika TK", "Tambah dan kurangi benda"],
  ["reading", "🔤", "Ayo Belajar Membaca", "AIUEO, suku kata, dan kata"],
];

function Workbook({ lessons, arabic = false }) {
  const [lesson, setLesson] = useState(0);
  const [card, setCard] = useState(0);
  const [reveal, setReveal] = useState(false);
  const [title, instruction, cards] = lessons[lesson];
  const [text, hint] = cards[card];

  function open(nextLesson, nextCard) {
    setLesson(nextLesson);
    setCard(nextCard);
    setReveal(false);
  }

  return <>
    <div className="early-controls" aria-label="Pilih tahap">
      {lessons.map(([name], i) => <button type="button" key={name} aria-pressed={lesson === i}
        onClick={() => open(i, 0)}>{i + 1}. {name}</button>)}
    </div>
    <article className="question early-card">
      <h2>{title}</h2>
      <p>{instruction}</p>
      <div className={arabic ? "early-glyph arabic" : "early-glyph"} lang={arabic ? "ar" : "id"} dir={arabic ? "rtl" : "ltr"}>{text}</div>
      <button className="early-button" type="button" aria-expanded={reveal} onClick={() => setReveal(!reveal)}>
        {reveal ? "Sembunyikan panduan" : "Lihat panduan"}
      </button>
      {reveal && <p role="status">{hint}</p>}
      <div className="early-controls">
        <button type="button" disabled={lesson === 0 && card === 0}
          onClick={() => card > 0 ? open(lesson, card - 1) : open(lesson - 1, lessons[lesson - 1][2].length - 1)}>← Sebelumnya</button>
        <span aria-live="polite">{card + 1} / {cards.length}</span>
        <button type="button"
          onClick={() => card + 1 < cards.length ? open(lesson, card + 1) : open((lesson + 1) % lessons.length, 0)}>
          {card + 1 < cards.length ? "Lanjut →" : lesson + 1 < lessons.length ? "Tahap berikutnya →" : "Mulai lagi ↻"}
        </button>
      </div>
    </article>
  </>;
}

const hijaiyahLetters = [
  ["ا", "a"], ["ب", "ba"], ["ت", "ta"], ["ث", "tsa"], ["ج", "ja"], ["ح", "ḥa"], ["خ", "kha"],
  ["د", "da"], ["ذ", "dza"], ["ر", "ra"], ["ز", "za"], ["س", "sa"], ["ش", "sya"], ["ص", "ṣa"],
  ["ض", "ḍa"], ["ط", "ṭa"], ["ظ", "ẓa"], ["ع", "‘a"], ["غ", "gha"], ["ف", "fa"], ["ق", "qa"],
  ["ك", "ka"], ["ل", "la"], ["م", "ma"], ["ن", "na"], ["و", "wa"], ["ه", "ha"], ["ي", "ya"],
];
const hijaiyahLessons = [
  ["Fathah", "Baca satu huruf dengan bunyi a pendek. Minta pendamping mencontohkan bunyinya.", hijaiyahLetters.map(([letter, clue]) => [letter + "َ", clue])],
  ["Huruf terpisah", "Baca dari kanan ke kiri. Ucapkan tiap bunyi dengan pendek.", [
    ["بَ تَ ثَ", "ba · ta · tsa"], ["جَ حَ خَ", "ja · ḥa · kha"], ["سَ شَ صَ", "sa · sya · ṣa"], ["كَ لَ مَ", "ka · la · ma"],
  ]],
  ["Huruf sambung", "Baca dari kanan. Perhatikan bentuk dan titik huruf saat bersambung.", [
    ["بَتَ", "ba · ta"], ["تَبَ", "ta · ba"], ["بَتَثَ", "ba · ta · tsa"], ["نَبَتَ", "na · ba · ta"],
    ["جَلَسَ", "ja · la · sa"], ["دَخَلَ", "da · kha · la. Huruf د tidak menyambung ke huruf berikutnya."],
  ]],
  ["Bunyi panjang", "Bandingkan a pendek dengan ā panjang. Fathah yang diikuti alif dibaca dua ketukan.", [
    ["بَ   بَا", "ba · bā"], ["تَ   تَا", "ta · tā"], ["سَ   سَا", "sa · sā"], ["قَالَ", "qā · la"], ["نَامَ", "nā · ma"],
  ]],
];

const readingLessons = [
  ["AIUEO", "Ucapkan suara huruf pertama, lalu sebutkan nama bendanya.", [
    ["A a 🍎", "a seperti apel"], ["I i 🐟", "i seperti ikan"], ["U u 🐍", "u seperti ular"],
    ["E e 🐈", "e seperti ekor. Bahasa Indonesia juga punya bunyi e seperti pada emas."], ["O o 👤", "o seperti orang"],
  ]],
  ["Alfabet", "Sebutkan nama hurufnya, lalu cari benda yang diawali huruf itu.", [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].map((letter, i) =>
    [letter + " " + letter.toLowerCase(), ["apel", "bola", "cacing", "dadu", "ekor", "foto", "gelas", "hujan", "ikan", "jagung", "kuda", "lampu", "meja", "nanas", "obor", "padi", "Quran", "roti", "sapu", "topi", "ular", "vas", "wortel", "xilofon", "yoyo", "zebra"][i]])],
  ["Suku kata", "Ucapkan perlahan. Geser vokalnya dan dengarkan perubahan bunyinya.", [..."BMSTKL"].map(letter =>
    [[..."AIUEO"].map(vowel => letter + vowel).join(" "), "Coba gabungkan bunyi " + letter.toLowerCase() + " dengan tiap vokal."])],
  ["Kata pendek", "Baca tiap suku kata, lalu satukan jadi satu kata.", [
    ["BO · LA", "bola ⚽"], ["BU · KU", "buku 📚"], ["MA · TA", "mata 👀"], ["TO · PI", "topi 🧢"], ["SA · PI", "sapi 🐄"], ["KU · DA", "kuda 🐎"],
  ]],
];

const mathRounds = {
  add: [[1, 1], [2, 1], [2, 2], [3, 2], [4, 3], [6, 4]],
  subtract: [[2, 1], [3, 1], [4, 2], [5, 5], [7, 3], [10, 4]],
};
const objects = [["🍎", "apel"], ["🐟", "ikan"], ["🍓", "stroberi"], ["⭐", "bintang"], ["🐢", "kura-kura"], ["🌼", "bunga"]];

function MathGame({ mode }) {
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState(null);
  const rounds = mathRounds[mode];
  const [a, b] = rounds[step];
  const [emoji, name] = objects[step];
  const adding = mode === "add";
  const total = adding ? a + b : a - b;
  const firstChoice = Math.max(0, Math.min(8, total - 1));
  const choices = [0, 1, 2].map(i => firstChoice + (i + step) % 3);
  const solved = answer === total;

  return <article className="question early-card">
    <p>Soal {step + 1} dari {rounds.length}</p>
    <h2>{adding ? "Berapa jumlah semuanya?" : "Berapa yang tersisa?"}</h2>
    <div className="early-objects" role="img" aria-label={adding ? `${a} ${name} ditambah ${b} ${name}` : `${a} ${name}, ${b} dicoret`}>
      <span className="early-object-group" aria-hidden="true">
        {Array.from({ length: a }, (_, i) => <span key={i} className={!adding && i >= total ? "crossed" : ""}>{emoji}</span>)}
      </span>
      {adding && <><b aria-hidden="true">+</b><span className="early-object-group" aria-hidden="true">{emoji.repeat(b)}</span></>}
    </div>
    <p><strong>{a} {adding ? "+" : "−"} {b} = ?</strong></p>
    <div className="early-controls">
      {choices.map(value => <button key={value} type="button" disabled={solved} aria-pressed={answer === value} onClick={() => setAnswer(value)}>{value}</button>)}
    </div>
    <p role="status">{answer === null ? "Ketuk jawabanmu." : solved ? "Betul! 🌟" : adding ? "Coba hitung benda di kedua kelompok." : "Coba hitung benda yang tidak dicoret."}</p>
    {solved && <button className="primary" type="button" onClick={() => { setStep((step + 1) % rounds.length); setAnswer(null); }}>
      {step + 1 < rounds.length ? "Soal berikutnya →" : "Bagus! Main lagi ↻"}
    </button>}
  </article>;
}

const syllableRounds = [
  ["B", "A", ["BI", "BA", "BO"]], ["M", "I", ["MI", "ME", "MU"]],
  ["S", "U", ["SE", "SA", "SU"]], ["T", "O", ["TU", "TO", "TA"]],
  ["L", "E", ["LE", "LO", "LA"]],
];

function ReadingPractice() {
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState("");
  const [letter, vowel, options] = syllableRounds[step];
  const solved = answer === letter + vowel;

  return <>
    <div className="early-controls" aria-label="Pilih kegiatan membaca">
      <button type="button" aria-pressed={!playing} onClick={() => setPlaying(false)}>Kartu baca</button>
      <button type="button" aria-pressed={playing} onClick={() => setPlaying(true)}>Permainan suku kata</button>
    </div>
    {!playing ? <Workbook lessons={readingLessons} /> : <article className="question early-card">
      <p>Soal {step + 1} dari {syllableRounds.length}</p>
      <h2>Gabungkan bunyinya!</h2>
      <div className="early-glyph">{letter} + {vowel}</div>
      <div className="early-controls">
        {options.map(option => <button type="button" key={option} disabled={solved}
          aria-pressed={answer === option} onClick={() => setAnswer(option)}>{option}</button>)}
      </div>
      <p role="status">{!answer ? "Ketuk suku kata yang cocok." : solved ? "Betul! Coba ucapkan " + answer + "." : "Ucapkan bunyinya pelan-pelan. Coba lagi!"}</p>
      {solved && <button type="button" className="primary" onClick={() => {
        setStep((step + 1) % syllableRounds.length);
        setAnswer("");
      }}>{step + 1 < syllableRounds.length ? "Soal berikutnya →" : "Main lagi ↻"}</button>}
    </article>}
  </>;
}

function MathPractice() {
  const [mode, setMode] = useState("add");
  return <>
    <div className="early-controls" aria-label="Pilih soal">
      <button type="button" aria-pressed={mode === "add"} onClick={() => setMode("add")}>＋ Penjumlahan</button>
      <button type="button" aria-pressed={mode === "subtract"} onClick={() => setMode("subtract")}>− Pengurangan</button>
    </div>
    <MathGame key={mode} mode={mode} />
  </>;
}

function readHafalan(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return saved?.tracks && typeof saved.tracks === "object" ? saved : { tracks: {} };
  } catch {
    return { tracks: {} };
  }
}

function QuranPlayer({ profileId }) {
  const key = "kuiskita-hafalan-v1:" + profileId;
  const [saved, setSaved] = useState(() => readHafalan(key));
  const latest = useRef(saved);
  const [repeat, setRepeat] = useState(false);
  const [error, setError] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const track = quranTracks.find(item => item.id === saved.selected) ?? quranTracks.at(-1);
  const completed = quranTracks.filter(item => saved.tracks[item.id]?.memorized).length;
  const progress = saved.tracks[track.id] ?? {};
  const view = `https://drive.google.com/file/d/${track.id}/view`;

  function save(next) {
    latest.current = next;
    setSaved(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      setStorageError(true);
    }
  }

  function updateTrack(changes) {
    const current = latest.current;
    save({ ...current, tracks: { ...current.tracks, [track.id]: { ...current.tracks[track.id], ...changes } } });
  }

  return <article className="question early-card">
    <p>Dengar satu surah dan tirukan pelan-pelan. Tandai surah saat kamu bisa membacanya dari ingatan.</p>
    <div className="early-quran">
      <label>Surah
        <select value={track.id} onChange={e => { setError(false); save({ ...latest.current, selected: e.target.value }); }}>
          {[...quranTracks].reverse().map(item => <option key={item.id} value={item.id}>
            {item.title}{saved.tracks[item.id]?.memorized ? " ✓" : ""}
          </option>)}
        </select>
      </label>
      <audio key={track.id} aria-label={track.title} controls loop={repeat} preload="metadata"
        src={`/api/quran-audio?id=${track.id}`}
        onLoadedMetadata={e => {
          const audio = e.currentTarget;
          if (progress.seconds > 0 && progress.seconds < audio.duration) audio.currentTime = progress.seconds;
        }}
        onTimeUpdate={e => {
          const seconds = Math.floor(e.currentTarget.currentTime);
          if (Math.abs(seconds - (latest.current.tracks[track.id]?.seconds ?? 0)) >= 3) updateTrack({ seconds });
        }}
        onPause={e => {
          const audio = e.currentTarget;
          if (!audio.ended && audio.currentTime > 0) updateTrack({ seconds: Math.floor(audio.currentTime) });
        }}
        onEnded={() => updateTrack({ seconds: 0 })}
        onError={() => setError(true)}
      />
      <label className="early-check"><input type="checkbox" checked={repeat} onChange={e => setRepeat(e.target.checked)} /> Ulang otomatis</label>
      {error && <p role="status">Audio tidak bisa diputar di sini. Ketuk tautan Google Drive untuk membuka rekamannya.</p>}
      <a href={view} target="_blank" rel="noreferrer">Buka rekaman di Google Drive ↗</a>
      <button className="early-button" type="button" aria-pressed={Boolean(progress.memorized)}
        onClick={() => updateTrack({ memorized: !progress.memorized })}>
        {progress.memorized ? "✓ Sudah hafal (batalkan)" : "Tandai sudah hafal"}
      </button>
      <label>{completed} dari {quranTracks.length} surah hafal
        <progress max={quranTracks.length} value={completed} />
      </label>
      {storageError && <p role="status">Perangkat ini tidak bisa menyimpan progres setelah halaman ditutup.</p>}
      <small>Sumber audio <a href={quranFolder} target="_blank" rel="noreferrer">D-JUZ 30 di Google Drive</a></small>
    </div>
  </article>;
}

export default function EarlyLearning({ page, profile, onBack }) {
  const [, icon, title] = activities.find(([id]) => id === page);
  return <section className="early">
    <button className="arabback early-back" type="button" onClick={onBack}>← Beranda</button>
    <h1><span aria-hidden="true">{icon}</span> {title}</h1>
    {page === "quran" && <QuranPlayer profileId={profile.id} />}
    {page === "math" && <MathPractice />}
    {page === "reading" && <ReadingPractice />}
    {page === "hijaiyah" && <Workbook lessons={hijaiyahLessons} arabic />}
  </section>;
}
