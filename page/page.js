const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const root = document.documentElement;
const tray = document.querySelector('#tray');
const trayFill = document.querySelector('.tray-fill');
const trayValue = document.querySelector('#tray-value');
const paste = document.querySelector('#paste');
const pasteResult = document.querySelector('#paste-result');
const easing = 'cubic-bezier(.2, 0, 0, 1)';
const resetTimers = new WeakMap();
let lastCopied = null;
let lastButton = null;

function riseTitle() {
    const title = document.querySelector('h1');
    title.innerHTML = title.textContent.split(' ').map((word) => `<span>${word}</span>`).join(' ');

    const lineTops = [];
    for (const word of title.children) {
        if (!lineTops.includes(word.offsetTop)) lineTops.push(word.offsetTop);
        const delay = lineTops.indexOf(word.offsetTop) * 80;
        word.animate([{ opacity: 0, transform: 'translateY(.4em)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay, easing, fill: 'backwards' });
    }
}

function showLoadingFirst() {
    const stack = document.querySelector('.shot-stack');
    stack.classList.add('is-loading');
    addEventListener('load', () => setTimeout(() => stack.classList.remove('is-loading'), 600));
}

function flyToTray(button, what) {
    const from = button.getBoundingClientRect();
    const to = trayValue.getBoundingClientRect();
    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.ariaHidden = 'true';
    tag.textContent = what;
    tag.style.left = `${Math.min(from.left, innerWidth - 240)}px`;
    tag.style.top = `${from.top}px`;
    document.body.append(tag);

    const start = tag.getBoundingClientRect();
    const padding = parseFloat(getComputedStyle(tag).paddingLeft) + tag.clientLeft;
    const target = `translate(${to.left - start.left - padding}px, ${to.top + to.height / 2 - start.top - start.height / 2}px)`;
    const flight = tag.animate([{ transform: 'none' }, { transform: target, opacity: 1, offset: 0.85 }, { transform: target, opacity: 0 }], { duration: 320, easing });
    flight.onfinish = () => {
        tag.remove();
        tray.classList.add('is-full');
        trayFill.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 240, easing });
    };
}

function confirmOnButton(button) {
    const label = button.firstElementChild;
    button.dataset.label ??= label.textContent;
    label.textContent = 'copiado';
    button.classList.add('is-copied');

    clearTimeout(resetTimers.get(button));
    resetTimers.set(button, setTimeout(() => {
        label.textContent = button.dataset.label;
        button.classList.remove('is-copied');
    }, 2000));
}

async function copy(button) {
    const { copy: value, what } = button.dataset;
    lastButton = button;
    root.classList.add('tray-open');
    tray.classList.remove('is-full');

    try {
        await navigator.clipboard.writeText(value);
    } catch {
        trayValue.textContent = 'o navegador não deixou copiar';
        return;
    }

    lastCopied = value;
    trayValue.textContent = what;
    confirmOnButton(button);
    if (reducedMotion.matches) tray.classList.add('is-full');
    else flyToTray(button, what);
}

function checkPaste() {
    const value = paste.value.trim();
    const isMatch = value !== '' && value === lastCopied;
    pasteResult.classList.toggle('is-match', isMatch);

    if (value === '') pasteResult.textContent = '';
    else if (isMatch) pasteResult.textContent = 'É o mesmo valor que saiu do botão.';
    else if (lastCopied === null) pasteResult.textContent = 'Nada foi copiado aqui ainda. Use um dos botões da lista.';
    else pasteResult.textContent = 'Não é o último valor copiado nesta página.';

    pasteResult.scrollIntoView({ block: 'nearest', behavior: 'instant' });
}

function followSteps() {
    const steps = document.querySelectorAll('.step');
    const observer = new IntersectionObserver((entries) => {
        const current = entries.find((entry) => entry.isIntersecting);
        if (!current) return;
        for (const step of steps) step.classList.toggle('is-on', step === current.target.parentElement);
    }, { rootMargin: '-50% 0px' });

    for (const step of steps) observer.observe(step.firstElementChild);
}

for (const button of document.querySelectorAll('[data-copy]')) button.addEventListener('click', () => copy(button));
document.querySelector('#tray-close').addEventListener('click', () => {
    lastButton?.focus({ preventScroll: true });
    root.classList.remove('tray-open');
});
paste.addEventListener('input', checkPaste);

followSteps();
if (!reducedMotion.matches) {
    riseTitle();
    showLoadingFirst();
}
