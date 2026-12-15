// Mengambil data transaksi dari LocalStorage
let semuaTransaksi = JSON.parse(
    localStorage.getItem("transaksi")) || [];

// Data laporan yang sedang ditampilkan
let dataLaporan = [...semuaTransaksi];

// FORMAT RUPIAH
function formatRupiah(angka) {
    return "Rp" + Number(angka || 0).toLocaleString("id-ID");
}

// FORMAT TANGGAL
function formatTanggal(tanggal) {
    if (!tanggal) return "-";

    // Mendukung format YYYY-MM-DD
    const bagian = String(tanggal).substring(0, 10);
    const [tahun, bulan, hari] = bagian.split("-");
    if (!tahun || !bulan || !hari) return tanggal;
    return `${hari}-${bulan}-${tahun}`;
}

// MENGAMBIL NAMA PRODUK
function ambilNamaProduk(produk) {
    if (!produk) return "-";
    if (typeof produk === "string") {
        return produk;
    }

    if (Array.isArray(produk)) {
        return produk.map(item => {
            if (typeof item === "string") return item;
            return item.nama || item.produk || "-";
        }).join(", ");
    }

    if (typeof produk === "object") {
        return produk.nama || produk.produk || "-";
    }

    return "-";
}

// MENGAMBIL JUMLAH PRODUK
function ambilJumlah(transaksi) {
    if (transaksi.jumlah !== undefined) {
        return Number(transaksi.jumlah) || 0;
    }

    if (transaksi.produk && Array.isArray(transaksi.produk)) {
        return transaksi.produk.reduce((total, item) => {
            return total + Number(item.jumlah || item.qty || 1);
        }, 0);
    }

    return 0;
}

// MENGHITUNG TOTAL PEMBAYARAN
function ambilTotal(transaksi) {
    return Number( transaksi.total ?? transaksi.totalBayar ?? transaksi.totalPembayaran ?? 0) || 0;
}

// MENGHITUNG RINGKASAN LAPORAN
function hitungRingkasan(data) {
    const totalTransaksi = data.length;
    const totalPendapatan = data.reduce((total, item) => {
        return total + ambilTotal(item);
    }, 0);

    const totalProdukTerjual = data.reduce((total, item) => {
        return total + ambilJumlah(item);
    }, 0);

    const rataTransaksi = totalTransaksi > 0 ? totalPendapatan / totalTransaksi : 0;
    document.getElementById("totalTransaksi").textContent = totalTransaksi;
    document.getElementById("totalPendapatan").textContent = formatRupiah(totalPendapatan);
    document.getElementById("totalProdukTerjual").textContent = totalProdukTerjual;
    document.getElementById("rataTransaksi").textContent = formatRupiah(Math.round(rataTransaksi));
}

// MENAMPILKAN TABEL LAPORAN
function tampilkanLaporan(data = dataLaporan) {
    const tabel = document.getElementById("laporanTable");
    if (!tabel) return;
    if (data.length === 0) {
        tabel.innerHTML = `
            <tr>
                <td colspan="7">
                    Tidak ada transaksi yang ditemukan.
                </td>
            </tr>
        `;

        document.getElementById("jumlahDataLaporan").textContent = "Menampilkan 0 transaksi";
        return;
    }

    // Looping untuk menampilkan seluruh transaksi
    tabel.innerHTML = data.map((item, index) => {
        const tanggal = item.tanggal || "-";
        const waktu = item.waktu || "-";
        const pelanggan = item.pelanggan || "-";
        const produk = ambilNamaProduk(item.produk);
        const jumlah = ambilJumlah(item);
        const total = ambilTotal(item);
        return `
            <tr>
                <td>${index + 1}</td>
                <td>${formatTanggal(tanggal)}</td>
                <td>${waktu}</td>
                <td>${pelanggan}</td>
                <td>${produk}</td>
                <td>${jumlah}</td>
                <td>${formatRupiah(total)}</td>
            </tr>
        `;

    }).join("");

    document.getElementById("jumlahDataLaporan").textContent = `Menampilkan ${data.length} transaksi`;
}

// FILTER TANGGAL
function filterLaporan() {
    const mulai = document.getElementById("tanggalMulai").value;
    const akhir = document.getElementById("tanggalAkhir").value;

    if (mulai && akhir && mulai > akhir) {
        alert("Tanggal mulai tidak boleh melebihi tanggal akhir!");
        return;
    }

    dataLaporan = semuaTransaksi.filter(item => {
        const tanggal = String(item.tanggal || "").substring(0, 10);
        const setelahMulai = !mulai || tanggal >= mulai;
        const sebelumAkhir = !akhir || tanggal <= akhir;
        return setelahMulai && sebelumAkhir;
    });
    tampilkanRingkasanDanTabel();
}

// RESET FILTER
function resetFilter() {
    document.getElementById("tanggalMulai").value = "";
    document.getElementById("tanggalAkhir").value = "";
    document.getElementById("searchLaporan").value = "";
    dataLaporan = [...semuaTransaksi];
    tampilkanRingkasanDanTabel();
}

// RINGKASAN DAN TABEL
function tampilkanRingkasanDanTabel() {
    hitungRingkasan(dataLaporan);
    tampilkanLaporan(dataLaporan);
}

// PENCARIAN DENGAN JQUERY
$(document).ready(function() {
    $("#searchLaporan").on("keyup", function() {
        const keyword = $(this).val().toLowerCase();
        const hasil = dataLaporan.filter(item => {
            const pelanggan = String(item.pelanggan || "").toLowerCase();
            const produk = ambilNamaProduk(item.produk).toLowerCase();
            return pelanggan.includes(keyword) || produk.includes(keyword);
        });
        hitungRingkasan(hasil);
        tampilkanLaporan(hasil);
    });
});

// CETAK LAPORAN
function cetakLaporan() {
    const mulai = document.getElementById("tanggalMulai").value;
    const akhir = document.getElementById("tanggalAkhir").value;
    if (mulai && akhir && mulai > akhir) {
        alert("Periksa kembali periode tanggal laporan!");
        return;
    }
    window.print();
}

// EVENT LISTENER
document.getElementById("btnFilter").addEventListener("click", filterLaporan);
document.getElementById("btnReset").addEventListener("click", resetFilter);
document.getElementById("btnCetak").addEventListener("click", cetakLaporan);

// INISIALISASI LAPORAN
tampilkanRingkasanDanTabel();