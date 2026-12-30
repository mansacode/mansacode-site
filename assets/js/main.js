(function () {
  'use strict';
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav');
  if (toggle && nav) {
    var setOpen = function (open) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      nav.classList.toggle('open', open);
    };
    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setOpen(false);
    });
  }

  /* Formulaire de contact :
     - WhatsApp : ouvre une conversation avec le message prêt, que le visiteur envoie lui-même.
     - E-mail : transmet la demande à MansaCode par le service FormSubmit. */
  var form = document.querySelector('form.form');
  if (form) {
    var status = form.querySelector('.form-status');
    var buttons = form.querySelectorAll('[data-send]');
    var fields = function () {
      var out = [];
      form.querySelectorAll('[data-line]').forEach(function (el) {
        var value = (el.value || '').trim();
        if (!value) return;
        var label = form.querySelector('label[for="' + el.id + '"]');
        out.push([label ? label.getAttribute('data-short') : el.name, value]);
      });
      return out;
    };
    var show = function (text) {
      status.textContent = text;
      status.hidden = false;
      status.focus();
    };
    var busy = function (on) {
      buttons.forEach(function (b) { b.disabled = on; });
      if (on) form.setAttribute('aria-busy', 'true'); else form.removeAttribute('aria-busy');
    };
    var sendWhatsApp = function () {
      var lines = [form.getAttribute('data-greeting')];
      fields().forEach(function (f) { lines.push(f[0] + ' : ' + f[1]); });
      var url = form.getAttribute('data-wa') + '?text=' + encodeURIComponent(lines.join('\n'));
      show(form.getAttribute('data-ready-wa'));
      var w = window.open(url, '_blank', 'noopener');
      if (!w) window.location.href = url;
    };
    var sendEmail = function () {
      var honey = form.querySelector('[name="_honey"]');
      if (honey && honey.value) return;
      var payload = { _subject: form.getAttribute('data-subject'), _template: 'table', _captcha: 'false' };
      fields().forEach(function (f) { payload[f[0]] = f[1]; });
      show(form.getAttribute('data-sending'));
      busy(true);
      fetch(form.getAttribute('data-formsubmit'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.json();
        })
        .then(function (data) {
          if (data && (data.success === false || data.success === 'false')) throw new Error('FormSubmit');
          form.reset();
          show(form.getAttribute('data-sent'));
        })
        .catch(function () { show(form.getAttribute('data-fail')); })
        .then(function () { busy(false); });
    };
    var send = function (mode) {
      if (!form.reportValidity()) return;
      if (mode === 'mail') sendEmail(); else sendWhatsApp();
    };
    buttons.forEach(function (b) {
      b.addEventListener('click', function () { send(b.getAttribute('data-send')); });
    });
    form.addEventListener('submit', function (e) { e.preventDefault(); send('wa'); });
  }
})();
