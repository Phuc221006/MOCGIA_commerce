(() => {
  const toggle = document.querySelector('.menu-toggle');
  const menu = document.querySelector('#mobile-nav');
  if (toggle && menu) {
    menu.hidden = true;
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      menu.hidden = open;
    });
    menu.addEventListener('click', event => {
      const link = event.target.closest('a');
      if (link) {
        const destination = document.querySelector(link.getAttribute('href'));
        menu.hidden = true;
        toggle.setAttribute('aria-expanded', 'false');
        if (destination) {
          event.preventDefault();
          destination.setAttribute('tabindex', '-1');
          location.hash = link.getAttribute('href');
          destination.focus();
        } else { toggle.focus(); }
      }
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !menu.hidden) { menu.hidden = true; toggle.setAttribute('aria-expanded', 'false'); toggle.focus(); }
    });
  }
  const form = document.querySelector('.search-form');
  const search = document.querySelector('#product-search');
  const status = document.querySelector('.search-status');
  const products = Array.from(document.querySelectorAll('.product'));
  if (form && search && status) {
    form.addEventListener('submit', event => {
      event.preventDefault();
      const query = search.value.trim().toLocaleLowerCase('vi');
      let count = 0;
      for (const product of products) {
        const matched = !query || product.dataset.search.toLocaleLowerCase('vi').includes(query) || product.textContent.toLocaleLowerCase('vi').includes(query);
        product.hidden = !matched;
        if (matched) count++;
      }
      status.textContent = query ? (count ? `Tìm thấy ${count} mẫu minh họa.` : 'Không tìm thấy mẫu minh họa. Hãy thử từ khóa khác.') : 'Đang hiển thị tất cả mẫu minh họa.';
    });
  }
})();
