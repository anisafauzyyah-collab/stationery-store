// DATA TRANSAKSI
let produk = JSON.parse(localStorage.getItem("produk")) || [];
let transaksi = JSON.parse(
    localStorage.getItem("transaksi")
) || [];

// FORMAT RUPIAH
function formatRupiah(angka) {
    return "Rp" + Number(angka).toLocaleString("id-ID");
}

// MENYIMPAN DATA
function simpanTransaksi() {
    localStorage.setItem("transaksi", JSON.stringify(transaksi));
    localStorage.setItem("produk", JSON.stringify(produk));
}

// TANGGAL DAN JAM REAL-TIME
function tampilkanWaktu() {
    const sekarang = new Date();
    const tanggal = sekarang.toLocaleDateString(
        "id-ID",
        {
            timeZone: "Asia/Jakarta",
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );

    const jam = sekarang.toLocaleTimeString(
        "id-ID",
        {
            timeZone: "Asia/Jakarta",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false
        }
    );

    document.getElementById("tanggalSekarang").textContent = tanggal;
    document.getElementById("jamSekarang").textContent = jam;
}

// MENGAMBIL TANGGAL WIB
function tanggalWIB() {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Jakarta",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());
}

// MENAMPILKAN PILIHAN PRODUK
function tampilkanPilihanProduk() {
    const pilihan = document.getElementById("pilihProduk");
    pilihan.innerHTML = `
        <option value="">-- Pilih Produk --</option>
    `;

    produk.forEach(item => {
        const option = document.createElement("option");
        option.value = item.id;
        option.textContent = `${item.nama} - ${formatRupiah(item.harga)} (Stok: ${item.stok})`;
        pilihan.appendChild(option);
    });
}

// MENGAMBIL PRODUK YANG DIPILIH
function produkDipilih() {
    const id = Number(document.getElementById("pilihProduk").value);
    return produk.find(item => item.id === id);
}

// MENGHITUNG TOTAL PEMBAYARAN
function hitungTotal() {
    const item = produkDipilih();
    const jumlah = Number(document.getElementById("jumlahBeli").value);
    const harga = item ? Number(item.harga) : 0;
    const total = harga * jumlah;
    document.getElementById("hargaProduk").textContent = formatRupiah(harga);
    document.getElementById("totalPembayaran").textContent = formatRupiah(total);
}

// UPDATE STATISTIK TRANSAKSI
function updateStatistik() {

    // Membaca ulang data transaksi
    transaksi = JSON.parse(localStorage.getItem("transaksi")) || [];
    const totalTransaksi = transaksi.length;
    const totalPendapatan = transaksi.reduce((total, item) => total + Number(item.total || 0), 0);
    const hariIni = tanggalWIB();
    const transaksiHariIni = transaksi.filter(item => {
        return item.tanggal === hariIni;
    }).length;

    // Menampilkan total transaksi
    document.getElementById("totalTransaksi").textContent = totalTransaksi;

    // Menampilkan pendapatan
    document.getElementById("totalPendapatan").textContent = formatRupiah(totalPendapatan);

    // Menampilkan transaksi hari ini
    document.getElementById("transaksiHariIni").textContent = transaksiHariIni;
}

// MENAMPILKAN RIWAYAT TRANSAKSI
function tampilkanTransaksi(data = transaksi) {
    const tabel = document.getElementById("daftarTransaksi");
    if (data.length === 0) {
        tabel.innerHTML = `
            <tr>
                <td colspan="7">
                    Belum ada transaksi.
                </td>
            </tr>
        `;

        return;
    }

    tabel.innerHTML = data.map((item, index) => {
        return `
            <tr>
                <td>${index + 1}</td>
                <td>${item.tanggalTampil || item.tanggal}</td>
                <td>${item.waktu || "-"}</td>
                <td>${item.pelanggan}</td>
                <td>${item.produk}</td>
                <td>${item.jumlah}</td>
                <td>${formatRupiah(item.total)}</td>
            </tr>
        `;
    }).join("");
}

// MENYIMPAN TRANSAKSI BARU
function buatTransaksi(event) {
    event.preventDefault();
    const pesan = document.getElementById("pesanTransaksi");
    const namaPelanggan = document.getElementById("namaPelanggan").value.trim();
    const item = produkDipilih();
    const jumlah = Number(document.getElementById("jumlahBeli").value);

    // VALIDASI NAMA
    if (namaPelanggan.length < 2) {
        tampilkanPesan("Nama pelanggan minimal 2 karakter.", false);
        return;
    }


    // VALIDASI PRODUK
    if (!item) {
        tampilkanPesan("Silakan pilih produk terlebih dahulu.", false);
        return;
    }

    // VALIDASI JUMLAH
    if (!Number.isInteger(jumlah) || jumlah < 1) {
        tampilkanPesan("Jumlah pembelian minimal 1 barang.", false);
        return;
    }

    // VALIDASI STOK
    if (jumlah > Number(item.stok)) {
        tampilkanPesan("Stok produk tidak mencukupi!", false);
        return;
    }

    // MENGHITUNG TOTAL
    const harga = Number(item.harga);
    const total = harga * jumlah;

    // MENCATAT WAKTU TRANSAKSI
    const sekarang = new Date();
    const tanggal = tanggalWIB();
    const tanggalTampil = sekarang.toLocaleDateString(
        "id-ID",
        {
            timeZone: "Asia/Jakarta",
            day: "numeric",
            month: "short",
            year: "numeric"
        }
    );

    const waktu = sekarang.toLocaleTimeString(
        "id-ID",
        {
            timeZone: "Asia/Jakarta",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false
        }
    );

    // MEMBUAT OBJECT TRANSAKSI
    const transaksiBaru = {
        id: Date.now(),
        tanggal: tanggal,
        tanggalTampil: tanggalTampil,
        waktu: waktu,
        pelanggan: namaPelanggan,
        produk: item.nama,
        produkId: item.id,
        jumlah: jumlah,
        harga: harga,
        total: total
    };


    // MENAMBAHKAN TRANSAKSI
    transaksi.push(transaksiBaru);

    // MENGURANGI STOK
    item.stok = Number(item.stok) - jumlah;

    // MENYIMPAN KE LOCALSTORAGE
    simpanTransaksi();

    // MEMPERBARUI TAMPILAN
    updateStatistik();
    tampilkanTransaksi();
    tampilkanPilihanProduk();

    // RESET FORM
    document.getElementById("formTransaksi").reset();
    document.getElementById("hargaProduk").textContent = "Rp0";
    document.getElementById("totalPembayaran").textContent = "Rp0";

    // PESAN BERHASIL
    tampilkanPesan("Transaksi berhasil disimpan!", true);
}

// PESAN NOTIFIKASI
function tampilkanPesan(teks, berhasil) {
    const pesan = document.getElementById("pesanTransaksi");
    pesan.textContent = teks;
    pesan.className = berhasil ? "transaction-message success" : "transaction-message error";
}

// PENCARIAN TRANSAKSI DENGAN JQUERY
$(document).ready(function() {
    $("#searchTransaksi").on("input", function() {
        const keyword = $(this).val().toLowerCase();
        const hasil = transaksi.filter(item => {
            return (
                item.pelanggan.toLowerCase().includes(keyword) ||
                item.produk.toLowerCase().includes(keyword)
            );
        });
        tampilkanTransaksi(hasil);
    });
});

// EVENT LISTENER
document.addEventListener("DOMContentLoaded", function() {

    // Menampilkan jam
    tampilkanWaktu();
    setInterval(tampilkanWaktu, 1000);

    // Menampilkan produk
    tampilkanPilihanProduk();

    // Menampilkan statistik
    updateStatistik();

    // Menampilkan riwayat
    tampilkanTransaksi();

    // Event pilihan produk
    document.getElementById("pilihProduk").addEventListener("change", hitungTotal);

    // Event jumlah pembelian
    document.getElementById("jumlahBeli").addEventListener("input", hitungTotal);

    // Event submit form
    document.getElementById("formTransaksi").addEventListener("submit", buatTransaksi);
});