import StarRecap from "./StarRecap";
import React,{useEffect,useRef,useState} from "react";
import {tahfidzData} from "../data/tahfidzData";
import {matchVerse} from "../utils/quranMatcher";

import {validTimes,readTimes,publishTimes} from "../utils/sharedTimings";

function Practice({surah,profile,mentor,token,setToken}){
  const [index,verseAt]=useState(0), [exam,setExam]=useState(false);
  const [count,reveal]=useState(0), [peek,setPeek]=useState(false), [message,say]=useState("");
  const [active,mic]=useState(false), [help,assist]=useState(new Set()), [stars,finish]=useState(0);
  const markerKey="kuiskita-ummi-times:"+surah.number;
  const [marks,mark]=useState(()=>{
    try {return JSON.parse(localStorage.getItem(markerKey)) || [];} catch {return [];}
  }), [speed,rate]=useState(1);
  useEffect(()=>{try{localStorage.setItem(markerKey,JSON.stringify(marks));}catch{}},[marks,markerKey]);
  const [published,setPublished]=useState([]), [saving,setSaving]=useState(false);
  const version=useRef(undefined);
  useEffect(()=>{
    let alive=true;
    async function refresh(){
      try{
        const data=await readTimes(surah.number);
        if(!alive)return;
        if(data.times && !validTimes(data.times,surah.verses.length))throw Error("Data penanda tidak valid.");
        version.current=data.sha;
        setPublished(data.times??[]);

      }catch(error){if(alive)say(error.message);}
    }
    refresh();
    if(!mentor)window.addEventListener("focus",refresh);
    return ()=>{alive=false;window.removeEventListener("focus",refresh);};
  },[surah,mentor]);
  async function publish(times){
    if(saving)return;
    if(!validTimes(times,surah.verses.length)){say("Lengkapi tanda akhir semua ayat sebelum menerbitkan.");return;}
    if(!token){say("Masukkan token di kolom Akses publikasi guru, lalu tekan Terbitkan lagi.");document.getElementById("mentor-token")?.focus();return;}
    setSaving(true);say("Memeriksa data surat di GitHub…");
    try{
      const current=await readTimes(surah.number,token);
      if(JSON.stringify(current.times)!==JSON.stringify(times)){
        if(current.sha && current.sha!==version.current){
          version.current=current.sha;setPublished(current.times);
          say("Surat sudah diperbarui. Tekan Terbitkan lagi jika ingin mengganti tanda bersama dengan draf ini.");return;
        }
        version.current=await publishTimes(surah.number,times,token,current.sha);
      }else version.current=current.sha;
      setPublished(times);say("Terbit! Murid bisa memakai surat ini sekarang.");
    }
    catch(error){say(error instanceof TypeError?"GitHub tidak terhubung. Draf tersimpan. Periksa internet dan tekan Terbitkan lagi.":error.message);}
    finally{setSaving(false);}
  }
  function markEnd(){
    const startTime=marks.at(-1)?.endTime??firstStart;
    const endTime=Number(tagPlayer.current.currentTime.toFixed(3));
    if(endTime<=startTime){say("Putar audio melewati penanda sebelumnya.");return;}
    const updated=[...marks,{startTime,endTime}];
    mark(updated);
    if(validTimes(updated,surah.verses.length))publish(updated);
  }
  const tagPlayer=useRef(null), [firstStart,setFirstStart]=useState(0);
  const audio=useRef(null), end=useRef(null), recognition=useRef(null);
  const verse=surah.verses[index],words=verse.text.split(/\s+/);
  const Speech=window.SpeechRecognition || window.webkitSpeechRecognition;
  const times=published[index] || marks[index] || verse;
  const ready=Number.isFinite(times.startTime)&&times.endTime>times.startTime;
  const starKey="kuiskita-ayat-stars:"+profile.id+":"+surah.number;
  const [earned,setEarned]=useState(()=>{
    try{return new Set(JSON.parse(localStorage.getItem(starKey))||[]);}catch{return new Set();}
  });
  const confirmed=useRef(0);
  const [heard,setHeard]=useState("");
  function award(){
    const updated=new Set([...earned,index]);
    setEarned(updated);
    try{localStorage.setItem(starKey,JSON.stringify([...updated]));}catch{}
    say("⭐ Ayat "+(index+1)+" berhasil dibaca!");
  }
  function stop(){
    const r=recognition.current;
    if(r){recognition.current=null;r.abort();}
    mic(false);
  }
  useEffect(()=>()=>{if(recognition.current){const r=recognition.current;recognition.current=null;r.abort();}},[]);
  function reset(){
    stop();audio.current?.pause();end.current=null;confirmed.current=0;setHeard("");reveal(0);setPeek(false);say("");
  }
  function helped(){assist(old=>new Set([...old,index]));}
  function listen(){
    stop();audio.current.pause();setPeek(false);say("");
    const r=new Speech();recognition.current=r;
    r.lang="ar-SA";r.continuous=true;r.interimResults=true;
    const start=confirmed.current;
    let base=start;
    reveal(start);
    r.onresult=e=>{
      if(recognition.current!==r)return;
      const results=Array.from(e.results);
      const transcript=results.map(result=>result[0].transcript).join(" ");
      const finalText=results.filter(result=>result.isFinal).map(result=>result[0].transcript).join(" ");
      const finalHit=matchVerse(words,finalText,start);
      const preview=matchVerse(words,transcript,start);
      base=finalHit.currentWordIndex;
      confirmed.current=base;
      setHeard(transcript);reveal(preview.currentWordIndex);
      say(preview.retry?"Coba ulang kata yang belum terbuka.":"");
      if(base===words.length){stop();award();}
    };
    r.onerror=event=>{
      if(recognition.current!==r)return;
      stop();reveal(base);
      const errors={
        "not-allowed":"Izin mikrofon diblokir. Buka izin situs untuk KuisKita, izinkan mikrofon, lalu ketuk Mulai menyimak lagi.",
        "service-not-allowed":"Browser memblokir layanan pengenal suara. Buka KuisKita langsung di browser perangkat dan coba lagi.",
        "audio-capture":"Mikrofon tidak tersedia. Periksa mikrofon perangkat atau pilih mikrofon lain.",
        "network":"Layanan pengenal suara tidak terhubung. Periksa internet, lalu coba lagi.",
        "no-speech":"Belum terdengar bacaan. Ketuk Mulai menyimak lagi dan baca ayat dekat mikrofon.",
        "language-not-supported":"Layanan suara pada perangkat ini belum mendukung bahasa Arab. Coba browser lain atau buka satu kata."
      };
      say(errors[event.error] ?? "Penyimakan terhenti. Ketuk Mulai menyimak untuk mencoba lagi.");
    };
    r.onend=()=>{if(recognition.current===r){recognition.current=null;mic(false);reveal(base);say("Sesi menyimak selesai. Ketuk Mulai menyimak untuk melanjutkan.");}};
    r.onstart=()=>{if(recognition.current===r){mic(true);say("Mikrofon aktif. Silakan baca ayat ini.");}};
    try{r.start();say("Menunggu mikrofon. Izinkan jika browser meminta akses.");}
    catch{stop();say("Mikrofon gagal dimulai. Buka halaman ini langsung di browser dan coba lagi.");}
  }
  async function play(segment){
    stop();const player=audio.current;end.current=segment?times.endTime:null;
    player.currentTime=segment?times.startTime:0;player.playbackRate=speed;
    try{await player.play();}catch{say("Audio belum bisa diputar.");}
  }
  function next(){
    if(index+1<surah.verses.length){reset();verseAt(index+1);return;}
    const n=Math.max(1,3-Math.ceil(2*help.size/surah.verses.length));
    stop();finish(n);
    try{localStorage.setItem(bestKey,String(Math.max(best,n)));}catch{}
  }
  const bestKey="kuiskita-tahfidz:"+profile.id+":"+surah.number;
  let best=0;try{best=Number(localStorage.getItem(bestKey))||0;}catch{}
  const json=JSON.stringify(surah.verses.map((v,i)=>({...v,...marks[i]})),null,2);
    if(mentor) return <article className="question early-card"><h2>Penanda waktu guru</h2><label>Akses publikasi guru <input id="mentor-token" type="password" autoComplete="off" placeholder="Token GitHub guru" value={token} onChange={e=>setToken(e.target.value.trim())}/></label><p>Gunakan token GitHub khusus kuiskita-sd dengan izin Contents baca dan tulis. Token hanya dipakai selama halaman ini terbuka. Dengan akses ini, tanda terakhir otomatis menerbitkan surat untuk semua murid.</p><p>Putar audio dan tandai akhir setiap ayat. Jika ada pembuka, tandai awal ayat pertama setelah pembuka.</p>
    {surah.verses[marks.length] ? <><h3>Ayat {marks.length+1} dari {surah.verses.length}</h3><p className="early-glyph arabic" dir="rtl" lang="ar">{surah.verses[marks.length].text}</p></> : <p>Semua ayat sudah ditandai.</p>}
    <audio style={{width:"100%"}} controls ref={tagPlayer} src={surah.audio} onLoadedMetadata={e=>{e.currentTarget.currentTime=marks.at(-1)?.endTime??0;}}/>
    <button disabled={marks.length>0} onClick={()=>setFirstStart(tagPlayer.current.currentTime)}>Tandai awal ayat pertama ({firstStart.toFixed(1)} dtk)</button>
    <div className="early-controls"><button disabled={marks.length===surah.verses.length} onClick={markEnd}>Tandai Akhir Ayat ({marks.length}/{surah.verses.length})</button>
    <button disabled={saving} onClick={()=>mark(marks.slice(0,-1))}>Batalkan tanda terakhir</button><button onClick={async()=>{try{await navigator.clipboard.writeText(json);say("JSON tersalin.");}catch{say("Salin teks dari kotak JSON.");}}}>Copy JSON</button></div><button className="primary" disabled={saving} onClick={()=>publish(marks)}>{saving?"Menerbitkan…":"Terbitkan untuk semua murid"}</button><p role="status">{message}</p><p>{published.length?"Surat terbit dan tersedia untuk murid.":"Draf tersimpan di perangkat ini."}</p><textarea readOnly aria-label="JSON ayat" value={json}/></article>;
  return <article className="question early-card"><p>{surah.meaning} · {surah.verses.length} ayat {best>0&&(" · Rekor "+"★".repeat(best))}</p>
    <audio ref={audio} src={surah.audio} controls preload="metadata" style={{width:"100%"}} onTimeUpdate={()=>{
      const player=audio.current;if(end.current!==null && player.currentTime>=end.current){player.pause();player.currentTime=end.current;end.current=null;}
    }}/>
    <div className="early-controls"><button onClick={()=>play(false)}>Putar Satu Surat Penuh</button>
    <label>Kecepatan <select value={speed} onChange={e=>{rate(+e.target.value);audio.current.playbackRate=+e.target.value;}}><option value="1">1×</option><option value="0.75">0.75×</option></select></label>
    </div>
    <div className="early-controls">{["Talaqqi · Dengar & Tirukan","Uji Hafalan"].map((label,i)=><button key={label} aria-pressed={exam===Boolean(i)} onClick={()=>{reset();verseAt(0);assist(new Set());setExam(Boolean(i));}}>{label}</button>)}</div>
    <h2>Ayat {index+1} {earned.has(index)?"⭐":""}</h2>{exam&&<p>⭐ {earned.size} dari {surah.verses.length} ayat berhasil dibaca</p>}{exam&&heard&&<p>Terdengar: <span lang="ar" dir="rtl">{heard}</span></p>}<div className="early-glyph arabic" dir="rtl" lang="ar">{words.map((word,i)=><React.Fragment key={i}><span style={{color:exam&&i<count?"#28663c":undefined,background:message&&exam&&i===count?"#ffe59d":undefined}}>{!exam||peek||i<count?word:"•••"}</span>{" "}</React.Fragment>)}</div>
    <div className="early-controls"><button disabled={!ready} onClick={()=>play(true)}>Dengar Ayat</button>
    {exam&&<>{Speech&&<button disabled={!active&&count===words.length} aria-pressed={active} onClick={active?()=>{stop();reveal(confirmed.current);}:listen}>{active?"🔴 Akhiri menyimak":"🎙 Mulai menyimak"}</button>}
    <button onClick={()=>{stop();helped();setPeek(!peek);}}>Intip Ayat</button><button disabled={count===words.length} onClick={()=>{stop();helped();reveal(count+1);}}>Buka satu kata</button></>}
    <button disabled={exam&&(count!==words.length||active)} onClick={exam?next:()=>{reset();verseAt((index+1)%surah.verses.length);}}>{exam&&index+1===surah.verses.length?"Rekap bintang":"Ayat berikutnya →"}</button></div>
    {!ready&&<p>Guru dapat menandai batas ayat di tab Guru / Mentor. Audio surat lengkap sudah tersedia.</p>}
    {exam&&!Speech&&<p>Pengenal suara tidak tersedia di browser ini. Buka tautan KuisKita langsung di Chrome atau Safari, pilih Uji Hafalan, lalu izinkan mikrofon. Di sini kamu bisa memakai Buka satu kata.</p>}
    <p role="status">{message}</p>
    {stars>0&&<dialog open className="ummi-dialog result"><h2>Surat {surah.name} selesai!</h2><StarRecap stars={stars}/><p>{stars} bintang · {surah.verses.length-help.size} ayat tanpa bantuan</p><button className="primary" onClick={()=>{reset();verseAt(0);assist(new Set());finish(0);}}>Latihan lagi</button></dialog>}
  </article>;
}
export default function TahfidzUmmi({profile}){
  const [number,choose]=useState(114);
  const [mentor,setMentor]=useState(false), [token,setToken]=useState("");
  return <section className="early"><h1>Tahfidz Ummi (Hafalan Al-Qur'an)</h1><nav className="early-controls" aria-label="Ruang Tahfidz"><button aria-pressed={!mentor} onClick={()=>setMentor(false)}>Latihan siswa</button><button aria-pressed={mentor} onClick={()=>setMentor(true)}>Guru / Mentor</button></nav><label>Pilih surat <select value={number} onChange={e=>choose(+e.target.value)}>{tahfidzData.map(s=><option key={s.number} value={s.number}>{s.number}. {s.name}</option>)}</select></label><Practice key={number+":"+mentor} mentor={mentor} token={token} setToken={setToken} surah={tahfidzData.find(s=>s.number===number)} profile={profile}/></section>;
}
