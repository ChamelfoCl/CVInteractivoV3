(function () {
  'use strict';
  const $body = $('body');
  const $btnTheme = $('#btnTheme');
  const toast = bootstrap.Toast.getOrCreateInstance($('#appToast')[0], { delay: 1800 });

  const LINKEDIN_URL = 'https://www.linkedin.com/in/francisco-javier-moraga'; // TODO: pega tu URL real

  function showToast(message) { $('#appToast .toast-body').text(message); toast.show(); }

  function setTheme(theme) {
    $body.attr('data-theme', theme);
    localStorage.setItem('cv_theme', theme);
    $btnTheme.find('i').attr('class', `bi ${theme === 'dark' ? 'bi-sun' : 'bi-moon-stars'}`);
  }

  // Evento 1: click -> tema
  setTheme(localStorage.getItem('cv_theme') || 'light');
  $btnTheme.on('click', () => {
    const next = ($body.attr('data-theme') === 'dark') ? 'light' : 'dark';
    setTheme(next);
    showToast(`Tema: ${next}`);
  });

  // Smooth scroll
  $('.nav-link').on('click', function (e) {
    const href = $(this).attr('href');
    if (!href || !href.startsWith('#')) return;
    e.preventDefault();
    const target = document.querySelector(href);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const nav = document.getElementById('navCV');
    if (nav && nav.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(nav).hide();
  });

  // Evento 2: reveal on scroll
  const revealEls = document.querySelectorAll('.reveal');
  const io = ('IntersectionObserver' in window) ? new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('is-visible'); });
  }, { threshold: 0.12 }) : null;
  if (io) revealEls.forEach(el => io.observe(el));

  // Extra: resaltar secciones
  $('#btnHighlight').on('click', () => { $('.section').toggleClass('is-highlight'); showToast('Resaltado on/off'); });

  // Extra: copiar email
  $('#btnCopyEmail').on('click', async () => {
    try { await navigator.clipboard.writeText('francisco.moraga@pm.me'); showToast('Email copiado'); }
    catch { showToast('No se pudo copiar'); }
  });

  // LinkedIn placeholder
  function applyLinkedIn() {
    if (!LINKEDIN_URL) return;
    $('#lnkLinkedIn,#lnkLinkedIn2').attr('href', LINKEDIN_URL).attr('target', '_blank').attr('rel', 'noreferrer');
    $('#lnkLinkedIn2').text('LinkedIn');
  }
  applyLinkedIn();

  // Filtro habilidades
  let activeSkill = null;
  function applySkillsFilter() {
    const q = ($('#txtSkillSearch').val() || '').trim().toLowerCase();
    let visible = 0;
    $('.skill-card').each(function () {
      const s = ($(this).data('skill') || '').toString();
      const text = $(this).text().toLowerCase();
      const show = (!activeSkill || s === activeSkill) && (!q || text.includes(q));
      $(this).toggleClass('d-none', !show);
      if (show) visible += 1;
    });
    $('#skillsEmpty').toggleClass('d-none', visible !== 0);
  }
  $('#chipsExpertise .chip').on('click', function () {
    const skill = $(this).data('skill');
    activeSkill = (activeSkill === skill) ? null : skill;
    $('#chipsExpertise .chip').removeClass('is-active');
    if (activeSkill) $(this).addClass('is-active');
    applySkillsFilter();
  });
  $('#btnClearFilter').on('click', () => { activeSkill = null; $('#chipsExpertise .chip').removeClass('is-active'); $('#txtSkillSearch').val(''); applySkillsFilter(); });
  $('#txtSkillSearch').on('input', applySkillsFilter);

  // Evento 3: validación formulario
  const $form = $('#contactForm');
  function validateField(el) {
    if (el.checkValidity()) { el.classList.remove('is-invalid'); el.classList.add('is-valid'); return true; }
    el.classList.remove('is-valid'); el.classList.add('is-invalid'); return false;
  }
  $form.find('input, textarea').on('input change', function () { validateField(this); });
  $form.on('submit', function (e) {
    e.preventDefault();
    let ok = true;
    $form.find('input, textarea').each(function () { ok = validateField(this) && ok; });
    if (!ok) { showToast('Revisa los campos'); return; }
    $form[0].reset(); $form.find('input, textarea').removeClass('is-valid is-invalid'); showToast('Mensaje listo (demo)');
  });

  $('#year').text(new Date().getFullYear());
  applySkillsFilter();
})();