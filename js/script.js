// Mengambil data produk
function ambilProdukDashboard() {
    return JSON.parse(localStorage.getItem("produk")) || [];
}

// Mengambil data transaksi
function ambilTransaksiDashboard() {
    return JSON.parse(localStorage.getItem("transaksi")) || [];
}

// Format rupiah
function formatRupiah(angka) {
    return "Rp" + Number(angka).toLocaleString("id-ID");
}

// Format tanggal
function formatTanggalDashboard(tanggal) {
    const date = new Date(tanggal);
    if (isNaN(date.getTime())) {
        return "-";
    }

    return date.toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });

}

// Menampilkan tanggal hari ini
function tampilkanTanggalDashboard() {
    const tanggal = document.getElementById("tanggalDashboard");
    tanggal.textContent = new Date().toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

}

// Menampilkan ringkasan dashboard
function tampilkanRingkasanDashboard() {
    const produk = ambilProdukDashboard();
    const transaksi = ambilTransaksiDashboard();

    // Menghitung total produk
    const totalProduk = produk.length;

    // Menghitung seluruh stok
    const totalStok = produk.reduce((total, item) => {
        return total + Number(item.stok || 0);
    }, 0);

    // Menghitung jumlah transaksi
    const totalTransaksi = transaksi.length;

    // Menghitung pendapatan
    const totalPendapatan = transaksi.reduce((total, item) => {
        return total + Number(item.total || 0);
    }, 0);

    // Menampilkan ke halaman
    document.getElementById("jumlahProduk").textContent = totalProduk;
    document.getElementById("jumlahStok").textContent = totalStok;
    document.getElementById("jumlahTransaksi").textContent = totalTransaksi;
    document.getElementById("jumlahPendapatan").textContent = formatRupiah(totalPendapatan);
}

// Menampilkan informasi stok
function tampilkanStokDashboard() {
    const produk = ambilProdukDashboard();
    const tabel = document.getElementById("tabelStok");
    if (produk.length === 0) {

        tabel.innerHTML = `
            <tr>
                <td colspan="5">Belum ada data produk.</td>
            </tr>
        `;
        return;
    }

    // Selection dan looping untuk menentukan status stok
    tabel.innerHTML = produk.map((item, index) => {
        let status = "";
        let warna = "";
        if (Number(item.stok) === 0) {
            status = "Habis";
            warna = "status-habis";
        } else if (Number(item.stok) <= 10) {
            status = "Stok Menipis";
            warna = "status-menipis";
        } else {
            status = "Tersedia";
            warna = "status-tersedia";
        }

        return `
            <tr>
                <td>${index + 1}</td>
                <td>${item.nama}</td>
                <td>${formatRupiah(item.harga)}</td>
                <td>${item.stok}</td>
                <td>
                    <span class="stock-status ${warna}">
                        ${status}
                    </span>
                </td>
            </tr>
        `;

    }).join("");

}

// Menampilkan transaksi terbaru
function tampilkanTransaksiTerbaru() {
    const transaksi = ambilTransaksiDashboard();
    const tabel = document.getElementById("tabelTransaksiTerbaru");
    if (transaksi.length === 0) {

        tabel.innerHTML = `
            <tr>
                <td colspan="4">
                    Belum ada transaksi penjualan.
                </td>
            </tr>
        `;

        return;
    }

    // Mengurutkan transaksi terbaru
    const transaksiTerbaru = [...transaksi].sort((a, b) => {
        return new Date(b.tanggal).getTime() -
               new Date(a.tanggal).getTime();
    }).slice(0, 5);

    tabel.innerHTML = transaksiTerbaru.map((item, index) => {

        return `
            <tr>
                <td>${index + 1}</td>
                <td>${formatTanggalDashboard(item.tanggal)}</td>
                <td>${item.pelanggan}</td>
                <td>${formatRupiah(item.total)}</td>
            </tr>
        `;

    }).join("");

}

// Memuat seluruh dashboard
function muatDashboard() {
    tampilkanTanggalDashboard();
    tampilkanRingkasanDashboard();
    tampilkanStokDashboard();
    tampilkanTransaksiTerbaru();
}

// DOM dan EventListener
document.addEventListener("DOMContentLoaded", function() {
    muatDashboard();

});