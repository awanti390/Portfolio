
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
            b.classList.toggle('active', b === button);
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

// ============================
// CUTE WALKING PUPPY
// ============================

(() => {

    // Show the puppy only on the homepage
    const page = window.location.pathname.split('/').pop();

    if (!document.querySelector('.single-page-main') && page !== '' && page !== 'index.html') {
        return;
    }

    const puppy = document.createElement('div');

    puppy.id = 'portfolio-puppy';

    puppy.innerHTML = `
        <button id="puppy-button"
                type="button"
                aria-label="Say hello to the puppy">

            <svg viewBox="0 0 110 90">

                <g class="puppy-body"
                   stroke="#875c3c"
                   stroke-width="1.5"
                   stroke-linecap="round">

                    <!-- Tail -->

                    <path class="puppy-tail"
                          d="M27 46 Q7 45 13 25"
                          fill="none"
                          stroke="#c68b53"
                          stroke-width="9"/>

                    <!-- Back legs -->

                    <path class="puppy-leg alternate"
                          d="M42 60 v17 M74 58 v18"
                          stroke="#b47b49"
                          stroke-width="10"/>

                    <!-- Body -->

                    <ellipse cx="48"
                             cy="51"
                             rx="29"
                             ry="19"
                             fill="#dca66d"/>

                    <!-- Front legs -->

                    <path class="puppy-leg"
                          d="M30 61 v17 M63 61 v17"
                          stroke="#dca66d"
                          stroke-width="11"/>

                    <!-- Head -->

                    <circle cx="77"
                            cy="31"
                            r="23"
                            fill="#e0ac75"/>

                    <!-- Floppy ear -->

                    <path d="M63 13 Q44 7 49 36
                             Q54 50 64 31 Z"
                          fill="#aa7044"/>

                    <!-- Muzzle -->

                    <ellipse cx="93"
                             cy="40"
                             rx="14"
                             ry="10"
                             fill="#f7dfbd"/>

                    <!-- Nose -->

                    <circle cx="101"
                            cy="35"
                            r="4"
                            fill="#382b24"
                            stroke="none"/>

                    <!-- Eye -->

                    <circle cx="81"
                            cy="26"
                            r="3.4"
                            fill="#382b24"
                            stroke="none"/>

                    <circle cx="82"
                            cy="25"
                            r="1"
                            fill="white"
                            stroke="none"/>

                    <!-- Blush -->

                    <ellipse cx="75"
                             cy="38"
                             rx="5"
                             ry="3"
                             fill="#e8a19a"
                             stroke="none"/>

                    <!-- Smile -->

                    <path d="M92 44 q5 5 9 0"
                          fill="none"/>

                    <!-- Navy blue collar -->

                    <path d="M65 51 l21 3"
                          stroke="#243c50"
                          stroke-width="6"/>

                    <!-- Golden collar tag -->

                    <circle cx="76"
                            cy="57"
                            r="4"
                            fill="#eac568"/>

                </g>

            </svg>

        </button>
    `;

    document.body.appendChild(puppy);


    // Create speech bubble

    const message = document.createElement('div');

    message.id = 'puppy-message';
    message.hidden = true;

    message.setAttribute('role', 'status');

    document.body.appendChild(message);


    // Cute messages

    const puppyMessages = [

        "Woof! Welcome to my human's portfolio! 🐾",

        "I'm pawsitive you'll love these projects!",

        "My human turns data into insights. I turn treats into happiness!",

        "Have you explored the Power BI dashboards yet?",

        "Currently analysing the probability of getting treats.",

        "Hire my human. I need more biscuits! 🐶",

        "Thanks for visiting! Sending virtual puppy hugs."

    ];

    let messageIndex = 0;
    let messageTimer;


    // Show message when puppy is clicked

    document.getElementById('puppy-button')
        .addEventListener('click', () => {

            message.textContent =
                puppyMessages[
                    messageIndex % puppyMessages.length
                ];

            messageIndex++;

            message.hidden = false;

            clearTimeout(messageTimer);

            messageTimer = setTimeout(() => {
                message.hidden = true;
            }, 5000);

        });


    // Create hide/show button

    const toggle = document.createElement('button');

    toggle.id = 'puppy-toggle';
    toggle.type = 'button';
    toggle.textContent = '🐾 Hide puppy';

    toggle.setAttribute('aria-pressed', 'false');

    document.body.appendChild(toggle);

    let puppyVisible = true;

    toggle.addEventListener('click', () => {

        puppyVisible = !puppyVisible;

        puppy.style.display =
            puppyVisible ? '' : 'none';

        message.hidden = true;

        toggle.textContent = puppyVisible
            ? '🐾 Hide puppy'
            : '🐾 Show puppy';

        toggle.setAttribute(
            'aria-pressed',
            String(!puppyVisible)
        );

    });

})();

// ============================
// PUPPY CURSOR FOLLOWING
// ============================

(() => {

    const puppy = document.getElementById(
        'portfolio-puppy'
    );

    const message = document.getElementById(
        'puppy-message'
    );

    if (!puppy) return;


    // Puppy settings

    const SPEED = 6;
    const FOLLOW_DISTANCE = 35;
    const PAW_INTERVAL = 200;

    const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    );


    // Initial position

    let x = 30;
    let y = Math.max(0, window.innerHeight - 110);

    let targetX = x;
    let targetY = y;

    let direction = 1;
    let lastPawTime = 0;
    let lastFrameTime = 0;


    // Track cursor position

    function updateTarget(event) {

        targetX = event.clientX - 50;
        targetY = event.clientY + FOLLOW_DISTANCE;

    }

    document.addEventListener(
        'pointermove',
        updateTarget
    );

    document.addEventListener(
        'pointerdown',
        updateTarget
    );


    // Keep puppy inside the screen

    function clampPosition() {

        const width = puppy.offsetWidth || 100;
        const height = puppy.offsetHeight || 85;

        targetX = Math.max(
            0,
            Math.min(
                window.innerWidth - width,
                targetX
            )
        );

        targetY = Math.max(
            0,
            Math.min(
                window.innerHeight - height,
                targetY
            )
        );

        x = Math.max(
            0,
            Math.min(window.innerWidth - width, x)
        );

        y = Math.max(
            0,
            Math.min(window.innerHeight - height, y)
        );

    }


    // Create cute paw prints

    function createPawprint() {

        const paw = document.createElement('span');

        paw.className = 'puppy-pawprint';

        paw.textContent = '🐾';

        paw.setAttribute('aria-hidden', 'true');

        paw.style.left = (x + 35) + 'px';
        paw.style.top = (y + 65) + 'px';

        document.body.appendChild(paw);

        setTimeout(() => {
            paw.remove();
        }, 2000);

    }


    // Smooth movement

    function animatePuppy(time) {

        const delta = lastFrameTime
            ? Math.min((time - lastFrameTime) / 16.67, 2)
            : 1;

        lastFrameTime = time;

        if (
            puppy.style.display === 'none' ||
            reducedMotion.matches
        ) {

            puppy.classList.remove('running');

            requestAnimationFrame(animatePuppy);

            return;

        }

        clampPosition();

        const dx = targetX - x;
        const dy = targetY - y;

        const distance = Math.hypot(dx, dy);


        if (distance > 6) {

            const movement = Math.min(
                SPEED * delta,
                distance * 0.1 * delta,
                distance
            );

            x += (dx / distance) * movement;
            y += (dy / distance) * movement;


            // Change facing direction

            if (Math.abs(dx) > 3) {

                direction = dx > 0 ? 1 : -1;

            }

            puppy.classList.add('running');


            // Leave paw prints while running

            if (time - lastPawTime > PAW_INTERVAL) {

                createPawprint();

                lastPawTime = time;

            }

        } else {

            puppy.classList.remove('running');

        }


        // Update puppy position

        puppy.style.transform =
            `translate3d(${x}px, ${y}px, 0)
             scaleX(${direction})`;


        // Speech bubble follows puppy

        if (message && !message.hidden) {

            const bubbleWidth = message.offsetWidth;

            message.style.left = Math.max(
                8,
                Math.min(
                    window.innerWidth - bubbleWidth - 8,
                    x + 50 - bubbleWidth / 2
                )
            ) + 'px';

            message.style.top = Math.max(
                8,
                y - message.offsetHeight - 10
            ) + 'px';

        }

        requestAnimationFrame(animatePuppy);

    }


    // Initial position

    puppy.style.transform =
        `translate3d(${x}px, ${y}px, 0)`;


    window.addEventListener(
        'resize',
        clampPosition
    );

    requestAnimationFrame(animatePuppy);

})();

// Keep sticky navigation aligned with the visible section.
(() => {
 const header = document.querySelector('.single-page-header');
 if (!header) return;
 const links = [...header.querySelectorAll('#nav a')];
 const sections = links.map(link => document.getElementById(link.hash.slice(1)));
 function syncNavigation() {
   const offset = header.getBoundingClientRect().height + 20;
   document.documentElement.style.setProperty('--portfolio-nav-offset', `${offset}px`);
   let active = 0;
   sections.forEach((section, i) => { if (section && section.getBoundingClientRect().top <= offset + 15) active = i; });
   if (window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4) active = links.length - 1;
   links.forEach((link,i) => i === active ? link.setAttribute('aria-current','location') : link.removeAttribute('aria-current'));
 }
 window.addEventListener('scroll', syncNavigation, {passive:true});
 window.addEventListener('resize', syncNavigation);
 if ('ResizeObserver' in window) new ResizeObserver(syncNavigation).observe(header);
 syncNavigation();
})();

// Step 1: Homepage typing animation
(() => {
    const target = document.getElementById('heroTyped');
    if (!target) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const phrases = ['Data Analyst', 'Business Analyst', 'Turning Data into Insights', 'Building Data-Driven Solutions'];
    let index = 0, length = phrases[0].length, deleting = true, timer;
    function tick() {
        if (motion.matches) { target.textContent = phrases[0]; return; }
        const phrase = phrases[index];
        length += deleting ? -1 : 1;
        target.textContent = phrase.slice(0, length);
        let delay = deleting ? 45 : 80;
        if (!deleting && length === phrase.length) { deleting = true; delay = 1800; }
        else if (deleting && length === 0) { deleting = false; index = (index + 1) % phrases.length; delay = 300; }
        timer = setTimeout(tick, delay);
    }
    function reset() {
        clearTimeout(timer);
        index = 0; length = phrases[0].length; deleting = true;
        target.textContent = phrases[0];
        if (!motion.matches) timer = setTimeout(tick, 1800);
    }
    motion.addEventListener('change', reset);
    reset();
})();
// ============================
// INTERACTIVE TECHNICAL TOOLKIT
// ============================

(() => {

    const skillCards = document.querySelectorAll('.skill-card');

    const description = document.getElementById(
        'skill-description'
    );

    if (!skillCards.length || !description) return;

    function showSkill(card) {

        skillCards.forEach(item => {
            item.classList.remove('active');
        });

        card.classList.add('active');

        const skillName = card.querySelector('span').textContent;

        description.textContent =
            skillName + ' — ' + card.dataset.description;
    }

    skillCards.forEach(card => {

        card.addEventListener('mouseenter', () => {
            showSkill(card);
        });

        card.addEventListener('click', () => {
            showSkill(card);
        });

        card.addEventListener('focus', () => {
            showSkill(card);
        });

    });

})();
// ============================
// SCROLL REVEAL ANIMATIONS
// ============================

(() => {

    if (!document.querySelector('.single-page-main')) {
        return;
    }

    if (!('IntersectionObserver' in window)) {
        return;
    }

    if (window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    ).matches) {
        return;
    }

    const elements = document.querySelectorAll(`
        #about > .eyebrow,
        #about > .section-headline,
        #about .detail > section,
        .technical-toolkit,
        .process .section-line,
        .process-grid > div,
        #projects > .projects-heading,
        #projects > .projects-subtitle,
        .portfolio-project,
        #experience > .eyebrow,
        #experience > .section-headline,
        #experience .job,
        .editorial-cta,
        #contact > .eyebrow,
        #contact > .section-headline,
        #contact > .intro,
        #contact .detail > section,
        #contact .detail > aside
    `);

    const observer = new IntersectionObserver(
        (entries) => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add(
                        'revealed'
                    );

                    observer.unobserve(entry.target);
                }

            });

        },
        {
            threshold: 0.05
        }
    );

    elements.forEach(element => {

        element.classList.add('scroll-reveal');

        observer.observe(element);

    });

    // Sequential animation for grouped elements

    const groups = document.querySelectorAll(`
        .process-grid,
        .projects-grid
    `);

    groups.forEach(group => {

        Array.from(group.children).forEach(
            (child, index) => {

                child.style.setProperty(
                    '--reveal-delay',
                    `${Math.min(index * 120, 360)}ms`
                );

            }
        );

    });

})();

// Step 6: Persist theme across portfolio pages.
(() => {
    const root = document.documentElement;
    let dark = root.dataset.theme === 'dark';
    try { dark = localStorage.getItem('portfolio-theme') === 'dark'; } catch (_) {}
    let toggle = document.getElementById('theme-toggle');
    if (!toggle) {
        const header = document.querySelector('header');
        if (header) {
            toggle = document.createElement('button');
            toggle.id = 'theme-toggle';
            toggle.className = 'theme-toggle';
            toggle.type = 'button';
            header.appendChild(toggle);
        }
    }
    function applyTheme() {
        root.dataset.theme = dark ? 'dark' : 'light';
        if (!toggle) return;
        toggle.textContent = dark ? '☀' : '☾';
        const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
        toggle.setAttribute('aria-label', label);
        toggle.title = label;
        toggle.setAttribute('aria-pressed', String(dark));
        toggle.hidden = false;
    }
    applyTheme();
    toggle?.addEventListener('click', () => {
        dark = !dark;
        applyTheme();
        try { localStorage.setItem('portfolio-theme', dark ? 'dark' : 'light'); } catch (_) {}
    });
})();
