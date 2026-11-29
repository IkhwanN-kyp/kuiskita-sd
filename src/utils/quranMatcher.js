export function normalizeArabic(text) {
  return text.normalize("NFKC").replace(/[أإآٱ]/gu,"ا").replace(/ى/gu,"ي")
    .replace(/[ـ\p{M}]/gu,"").replace(/[^\p{L}\s]/gu,"").trim();
}

export function similarity(a,b) {
  a = normalizeArabic(a);
  b = normalizeArabic(b);
  let row = Array.from({length:b.length+1}, (_,i)=>i);
  for(let i=1;i<=a.length;i++){
    const next=[i];
    for(let j=1;j<=b.length;j++){
      next.push(Math.min(row[j]+1,next[j-1]+1,row[j-1]+Number(a[i-1]!==b[j-1])));
    }
    row=next;
  }
  return 1-row[b.length]/Math.max(1,a.length,b.length);
}

export function matchVerse(words,transcript,start=0){
  let currentWordIndex=start;
  for(const token of normalizeArabic(transcript).split(/\s+/).filter(Boolean)){
    if(currentWordIndex===words.length) break;
    const score=similarity(words[currentWordIndex],token);
    const skipped=words.slice(currentWordIndex+1).some(word=>similarity(word,token)===1);
    if(score<0.55 || (skipped && score<1)) return {currentWordIndex,retry:true};
    currentWordIndex++;
  }
  return {currentWordIndex,retry:false};
}
