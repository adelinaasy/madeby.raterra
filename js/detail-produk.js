
// ==========================================
// INISIALISASI HALAMAN DETAIL PRODUK
// ==========================================

rtInitShell();


// ==========================================
// MENGAMBIL DATA PRODUK BERDASARKAN ID
// ==========================================

const id = new URLSearchParams(location.search).get('id');

const p = RATERRA_PRODUCTS.find(item => item.id === id);

const detail = document.getElementById('detail');


// ==========================================
// JIKA PRODUK TIDAK DITEMUKAN
// ==========================================

if (!p) {

    detail.innerHTML = `
        <div class="rt-product-not-found">

            <h1>Produk Tidak Ditemukan</h1>

            <p>
                Silakan kembali ke halaman koleksi
                untuk memilih produk Raterra lainnya.
            </p>

            <a class="rt-btn" href="koleksi.html">
                Kembali ke Katalog
            </a>

        </div>
    `;

    document.getElementById('related-section').hidden = true;

    document.getElementById('crumb-name').textContent =
        'Produk tidak ditemukan';

} else {

    // ==========================================
    // JUDUL DAN BREADCRUMB
    // ==========================================

    document.title = p.name + ' | Raterra';

    document.getElementById('crumb-name').textContent =
        p.name;


    // ==========================================
    // DATA GALERI FOTO PRODUK
    // ==========================================

    const images = [...new Set([
        p.image,
        ...(Array.isArray(p.gallery) ? p.gallery : [])
    ].filter(Boolean))];

    let activeImage = 0;


    // ==========================================
    // SPESIFIKASI PRODUK
    // ==========================================

    const specs = [

        [
            'Harga',
            p.price || 'Konfirmasi via WhatsApp'
        ],

        [
            'Ketersediaan',
            p.stock || 'Konfirmasi ketersediaan'
        ],

        [
            'Dimensi',
            p.dimensions || 'Konfirmasi ukuran'
        ],

        [
            'Material',
            p.material || 'Konfirmasi material'
        ],

        [
            'Pengiriman',
            p.shipping || 'Konfirmasi biaya dan estimasi'
        ]

    ];


    // ==========================================
    // MEMBUAT THUMBNAIL FOTO
    // ==========================================

    const thumbnails = images.map((img, index) => `

        <button
            class="rt-thumb"
            type="button"
            data-index="${index}"
            aria-label="Lihat foto ${index + 1}"
            aria-pressed="${index === 0}">

            <img
                src="${rtImg(img)}"
                alt="Foto ${index + 1} ${p.name}"
                loading="lazy">

        </button>

    `).join('');


    // ==========================================
    // MENAMPILKAN HALAMAN DETAIL PRODUK
    // ==========================================

    detail.innerHTML = `

        <div class="rt-product-gallery">

            <div class="rt-gallery-main">

                <img
                    class="rt-main-image"
                    id="main-photo"
                    src="${rtImg(images[0])}"
                    alt="${p.name}">

                ${images.length > 1 ? `

                    <button
                        type="button"
                        class="rt-gallery-arrow rt-gallery-prev"
                        id="prev-photo"
                        aria-label="Foto sebelumnya">

                        &#10094;

                    </button>

                    <button
                        type="button"
                        class="rt-gallery-arrow rt-gallery-next"
                        id="next-photo"
                        aria-label="Foto selanjutnya">

                        &#10095;

                    </button>

                    <span
                        class="rt-image-counter"
                        id="image-counter">

                        1 / ${images.length}

                    </span>

                ` : ''}

            </div>


            ${images.length > 1 ? `

                <div class="rt-thumbs">

                    ${thumbnails}

                </div>

            ` : ''}


            ${p.ilustrasi ? `

                <p class="rt-note">

                    Gambar merupakan ilustrasi desain produk.
                    Silakan hubungi admin untuk konfirmasi
                    foto dan informasi produk sebenarnya.

                </p>

            ` : `

                <p class="rt-note">

                    Informasi foto dan spesifikasi produk
                    dapat dikonfirmasi melalui admin Raterra.

                </p>

            `}

        </div>


        <div class="rt-info">

            <p class="rt-eyebrow">

                ${p.category}

            </p>


            <h1>

                ${p.name}

            </h1>


            <p class="rt-product-description">

                ${p.description}

            </p>


            <dl class="rt-spec">

                ${specs.map(([key, value]) => `

                    <div>

                        <dt>${key}</dt>

                        <dd>${value}</dd>

                    </div>

                `).join('')}

            </dl>


            <div class="rt-care">

                <h3>Petunjuk Perawatan</h3>

                <ul>

                    <li>
                        Bersihkan debu secara berkala
                        menggunakan kain lembut atau sikat halus.
                    </li>

                    <li>
                        Hindari kelembapan yang berlebihan.
                    </li>

                    <li>
                        Hindari paparan sinar matahari langsung
                        dalam waktu lama.
                    </li>

                    <li>
                        Konfirmasikan petunjuk perawatan khusus
                        sesuai material dan finishing produk.
                    </li>

                </ul>

            </div>


            <button
                type="button"
                class="rt-btn rt-full"
                data-contact="${p.id}">

                Tanya Produk via WhatsApp

            </button>


            <p class="rt-note rt-contact-note">

                Konsultasikan harga, ukuran, ketersediaan,
                dan pengiriman produk bersama admin Raterra.

            </p>

        </div>

    `;


    // ==========================================
    // FUNGSI MENGGANTI FOTO UTAMA
    // ==========================================

    function changeImage(index) {

        activeImage =
            (index + images.length) % images.length;

        const mainPhoto =
            document.getElementById('main-photo');

        mainPhoto.src = rtImg(images[activeImage]);

        mainPhoto.alt =
            `${p.name} - Foto ${activeImage + 1}`;


        // Mengatur thumbnail aktif

        detail.querySelectorAll('.rt-thumb')
            .forEach((thumb, i) => {

                thumb.setAttribute(
                    'aria-pressed',
                    String(i === activeImage)
                );

            });


        // Memperbarui jumlah foto

        const counter =
            document.getElementById('image-counter');

        if (counter) {

            counter.textContent =
                `${activeImage + 1} / ${images.length}`;

        }

    }


    // ==========================================
    // INTERAKSI THUMBNAIL
    // ==========================================

    const thumbContainer =
        detail.querySelector('.rt-thumbs');

    if (thumbContainer) {

        thumbContainer.addEventListener('click', event => {

            const button =
                event.target.closest('.rt-thumb');

            if (!button) return;

            const index =
                Number(button.dataset.index);

            changeImage(index);

        });

    }


    // ==========================================
    // TOMBOL FOTO SEBELUMNYA
    // ==========================================

    const prevPhoto =
        document.getElementById('prev-photo');

    if (prevPhoto) {

        prevPhoto.addEventListener('click', () => {

            changeImage(activeImage - 1);

        });

    }


    // ==========================================
    // TOMBOL FOTO SELANJUTNYA
    // ==========================================

    const nextPhoto =
        document.getElementById('next-photo');

    if (nextPhoto) {

        nextPhoto.addEventListener('click', () => {

            changeImage(activeImage + 1);

        });

    }


    // ==========================================
    // MENENTUKAN KELOMPOK PRODUK
    // ==========================================

    function getProductGroup(product) {

        return product.image.includes('/')
            ? product.image.split('/')[0]
            : product.category;

    }


    // ==========================================
    // MENAMPILKAN PRODUK TERKAIT
    // ==========================================

    const otherProducts = RATERRA_PRODUCTS.filter(
        item => item.id !== p.id
    );

    const sameGroup = otherProducts.filter(
        item => getProductGroup(item) === getProductGroup(p)
    );

    const sameCategory = otherProducts.filter(
        item => item.category === p.category
    );

    const relatedProducts = [...new Set([

        ...sameGroup,
        ...sameCategory,
        ...otherProducts

    ])].slice(0, 3);


    const relatedContainer =
        document.getElementById('related');

    relatedContainer.innerHTML =
        relatedProducts.map(rtCard).join('');


    if (relatedProducts.length === 0) {

        document.getElementById('related-section').hidden =
            true;

    }

}
