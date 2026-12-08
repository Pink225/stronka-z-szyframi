(() => {
  'use strict';

  const root = document.documentElement;
  const themeToggle = document.querySelector('.theme-toggle');
  const menuToggle = document.querySelector('.menu-toggle');
  const navMenu = document.querySelector('.nav-menu');
  const form = document.querySelector('#cipher-form');
  const messageInput = document.querySelector('#message');
  const keyInput = document.querySelector('#key');
  const resultOutput = document.querySelector('#result');
  const messageCount = document.querySelector('#message-count');
  const keyCount = document.querySelector('#key-count');
  const formMessage = document.querySelector('#form-message');
  const runButton = document.querySelector('#run-cipher');
  const copyButton = document.querySelector('#copy-result');
  let mode = 'encrypt';
  root.classList.add('js');

  const setTheme = (theme) => {
    root.dataset.theme = theme;
    themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Włącz tryb jasny' : 'Włącz tryb ciemny');
    document.querySelector('meta[name="theme-color"]').setAttribute('content', theme === 'dark' ? '#202832' : '#f7f7f5');
  };

  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem('cryptolab-theme');
  } catch (error) {
    console.warn('Nie można odczytać zapisanego motywu.', error);
  }
  setTheme(savedTheme === 'light' || savedTheme === 'dark'
    ? savedTheme
    : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));

  themeToggle.addEventListener('click', () => {
    const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    try {
      localStorage.setItem('cryptolab-theme', nextTheme);
    } catch (error) {
      console.warn('Nie można zapisać preferencji motywu.', error);
    }
  });

  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Otwórz menu' : 'Zamknij menu');
    navMenu.classList.toggle('is-open', !isOpen);
  });

  navMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('is-open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Otwórz menu');
    });
  });

  const countLetters = (text) => (text.match(/[A-Za-z]/g) || []).length;
  const updateCounts = () => {
    const length = messageInput.value.length;
    messageCount.textContent = `${length} ${length === 1 ? 'znak' : 'znaków'}`;
    keyCount.textContent = `${countLetters(keyInput.value)} liter A–Z`;
    resultOutput.value = '';
    copyButton.disabled = true;
    formMessage.textContent = '';
    formMessage.removeAttribute('data-kind');
  };
  messageInput.addEventListener('input', updateCounts);
  keyInput.addEventListener('input', updateCounts);

  const updateMode = (nextMode) => {
    mode = nextMode;
    document.querySelectorAll('.mode-button').forEach((button) => {
      const active = button.dataset.mode === mode;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    runButton.textContent = mode === 'encrypt' ? 'Szyfruj wiadomość' : 'Deszyfruj wiadomość';
    messageInput.placeholder = mode === 'encrypt'
      ? 'Wpisz tekst do zaszyfrowania…'
      : 'Wpisz tekst do odszyfrowania…';
    formMessage.textContent = '';
    formMessage.removeAttribute('data-kind');
  };
  document.querySelectorAll('.mode-button').forEach((button) => {
    button.addEventListener('click', () => updateMode(button.dataset.mode));
  });

  const transform = (text, key, decrypt) => {
    let keyPosition = 0;
    return Array.from(text, (character) => {
      const code = character.charCodeAt(0);
      const isUpper = code >= 65 && code <= 90;
      const isLower = code >= 97 && code <= 122;
      if (!isUpper && !isLower) return character;

      const letterBase = isUpper ? 65 : 97;
      const plainValue = code - letterBase;
      const keyValue = key.charCodeAt(keyPosition % key.length) - 65;
      keyPosition += 1;
      const shifted = (plainValue + (decrypt ? -keyValue : keyValue) + 26) % 26;
      return String.fromCharCode(letterBase + shifted);
    }).join('');
  };

  const showMessage = (text, kind) => {
    formMessage.textContent = text;
    formMessage.dataset.kind = kind;
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = messageInput.value;
    const key = keyInput.value.toUpperCase().replace(/[^A-Z]/g, '');
    if (!text) {
      showMessage('Wpisz wiadomość, aby rozpocząć.', 'error');
      messageInput.focus();
      return;
    }
    if (!key) {
      showMessage('Klucz musi zawierać co najmniej jedną literę A–Z.', 'error');
      keyInput.focus();
      return;
    }
    resultOutput.value = transform(text, key, mode === 'decrypt');
    copyButton.disabled = false;
    showMessage(mode === 'encrypt' ? 'Wiadomość została zaszyfrowana.' : 'Wiadomość została odszyfrowana.', 'success');
  });

  document.querySelector('#example-fill').addEventListener('click', () => {
    messageInput.value = 'TAJEMNICA';
    keyInput.value = 'KOT';
    updateCounts();
    messageInput.focus();
    showMessage('Wstawiono tekst TAJEMNICA i klucz KOT.', 'success');
  });

  document.querySelector('#clear-tool').addEventListener('click', () => {
    form.reset();
    resultOutput.value = '';
    copyButton.disabled = true;
    updateCounts();
    showMessage('', '');
    formMessage.removeAttribute('data-kind');
    messageInput.focus();
  });

  const copyText = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const temporary = document.createElement('textarea');
    temporary.value = text;
    temporary.setAttribute('readonly', '');
    temporary.style.position = 'fixed';
    temporary.style.opacity = '0';
    document.body.appendChild(temporary);
    temporary.select();
    const copied = document.execCommand('copy');
    temporary.remove();
    if (!copied) throw new Error('Schowek odrzucił kopiowanie.');
  };

  copyButton.addEventListener('click', async () => {
    if (!resultOutput.value) return;
    try {
      await copyText(resultOutput.value);
      showMessage('Wynik skopiowano do schowka.', 'success');
    } catch (error) {
      showMessage('Nie udało się skopiować wyniku. Zaznacz go i skopiuj ręcznie.', 'error');
      console.error('Kopiowanie do schowka nie powiodło się.', error);
    }
  });

  document.querySelector('#year').textContent = String(new Date().getFullYear());

  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
  } else {
    document.querySelectorAll('.reveal').forEach((element) => element.classList.add('is-visible'));
  }

  if (typeof renderMathInElement === 'function') {
    renderMathInElement(document.body, {
      delimiters: [
        { left: '\\(', right: '\\)', display: false },
        { left: '\\[', right: '\\]', display: true }
      ],
      throwOnError: false
    });
  }

  updateCounts();
})();
