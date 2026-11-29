export function normalizeArabic(text) {
  return text.normalize("NFKC").replace(/[أإآٱ]/gu,"ا").replace(/ى/gu,"ي")
    .replace(/ٰ/gu,"ا").replace(/ىا/gu,"ا").replace(/[ـ\p{M}]/gu,"").replace(/\p{P}/gu," ").replace(/[^\p{L}\s]/gu,"").trim();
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
  const tokens=normalizeArabic(transcript).split(/\s+/).filter(Boolean);
  const expected=words.map(normalizeArabic);
  let retry=false;
  for(let i=0;i<tokens.length && currentWordIndex<words.length;i++){
    const token=tokens[i], word=expected[currentWordIndex];
    if(tokens[i+1] && token+tokens[i+1]===word){
      i++;currentWordIndex++;retry=false;continue;
    }
    if(expected[currentWordIndex+1] && token===word+expected[currentWordIndex+1]){
      currentWordIndex+=2;retry=false;continue;
    }
    if(token!==word && expected.slice(0,currentWordIndex).includes(token))continue;
    const skipped=token!==word && expected.slice(currentWordIndex+1).includes(token);
    if(!skipped && similarity(word,token)>=0.55){
      currentWordIndex++;retry=false;
    }else retry=true;
  }
  return {currentWordIndex,retry};
}
