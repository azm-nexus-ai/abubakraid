(() => {
  const menu = document.querySelector('.toggle');
  const header = document.querySelector('header');
  const groups = document.querySelectorAll('.nav-group');
  const closeNav = () => {
    menu.setAttribute('aria-expanded', 'false');
    groups.forEach((g) => (g.open = false));
  };
  menu.addEventListener('click', () => {
    if (menu.getAttribute('aria-expanded') === 'true') closeNav();
    else menu.setAttribute('aria-expanded', 'true');
  });
  groups.forEach((g) =>
    g.addEventListener('toggle', () => {
      if (g.open)
        groups.forEach((other) => {
          if (other !== g) other.open = false;
        });
    }),
  );
  function outside(event) {
    if (!header.contains(event.target)) closeNav();
    groups.forEach((g) => {
      if (!g.contains(event.target)) g.open = false;
    });
  }
  document.addEventListener('click', outside);
  document.addEventListener('focusin', outside);
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const group = document.querySelector('.nav-group[open]');
    if (group) {
      group.open = false;
      group.querySelector('summary').focus();
    } else if (menu.getAttribute('aria-expanded') === 'true') {
      closeNav();
      menu.focus();
    }
  });
  matchMedia('(max-width: 1000px)').addEventListener('change', closeNav);

  const dialog = document.querySelector('dialog');
  if (dialog?.showModal) {
    dialog.querySelector('.dismiss').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (e) => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        dialog.close();
    });
    document.querySelectorAll('[data-film]').forEach((a) =>
      a.addEventListener('click', (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        const panel = dialog.querySelector(`[data-movie="${a.dataset.film}"]`);
        const film = panel.querySelector('video');
        panel.hidden = false;
        if (!film.src) film.src = film.dataset.src;
        dialog.showModal();
        film.play().catch(() => {
          /* Native controls remain available. */
        });
        dialog.addEventListener(
          'close',
          () => {
            film.pause();
            film.currentTime = 0;
            panel.hidden = true;
          },
          { once: true },
        );
      }),
    );
    if (dialog.classList.contains('viewer')) {
      const photos = Array.from(document.querySelectorAll('.photos a'));
      const image = dialog.querySelector('img');
      let current = 0;
      function show(index) {
        current = (index + photos.length) % photos.length;
        const photo = photos[current];
        image.src = photo.href;
        image.alt = photo.querySelector('img').alt;
        dialog.querySelector('figcaption').textContent = photo.textContent.trim() + ' — ' + image.alt;
        dialog.querySelector('.controls span').textContent = `${current + 1} / ${photos.length}`;
      }
      photos.forEach((a, i) =>
        a.addEventListener('click', (e) => {
          if (e.ctrlKey || e.metaKey || e.shiftKey) return;
          e.preventDefault();
          show(i);
          dialog.showModal();
        }),
      );
      dialog.querySelector('.controls button').onclick = () => show(current - 1);
      dialog.querySelector('.controls button:last-child').onclick = () => show(current + 1);
      dialog.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') show(current - 1);
        if (e.key === 'ArrowRight') show(current + 1);
      });
    }
  }
  const copy = document.querySelector('.copy');
  if (copy && navigator.clipboard) {
    copy.hidden = false;
    copy.onclick = async () => {
      const note = document.querySelector('.copy-status');
      try {
        await navigator.clipboard.writeText(document.querySelector('.address').textContent);
        note.textContent = 'Address copied.';
      } catch {
        note.textContent = 'Select the email address above to copy it.';
      }
    };
  }
})();
