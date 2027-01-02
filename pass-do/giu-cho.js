// ===== LUẬT GIỮ CHỖ (dùng chung cho trang web và Google Sheet) =====
// bang: {Q01:{tt,den,khach}} · yc: {viec,khach,ma:[...]} · luc: giờ hiện tại (ms)
const GIU_MS = 5 * 60 * 1000, TOI_DA = 5;
const TT = {giu: "Đang giữ", ck: "Đang chuyển khoản", cho: "Chờ xác nhận", ban: "Đã bán"};
function xuLyGiuCho(bang, yc, luc) {
  const loi = [], tam = r => r.tt === TT.giu || r.tt === TT.ck, cua = r => r.khach === yc.khach;
  const dat = (r, tt, den) => { r.tt = tt; r.den = den; r.khach = tt ? yc.khach : ""; };
  // hết giờ thì nhả món ra
  for (const m in bang) if (tam(bang[m]) && !(bang[m].den > luc)) { bang[m].tt = ""; bang[m].den = 0; bang[m].khach = ""; }
  const mon = (yc.ma || []).map(m => [m, bang[m] || (bang[m] = {tt: "", den: 0, khach: ""})]);
  const duoc = r => !r.tt || (cua(r) && r.tt !== TT.ban);
  if (yc.viec === "giu") for (const [m, r] of mon) {
    const dangGiu = Object.values(bang).filter(x => tam(x) && cua(x)).length;
    if (!r.tt && dangGiu < TOI_DA) dat(r, TT.giu, luc + GIU_MS);
    else if (!duoc(r) || !r.tt) loi.push(m);
  }
  if (yc.viec === "bo") for (const [, r] of mon) if (tam(r) && cua(r)) dat(r, "", 0);
  if (yc.viec === "ck") {
    for (const [m, r] of mon) if (!duoc(r)) loi.push(m);
    // sang bước chuyển khoản được tính lại 5 phút, chỉ một lần
    if (!loi.length) for (const [, r] of mon) if (!r.tt || r.tt === TT.giu) dat(r, TT.ck, luc + GIU_MS);
  }
  if (yc.viec === "chot") for (const [m, r] of mon) duoc(r) ? dat(r, TT.cho, 0) : loi.push(m);
  const ra = {};
  for (const m in bang) {
    const r = bang[m]; if (!r.tt) continue;
    ra[m] = r.tt === TT.ban ? {t: "ban"} : r.tt === TT.cho ? {t: "cho", toi: cua(r)} : {t: "giu", toi: cua(r), con: Math.ceil((r.den - luc) / 1000)};
  }
  return {loi, mon: ra};
}
// ===== HẾT LUẬT GIỮ CHỖ =====
