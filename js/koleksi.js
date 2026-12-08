
// ==========================================
// INISIALISASI HALAMAN KOLEKSI RATERRA
// ==========================================

rtInitShell();


// ==========================================
// PENGELOMPOKAN KATEGORI PRODUK
// ==========================================

function getKategoriProduk(produk) {
    const nama = produk.name.toLowerCase();

    if (nama.includes('ayunan') || nama.includes('hanging')) {
        return 'Ayunan Gantung';
    }

    if (nama.includes('set')) {
        return 'Set Furnitur';
    }

    if (nama.includes('daybed') || nama.includes('laying bed') ||
        nama.includes('lige rattan')) {
        return 'Daybed';
    }

    if (nama.includes('sofa')) {
        return 'Sofa';
    }

    if (nama.includes('bench') || nama.includes('bangku')) {
        return 'Bangku Rotan';
    }

    if (nama.includes('meja') || nama.includes('table')) {
        return 'Meja Rotan';
    }

    if (nama.includes('kursi') || nama.includes('bar rotan')) {
        return 'Kursi Rotan';
    }

    if (nama.includes('tempat tidur bayi')) {
        return 'Tempat Tidur Bayi';
    }

    return produk.category;
}


// ==========================================
// DATA KATEGORI
// ==========================================

const categories = [
    'Semua',
    ...new Set(
        RATERRA_PRODUCTS.map(p => getKategoriProduk(p))
    )
];


// ==========================================
// PENGATURAN HALAMAN
// ==========================================

const PRODUCTS_PER_PAGE = 12;

let selected = 'Semua';
let currentPage = 1;


// ==========================================
// ELEMEN HTML
// ==========================================

const search = document.getElementById('search');
const filters = document.getElementById('filters');
const products = document.getElementById('products');
const count = document.getElementById('count');
const empty = document.getElementById('empty');
const reset = document.getElementById('reset');


// ==========================================
// MEMBUAT TEMPAT PAGINATION
// ==========================================

const pagination = document.createElement('div');

pagination.id = 'pagination';
pagination.className = 'rt-pagination';

products.insertAdjacentElement('afterend', pagination);


// ==========================================
// FILTER DAN PENCARIAN PRODUK
// ==========================================

function getFilteredProducts() {

    const keyword = search.value.trim().toLowerCase();

    return RATERRA_PRODUCTS.filter(produk => {

        const kategori = getKategoriProduk(produk);

        const matchCategory =
            selected === 'Semua' ||
            kategori === selected;

        const searchableText = `
            ${produk.name}
            ${produk.category}
            ${kategori}
            ${produk.description}
        `.toLowerCase();

        const matchSearch =
            searchableText.includes(keyword);

        return matchCategory && matchSearch;

    });

}


// ==========================================
// MENAMPILKAN PRODUK
// ==========================================

function render() {

    const items = getFilteredProducts();

    const totalProducts = items.length;

    const totalPages = Math.ceil(
        totalProducts / PRODUCTS_PER_PAGE
    );

    currentPage = Math.max(
        1,
        Math.min(currentPage, totalPages || 1)
    );

    const startIndex =
        (currentPage - 1) * PRODUCTS_PER_PAGE;

    const endIndex =
        startIndex + PRODUCTS_PER_PAGE;

    const displayedProducts =
        items.slice(startIndex, endIndex);


    // Menampilkan kartu produk

    products.innerHTML =
        displayedProducts.map(rtCard).join('');


    // Menampilkan jumlah produk

    if (totalProducts === 0) {

        count.textContent = 'Tidak ada produk ditemukan';

    } else {

        count.textContent =
            `Menampilkan ${startIndex + 1}–${Math.min(
                endIndex,
                totalProducts
            )} dari ${totalProducts} produk`;

    }


    // Menampilkan pesan jika produk kosong

    empty.hidden = totalProducts !== 0;


    // Mengatur kategori aktif

    filters.querySelectorAll('button').forEach(button => {

        button.setAttribute(
            'aria-pressed',
            String(button.dataset.category === selected)
        );

    });


    // Menampilkan pagination

    renderPagination(totalPages);

}


// ==========================================
// MEMBUAT FILTER KATEGORI
// ==========================================

filters.innerHTML = categories.map(category => `

    <button
        type="button"
        class="rt-filter"
        data-category="${category}"
        aria-pressed="false">

        ${category}

    </button>

`).join('');


// ==========================================
// KLIK FILTER KATEGORI
// ==========================================

filters.addEventListener('click', event => {

    const button = event.target.closest('button');

    if (!button) return;

    selected = button.dataset.category;

    currentPage = 1;

    render();

});


// ==========================================
// PENCARIAN PRODUK
// ==========================================

search.addEventListener('input', () => {

    currentPage = 1;

    render();

});


// ==========================================
// RESET PENCARIAN
// ==========================================

reset.addEventListener('click', () => {

    selected = 'Semua';

    search.value = '';

    currentPage = 1;

    render();

});


// ==========================================
// MEMBUAT TOMBOL PAGINATION
// ==========================================

function renderPagination(totalPages) {

    pagination.innerHTML = '';

    pagination.hidden = totalPages <= 1;

    if (totalPages <= 1) return;

    let buttons = '';


    // Tombol sebelumnya

    buttons += `

        <button
            type="button"
            class="rt-page-btn"
            data-page="${currentPage - 1}"
            aria-label="Halaman sebelumnya"
            ${currentPage === 1 ? 'disabled' : ''}>

            ← Sebelumnya

        </button>

    `;


    // Tombol nomor halaman

    for (let page = 1; page <= totalPages; page++) {

        buttons += `

            <button
                type="button"
                class="rt-page-btn ${page === currentPage ? 'active' : ''}"
                data-page="${page}"
                ${page === currentPage ? 'aria-current="page"' : ''}>

                ${page}

            </button>

        `;

    }


    // Tombol selanjutnya

    buttons += `

        <button
            type="button"
            class="rt-page-btn"
            data-page="${currentPage + 1}"
            aria-label="Halaman selanjutnya"
            ${currentPage === totalPages ? 'disabled' : ''}>

            Selanjutnya →

        </button>

    `;

    pagination.innerHTML = buttons;

}


// ==========================================
// INTERAKSI TOMBOL PAGINATION
// ==========================================

pagination.addEventListener('click', event => {

    const button = event.target.closest('button');

    if (!button || button.disabled) return;

    const nextPage = Number(button.dataset.page);

    const totalPages = Math.ceil(
        getFilteredProducts().length / PRODUCTS_PER_PAGE
    );

    if (nextPage < 1 || nextPage > totalPages) return;

    currentPage = nextPage;

    render();

    products.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });

});


// ==========================================
// MENJALANKAN HALAMAN KOLEKSI
// ==========================================

render();
