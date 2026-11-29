const branch = "tahfidz-timestamps";
const repository = "IkhwanN-kyp/kuiskita-sd";
const endpoint = number => `https://api.github.com/repos/${repository}/contents/timings/${number}.json`;

export function validTimes(times, count) {
  return Array.isArray(times) && times.length === count && times.every(({startTime,endTime}, i) =>
    Number.isFinite(startTime) && Number.isFinite(endTime) && startTime >= 0 &&
    endTime > startTime && (i === 0 || startTime >= times[i-1].endTime));
}

function checkAccess(response){
  if(response.status===401)throw Error("Token ditolak GitHub. Periksa token atau ganti jika sudah kedaluwarsa.");
  if(response.status===403)throw Error(response.headers.get("x-ratelimit-remaining")==="0"
    ?"Batas permintaan GitHub tercapai. Coba lagi nanti."
    :"Akses ditolak. Periksa akses token ke kuiskita-sd dan izin Contents: Read and write.");
}

export async function readTimes(number, token) {
  const res = await fetch(endpoint(number)+"?ref="+branch, {cache:"no-store",headers:token?{Authorization:"Bearer "+token}:{}});
  checkAccess(res);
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
  checkAccess(res);
  if (!res.ok) throw Error(res.status===409 || res.status===422 ?
    "Data bersama berubah. Buka kembali surat sebelum menerbitkan koreksi." :
    "Publikasi gagal. Periksa koneksi dan izin tulis GitHub untuk repositori kuiskita-sd.");
  return (await res.json()).content.sha;
}
