// 1. KHOI TAO DU LIEU

const $ = id => document.getElementById(id);
const KHO_LUU = "BTL_Web_K235480106045";

let dulieu = {
    hocky: [],
    muctieu: 0
};

try {
    const saved = localStorage.getItem(KHO_LUU);
    if (saved) dulieu = JSON.parse(saved);
} catch (error) {
    console.error(error);
}

let hocky_chon = "";
let mon_dang_sua = null;
let diem_vuatinh = null;
let lan_capnhat = 0;

// 2. LUU DU LIEU

function luu_dulieu() {
    localStorage.setItem(KHO_LUU, JSON.stringify(dulieu));
}

function tao_id() {
    return Date.now().toString(36) +
        Math.random().toString(36).slice(2);
}

function tim_hocky() {
    return dulieu.hocky.find(hk => hk.id === hocky_chon);
}

// 3. GIAO TIEP BACKEND API

async function goi_api(url, data) {
    const response = await fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });

    const result = await response.json();

    if (!response.ok || result.ok !== 1) {
        throw new Error(result.msg || "Loi xu ly API");
    }

    return result.data;
}

// 4. TINH DIEM HOC PHAN

$("form_diem").addEventListener("submit", async function(e) {
    e.preventDefault();

    const data = {
        diem_tp: Number($("diem_tp").value),
        diem_thi: Number($("diem_thi").value),
        phantram_tp: Number($("phantram_tp").value),
        phantram_thi: Number($("phantram_thi").value)
    };

    diem_vuatinh = null;

    try {
        const kq = await goi_api("/api/diem", data);

        $("he10").textContent = Number(kq.he10).toFixed(1);
        $("diem_chu").textContent = kq.diem_chu;
        $("he4").textContent = Number(kq.he4).toFixed(1);

        diem_vuatinh = kq.he10;
        $("thongbao_diem").textContent = "";

    } catch (error) {
        $("he10").textContent = "--";
        $("diem_chu").textContent = "--";
        $("he4").textContent = "--";
        $("thongbao_diem").textContent =
            "Không thể tính điểm: " + error.message;
    }
});

$("form_diem").addEventListener("reset", function() {
    $("he10").textContent = "--";
    $("diem_chu").textContent = "--";
    $("he4").textContent = "--";
    $("thongbao_diem").textContent = "";
    diem_vuatinh = null;
});

// 5. QUAN LY HOC KY

$("form_hocky").addEventListener("submit", function(e) {
    e.preventDefault();

    const ten = $("ten_hocky").value.trim();

    if (!ten) return;

    if (dulieu.hocky.some(hk =>
        hk.ten.toLowerCase() === ten.toLowerCase())) {
        alert("Học kỳ đã tồn tại!");
        return;
    }

    const hk = {
        id: tao_id(),
        ten: ten,
        monhoc: []
    };

    dulieu.hocky.push(hk);
    hocky_chon = hk.id;

    luu_dulieu();
    this.reset();
    huy_sua();
    hien_hocky();
    capnhat();
});

function hien_hocky() {
    $("chon_hocky").replaceChildren(
        new Option("-- Chọn học kỳ --", "")
    );

    dulieu.hocky.forEach(hk => {
        $("chon_hocky").add(new Option(hk.ten, hk.id));
    });

    $("chon_hocky").value = hocky_chon;
}

$("chon_hocky").addEventListener("change", function() {
    hocky_chon = this.value;
    huy_sua();
    capnhat();
});

$("xoa_hocky").addEventListener("click", function() {
    const hk = tim_hocky();

    if (!hk) {
        alert("Vui lòng chọn học kỳ!");
        return;
    }

    if (!confirm("Xóa học kỳ và toàn bộ môn học?")) return;

    dulieu.hocky = dulieu.hocky.filter(
        item => item.id !== hocky_chon
    );

    hocky_chon = "";
    huy_sua();
    luu_dulieu();
    hien_hocky();
    capnhat();
});

// 6. QUAN LY MON HOC

$("lay_ketqua").addEventListener("click", function() {
    if (diem_vuatinh === null) {
        alert("Bạn chưa tính điểm học phần!");
        return;
    }

    $("diem_mon").value = diem_vuatinh;
});

$("form_monhoc").addEventListener("submit", function(e) {
    e.preventDefault();

    const hk = tim_hocky();

    if (!hk) {
        alert("Vui lòng chọn học kỳ!");
        return;
    }

    const mon = {
        id: mon_dang_sua || tao_id(),
        ma: $("ma_mon").value.trim().toUpperCase(),
        ten: $("ten_mon").value.trim(),
        tinchi: Number($("sotinchi").value),
        diem: Number($("diem_mon").value)
    };

    if (!mon.ma || !mon.ten ||
        !Number.isInteger(mon.tinchi) ||
        mon.tinchi < 1 ||
        !Number.isFinite(mon.diem) ||
        mon.diem < 0 || mon.diem > 10) {
        alert("Thông tin môn học không hợp lệ!");
        return;
    }

    const trung = dulieu.hocky.some(ky =>
        ky.monhoc.some(m =>
            m.ma === mon.ma && m.id !== mon.id
        )
    );

    if (trung) {
        alert("Mã học phần đã tồn tại!");
        return;
    }

    if (mon_dang_sua) {
        const index = hk.monhoc.findIndex(
            m => m.id === mon_dang_sua
        );

        if (index !== -1) hk.monhoc[index] = mon;
    } else {
        hk.monhoc.push(mon);
    }

    luu_dulieu();
    huy_sua();
    capnhat();
});

function sua_mon(id) {
    const hk = tim_hocky();
    const mon = hk?.monhoc.find(m => m.id === id);

    if (!mon) return;

    mon_dang_sua = id;

    $("ma_mon").value = mon.ma;
    $("ten_mon").value = mon.ten;
    $("sotinchi").value = mon.tinchi;
    $("diem_mon").value = mon.diem;
    $("luu_mon").textContent = "Cập nhật môn học";

    $("form_monhoc").scrollIntoView({
        behavior: "smooth"
    });
}

function xoa_mon(id) {
    const hk = tim_hocky();

    if (!hk || !confirm("Xóa môn học này?")) return;

    hk.monhoc = hk.monhoc.filter(m => m.id !== id);

    huy_sua();
    luu_dulieu();
    capnhat();
}

function huy_sua() {
    $("form_monhoc").reset();
}

$("form_monhoc").addEventListener("reset", function() {
    mon_dang_sua = null;
    $("luu_mon").textContent = "Thêm môn học";
});

// 7. HIEN THI DANH SACH MON HOC

function them_dong(body, values) {
    const tr = document.createElement("tr");

    values.forEach(value => {
        const td = document.createElement("td");
        td.textContent = value;
        tr.appendChild(td);
    });

    body.appendChild(tr);
    return tr;
}

function dong_trong(body, so_cot, text) {
    const tr = them_dong(body, [text]);
    tr.firstElementChild.colSpan = so_cot;
}

function hien_mon(ketqua = []) {
    const body = $("danhsach_mon");
    const hk = tim_hocky();

    body.replaceChildren();

    if (!hk || hk.monhoc.length === 0) {
        dong_trong(body, 9, "Chưa có dữ liệu môn học");
        return;
    }

    hk.monhoc.forEach((mon, i) => {
        const kq = ketqua.find(m => m.id === mon.id);

        const tr = them_dong(body, [
            i + 1,
            mon.ma,
            mon.ten,
            mon.tinchi,
            mon.diem.toFixed(1),
            kq ? kq.diem_chu : "--",
            kq ? Number(kq.he4).toFixed(1) : "--",
            kq ? (kq.dat ? "Đạt" : "Chưa đạt") : "--"
        ]);

        const td = document.createElement("td");

        const sua = document.createElement("button");
        sua.textContent = "Sửa";
        sua.className = "nutsua";
        sua.onclick = () => sua_mon(mon.id);

        const xoa = document.createElement("button");
        xoa.textContent = "Xóa";
        xoa.className = "nutxoa";
        xoa.onclick = () => xoa_mon(mon.id);

        td.append(sua, xoa);
        tr.appendChild(td);
    });
}

// 8. LUU MUC TIEU TIN CHI

$("form_muctieu").addEventListener("submit", function(e) {
    e.preventDefault();

    const tc = Number($("tinchi_yeucau").value);

    if (!Number.isInteger(tc) || tc < 1) {
        alert("Số tín chỉ yêu cầu phải lớn hơn 0!");
        return;
    }

    dulieu.muctieu = tc;

    luu_dulieu();
    capnhat();
});

// 9. HIEN THI THONG KE GPA

function hien_gia_tri(id, value) {
    $(id).textContent = value ?? "--";
}

function dinhdang(value) {
    return value == null ? "--" : Number(value).toFixed(2);
}

function hien_gpa(data) {
    const tong = data.tong;
    const hk = data.hocky.find(
        item => item.id === hocky_chon
    );

    hien_gia_tri("gpa_tichluy", dinhdang(tong.gpa));
    hien_gia_tri("diem_tichluy", dinhdang(tong.he10));
    hien_gia_tri("xeploai", tong.xeploai);
    hien_gia_tri("tinchi_dangky", tong.tinchi);
    hien_gia_tri("tinchi_dat", tong.dat);
    hien_gia_tri("tinchi_chuadat", tong.chuadat);

    hien_gia_tri("gpa_hocky", dinhdang(hk?.gpa));
    hien_gia_tri("diem_hocky", dinhdang(hk?.he10));
    hien_gia_tri("tc_hocky", hk?.tinchi ?? 0);
    hien_gia_tri("tc_dat_hocky", hk?.dat ?? 0);
    hien_gia_tri("tc_chuadat_hocky", hk?.chuadat ?? 0);
    hien_gia_tri("xeploai_hocky", hk?.xeploai);

    hien_mon(hk?.monhoc || []);

    const body = $("danhsach_hocky");
    body.replaceChildren();

    if (!data.hocky.length) {
        dong_trong(body, 6, "Chưa có dữ liệu");
    }

    data.hocky.forEach(item => {
        them_dong(body, [
            item.ten,
            item.tinchi,
            item.dat,
            dinhdang(item.he10),
            dinhdang(item.gpa),
            item.xeploai ?? "--"
        ]);
    });

    hien_bieudo(data.hocky);
}

// 10. HIEN THI BIEU DO GPA

function hien_bieudo(ds) {
    const khung = $("bieudo_gpa");
    khung.replaceChildren();

    ds.filter(hk => hk.gpa != null).forEach(hk => {
        const dong = document.createElement("div");
        dong.className = "dong_bieudo";

        const ten = document.createElement("span");
        ten.textContent = hk.ten;

        const thanh = document.createElement("div");
        thanh.className = "thanh_bieudo";

        const cot = document.createElement("div");
        cot.className = "cot_gpa";
        cot.style.width =
            Math.min(100, Math.max(0, hk.gpa / 4 * 100)) + "%";

        const diem = document.createElement("strong");
        diem.textContent = Number(hk.gpa).toFixed(2);

        thanh.appendChild(cot);
        dong.append(ten, thanh, diem);
        khung.appendChild(dong);
    });

    if (!khung.children.length) {
        khung.textContent = "Chưa có dữ liệu GPA.";
    }
}

// 11. CAP NHAT DU LIEU TU BACKEND

async function capnhat() {
    const lan = ++lan_capnhat;

    hien_mon();

    const data = {
        hocky: dulieu.hocky,
        muctieu: dulieu.muctieu
    };

    try {
        const [gpa, thongke] = await Promise.all([
            goi_api("/api/gpa", data),
            goi_api("/api/thongke", data)
        ]);

        if (lan !== lan_capnhat) return;

        hien_gpa(gpa);

        hien_gia_tri("tinchi_conthieu", thongke.conthieu);

        $("tiendo").value = thongke.tiendo ?? 0;
        $("phantram_tiendo").textContent =
            thongke.tiendo == null
                ? "--"
                : Number(thongke.tiendo).toFixed(1) + "%";

        $("thongbao_mon").textContent = "";

    } catch (error) {
        if (lan !== lan_capnhat) return;

        hien_gpa({
            tong: {},
            hocky: []
        });

        hien_gia_tri("tinchi_conthieu", null);
        $("tiendo").value = 0;
        $("phantram_tiendo").textContent = "--";

        $("thongbao_mon").textContent =
            "Chưa kết nối được API. Dữ liệu nhập vẫn được lưu.";
    }
}

// 12. KHOI DONG WEBSITE

$("tinchi_yeucau").value = dulieu.muctieu || "";

if (dulieu.hocky.length > 0) {
    hocky_chon = dulieu.hocky[0].id;
}

hien_hocky();
capnhat();
