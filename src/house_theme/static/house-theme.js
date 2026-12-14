(function () {
    // Config comes from data- attributes on this <script> tag
    // (house_theme/scripts.html); window.HOUSE_THEME still works if set.
    const el = document.currentScript;
    let config = window.HOUSE_THEME || {};
    if (!window.HOUSE_THEME && el && el.dataset.emojis) {
        try {
            config = {
                key: el.dataset.themeKey,
                emojis: JSON.parse(el.dataset.emojis),
                direction: el.dataset.direction,
                particles: el.dataset.particles
            };
        } catch (e) { config = {}; }
    }
    const settings = document.querySelector('.house-settings');
    const root = document.documentElement;
    const dark = matchMedia('(prefers-color-scheme: dark)');

    const legacyKey = 'house-theme-particles';

    function read(key) {
        try { return localStorage.getItem(key); }
        catch { return null; }
    }

    function save(key, value) {
        try { localStorage.setItem(key, value); }
        catch { /* Keep this page's selection when storage is blocked. */ }
    }

    function applyPalette() {
        const scheme = settings.querySelector('[name=scheme]')?.value || el.dataset.scheme;
        root.dataset.scheme = scheme === 'system' ? (dark.matches ? 'dark' : 'light') : scheme;
        const key = settings.querySelector('[name=palette]').value;
        root.dataset.houseTheme = key === 'auto' ? el.dataset.themeKey : key;
    }

    if (settings) {
        settings.querySelectorAll('select').forEach(select => {
            const saved = read('house-theme-' + select.name);
            if ([...select.options].some(option => option.value === saved)) select.value = saved;
            select.addEventListener('change', () => {
                if (select === effects) return setEffects(select.value);
                save('house-theme-' + select.name, select.value);
                if (select.name === 'palette') renderEffects();
                applyPalette();
            });
        });
        dark.addEventListener('change', applyPalette);
        applyPalette();
        settings.hidden = false;
    }

    const birthday = JSON.parse(el?.dataset.birthday || '[]');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const effects = settings?.querySelector('[name=effects]');
    const toggles = document.querySelectorAll('[data-house-particles-toggle]');
    const allowed = config.particles !== 'off' && el?.dataset.particles !== 'off';
    let mode = read(legacyKey) === 'off' ? 'minimal' : effects?.value || 'full';
    let emojis;
    let scene;

    function setEffects(value) {
        mode = value;
        save('house-theme-effects', mode);
        save(legacyKey, mode === 'minimal' ? 'off' : 'on');
        renderEffects();
    }

    function particle(kind) {
        const node = document.createElement('span');
        node.className = 'particle particle-' + kind;
        node.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        node.setAttribute('aria-hidden', 'true');
        return node;
    }

    function buildScene(direction) {
        scene = document.createElement('div');
        scene.className = 'particle-overlay';
        scene.setAttribute('aria-hidden', 'true');
        for (let i = 0; i < 14; i++) {
            const node = particle(direction === 'rise' ? 'rise' : 'fall');
            const duration = 9 + Math.random() * 8;
            node.style.left = Math.random() * 100 + '%';
            node.style.fontSize = 14 + Math.random() * 14 + 'px';
            node.style.animationDuration = duration + 's';
            node.style.animationDelay = -Math.random() * duration + 's';
            node.style.setProperty('--drift', Math.random() * 140 - 70 + 'px');
            scene.append(node);
        }
        document.body.append(scene);
    }

    function celebrate(event) {
        if (event.target.closest('.house-settings, [data-house-particles-toggle]')) return;
        const full = mode === 'full';
        for (let i = 0; i < (full ? 9 : 1); i++) {
            const node = particle('burst');
            if (full && i === 0 && birthday.length) node.textContent = birthday[0];
            const angle = Math.random() * Math.PI * 2;
            const distance = 55 + Math.random() * 95;
            node.style.left = event.clientX + 'px';
            node.style.top = event.clientY + 'px';
            node.style.setProperty('--dx', full ? Math.cos(angle) * distance + 'px' : '0px');
            node.style.setProperty('--dy', full ? Math.sin(angle) * distance + 'px' : '-12px');
            if (!full) node.style.animationName = 'house-fade';
            node.addEventListener('animationend', () => node.remove());
            node.addEventListener('animationcancel', () => node.remove());
            document.body.append(node);
        }
    }

    function renderEffects() {
        document.removeEventListener('click', celebrate);
        scene?.remove();
        document.querySelectorAll('.particle-burst').forEach(node => node.remove());

        const option = settings?.querySelector('[name=palette] option:checked');
        const override = option && option.value !== 'auto';
        emojis = override ? JSON.parse(option.dataset.emojis).concat(birthday)
                          : config.emojis || [];
        const enabled = allowed && !reduced.matches && mode !== 'minimal' && emojis.length > 0;
        if (effects) {
            effects.value = mode;
            effects.disabled = !allowed || reduced.matches;
            settings.querySelector('small').hidden = !reduced.matches;
        }
        toggles.forEach(button => {
            button.disabled = !allowed || reduced.matches || !emojis.length;
            button.setAttribute('aria-pressed', String(enabled));
            button.title = enabled ? 'Turn off decorations' : 'Turn on decorations';
            button.setAttribute('aria-label', button.title);
            button.classList.toggle('is-off', !enabled);
        });
        if (!enabled) return;
        if (mode === 'full') buildScene(override ? option.dataset.direction : config.direction);
        document.addEventListener('click', celebrate);
    }

    toggles.forEach(button => button.addEventListener('click', event => {
        event.preventDefault();
        if (!button.disabled) setEffects(mode === 'minimal' ? 'full' : 'minimal');
    }));
    reduced.addEventListener('change', renderEffects);
    renderEffects();
})();
