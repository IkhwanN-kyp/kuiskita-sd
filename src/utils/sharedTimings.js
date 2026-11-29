const branch = "tahfidz-timestamps";
const repository = "IkhwanN-kyp/kuiskita-sd";
const endpoint = number => `https://api.github.com/repos/${repository}/contents/timings/${number}.json`;

export function validTimes(times, count) {
  return Array.isArray(times) && times.length === count && times.every(({startTime,endTime}, i) =>
    Number.isFinite(startTime) && Number.isFinite(endTime) && startTime >= 0 &&
    endTime > startTime && (i === 0 || startTime >= times[i-1].endTime));
}

export async function readTimes(number) {
  const res = await fetch(endpoint(number)+"?ref="+branch, {cache:"no-store"});
  if (res.status === 404) return {};
  if (!res.ok) throw Error("Data surat bersama belum dapat dimuat.");
  const file = await res.json();
  return {times:JSON.parse(atob(file.content)),sha:file.sha};
}

export async function publishTimes(number, times, token, sha) {
  const res = await fetch(endpoint(number), {
    method:"PUT", headers: {Authorization:"Bearer "+token,"Content-Type":"application/json"},
    body:JSON.stringify({branch,sha,message:"Update penanda ayat surat "+number,content:btoa(JSON.stringify(times))})
  });
  if (!res.ok) throw Error(res.status===409 || res.status===422 ?
    "Data bersama berubah. Buka kembali surat sebelum menerbitkan koreksi." :
    "Publikasi gagal. Periksa koneksi dan izin tulis GitHub untuk repositori kuiskita-sd.");
  return (await res.json()).content.sha;
}
