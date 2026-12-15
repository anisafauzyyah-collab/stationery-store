// DATA PRODUK AWAL
const produkAwal = [
    {
        id: 1,
        nama: "Buku Tulis",
        harga: 5000,
        stok: 50,
        gambar: "img/buku.jpg"
    },
    {
        id: 2,
        nama: "Pulpen",
        harga: 3000,
        stok: 80,
        gambar: "img/pulpen.jpg"
    },
    {
        id: 3,
        nama: "Pensil",
        harga: 2500,
        stok: 60,
        gambar: "img/pensil.jpg"
    },
    {
        id: 4,
        nama: "Penghapus",
        harga: 2000,
        stok: 40,
        gambar: "img/penghapus.jpg"
    },
    {
        id: 5,
        nama: "Penggaris",
        harga: 3500,
        stok: 35,
        gambar: "img/penggaris.jpg"
    },
    {
        id: 6,
        nama: "Stabilo",
        harga: 6000,
        stok: 25,
        gambar: "img/stabilo.jpg"
    }
];

// MENGAMBIL DATA LOCALSTORAGE
let produk = JSON.parse(localStorage.getItem("produk"));

if (!Array.isArray(produk)) {
    produk = produkAwal;
    simpanProduk();
}

// ID PRODUK YANG SEDANG DIEDIT
let idEdit = null;

// FORMAT RUPIAH
function formatRupiah(angka) {
    return "Rp" + Number(angka).toLocaleString("id-ID");
}

// MENYIMPAN PRODUK
function simpanProduk() {
    localStorage.setItem("produk", JSON.stringify(produk));
}

// MEMPERBARUI RINGKASAN PRODUK
function tampilkanRingkasan() {

    const totalProduk = produk.length;

    const totalStok = produk.reduce((total, item) => {
        return total + Number(item.stok || 0);
    }, 0);

    const stokMenipis = produk.filter(item => {
        return Number(item.stok) <= 10;
    }).length;

    document.getElementById("totalProduk").textContent =
        totalProduk;

    document.getElementById("totalStok").textContent =
        totalStok;

    document.getElementById("stokMenipis").textContent =
        stokMenipis;
}

// MENAMPILKAN STATUS STOK
function statusStok(stok) {

    if (Number(stok) === 0) {
        return `<span class="stock-status status-habis">Habis</span>`;
    }

    if (Number(stok) <= 10) {
        return `<span class="stock-status status-menipis">Stok Menipis</span>`;
    }

    return `<span class="stock-status status-tersedia">Tersedia</span>`;
}

// MENAMPILKAN PRODUK
function tampilkanProduk(data = produk) {

    const grid = document.getElementById("productGrid");

    if (!grid) return;

    if (data.length === 0) {
        grid.innerHTML = `
            <div class="empty-product">
                <p>Produk tidak ditemukan.</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = data.map(item => {

        return `
            <article class="product-card">

                <div class="product-image">
                    <img
                        src="${item.gambar}"
                        alt="${item.nama}"
                        onerror="this.onerror=null; this.src='https://placehold.co/400x300/F5EBDD/244C78?text=Foto+Produk';"
                    >
                </div>

                <div class="product-info">

                    <h3>${item.nama}</h3>

                    <p class="product-price">
                        ${formatRupiah(item.harga)}
                    </p>

                    <p class="product-stock">
                        Stok: ${item.stok}
                    </p>

                    <div class="product-status">
                        ${statusStok(item.stok)}
                    </div>

                    <div class="product-actions">

                        <button
                            type="button"
                            class="btn-edit"
                            data-id="${item.id}"
                        >
                            Edit
                        </button>

                        <button
                            type="button"
                            class="btn-delete"
                            data-id="${item.id}"
                        >
                            Hapus
                        </button>

                    </div>

                </div>

            </article>
        `;

    }).join("");

}

// MENAMPILKAN PESAN
function tampilkanPesan(pesan, jenis = "success") {

    const elemen = document.getElementById("pesanProduk");

    elemen.textContent = pesan;
    elemen.className = "form-message " + jenis;

}

// RESET FORM
function resetForm() {

    document.getElementById("formProduk").reset();

    idEdit = null;

    document.getElementById("judulForm").textContent =
        "Tambah Produk";

    document.getElementById("btnSimpan").textContent =
        "Simpan Produk";

    document.getElementById("btnBatal").hidden = true;

}

// TAMBAH DAN EDIT PRODUK
function prosesFormProduk(event) {

    event.preventDefault();

    const nama = document.getElementById("namaProduk").value.trim();

    const harga = Number(
        document.getElementById("hargaProduk").value
    );

    const stok = Number(
        document.getElementById("stokProduk").value
    );

    const gambar = document.getElementById("gambarProduk").value.trim();

    // VALIDASI FORM
    if (nama === "") {
        tampilkanPesan("Nama produk wajib diisi!", "error");
        return;
    }

    if (!Number.isFinite(harga) || harga <= 0) {
        tampilkanPesan("Harga harus lebih dari 0!", "error");
        return;
    }

    if (!Number.isInteger(stok) || stok < 0) {
        tampilkanPesan("Stok harus bilangan bulat minimal 0!", "error");
        return;
    }

    if (gambar === "") {
        tampilkanPesan("Lokasi foto produk wajib diisi!", "error");
        return;
    }

    if (idEdit === null) {

        // OBJECT PRODUK BARU
        const dataBaru = {
            id: Date.now(),
            nama: nama,
            harga: harga,
            stok: stok,
            gambar: gambar
        };

        produk.push(dataBaru);

        tampilkanPesan("Produk berhasil ditambahkan!");

    } else {

        // MENCARI PRODUK BERDASARKAN ID
        const index = produk.findIndex(item => {
            return Number(item.id) === Number(idEdit);
        });

        if (index === -1) return;

        produk[index] = {
            ...produk[index],
            nama: nama,
            harga: harga,
            stok: stok,
            gambar: gambar
        };

        tampilkanPesan("Produk berhasil diperbarui!");

    }

    simpanProduk();

    tampilkanSemuaProduk();

    resetForm();

}

// MENGEDIT PRODUK
function editProduk(id) {

    const item = produk.find(p => {
        return Number(p.id) === Number(id);
    });

    if (!item) return;

    idEdit = item.id;

    document.getElementById("namaProduk").value = item.nama;

    document.getElementById("hargaProduk").value = item.harga;

    document.getElementById("stokProduk").value = item.stok;

    document.getElementById("gambarProduk").value = item.gambar;

    document.getElementById("judulForm").textContent =
        "Edit Produk";

    document.getElementById("btnSimpan").textContent =
        "Simpan Perubahan";

    document.getElementById("btnBatal").hidden = false;

    document.getElementById("namaProduk").focus();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}

// MENGHAPUS PRODUK
function hapusProduk(id) {

    const item = produk.find(p => {
        return Number(p.id) === Number(id);
    });

    if (!item) return;

    const konfirmasi = confirm(
        `Apakah kamu yakin ingin menghapus ${item.nama}?`
    );

    if (!konfirmasi) return;

    produk = produk.filter(p => {
        return Number(p.id) !== Number(id);
    });

    simpanProduk();

    tampilkanSemuaProduk();

    tampilkanPesan("Produk berhasil dihapus!");

}

// MEMPERBARUI SELURUH TAMPILAN
function tampilkanSemuaProduk() {

    tampilkanRingkasan();

    tampilkanProduk();

}

// EVENT LISTENER
document.addEventListener("DOMContentLoaded", function() {

    // Menampilkan data awal
    tampilkanSemuaProduk();

    // Event submit form
    document.getElementById("formProduk").addEventListener(
        "submit",
        prosesFormProduk
    );

    // Event tombol batal edit
    document.getElementById("btnBatal").addEventListener(
        "click",
        resetForm
    );

    // Event tombol edit dan hapus
    document.getElementById("productGrid").addEventListener(
        "click",
        function(event) {

            const id = event.target.dataset.id;

            if (!id) return;

            if (event.target.classList.contains("btn-edit")) {
                editProduk(id);
            }

            if (event.target.classList.contains("btn-delete")) {
                hapusProduk(id);
            }

        }
    );

    // PENCARIAN MENGGUNAKAN JQUERY
    $("#searchProduk").on("keyup", function() {

        const keyword = $(this).val().toLowerCase();

        const hasilPencarian = produk.filter(item => {
            return item.nama.toLowerCase().includes(keyword);
        });

        tampilkanProduk(hasilPencarian);

    });

});

// MENYIMPAN DATA AWAL
simpanProduk();