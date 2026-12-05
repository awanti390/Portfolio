
// Mobile navigation
const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');

menu?.addEventListener('click', () => {
    if (nav) {
        const open = nav.classList.toggle('open');
        menu.setAttribute('aria-expanded', String(open));
    }
});


// Project filters
document.querySelectorAll('[data-filter]').forEach(button => {

    button.addEventListener('click', () => {

        document.querySelectorAll('[data-filter]').forEach(b => {
            b.setAttribute('aria-pressed', String(b === button));
        });

        document.querySelectorAll('[data-category]').forEach(card => {

            const categories = card.dataset.category
                .split(',')
                .map(category => category.trim());

            card.hidden =
                button.dataset.filter !== 'All' &&
                !categories.includes(button.dataset.filter);

        });

    });

});


// Print resume
document.querySelector('#print')?.addEventListener('click', () => {
    window.print();
});


// Load project cover images
document.querySelectorAll('[data-image]').forEach(el => {

    const imagePath = el.dataset.image
        .trim()
        .replace(/\\/g, '/');

    const image = new Image();

    image.alt = el.dataset.alt || 'Project dashboard';

    image.onload = () => {

        if (el.tagName === 'IMG') {

            el.src = image.src;
            el.alt = image.alt;

        } else {

            image.style.width = '100%';
            image.style.height = '100%';
            image.style.objectFit = 'contain';
            image.style.display = 'block';

            el.replaceChildren(image);

        }

        console.log('Image loaded:', image.src);

    };

    image.onerror = () => {

        console.error('Failed to load image:', image.src);

    };

    image.src = new URL(imagePath, document.baseURI).href;

});
