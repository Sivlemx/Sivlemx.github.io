(function () {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const isEnglish = (document.documentElement.lang || '').toLowerCase().startsWith('en');
  const messages = isEnglish
    ? {
        invalid: 'Please fill out all required fields correctly.',
        sendingBtn: 'Sending...',
        sendingStatus: 'Sending your message...',
        success: '✓ Thank you! Your message has been sent successfully.',
        genericError: 'There was a problem sending your message. Please try again.',
        networkError: '✗ Network error. Please try again later.'
      }
    : {
        invalid: 'Por favor, completa todos los campos correctamente.',
        sendingBtn: 'Enviando...',
        sendingStatus: 'Enviando tu mensaje...',
        success: '✓ ¡Gracias! Tu mensaje fue enviado correctamente.',
        genericError: 'Hubo un problema al enviar. Intenta de nuevo.',
        networkError: '✗ Error de red. Por favor, intenta más tarde.'
      };

  // Validación en tiempo real
  const inputs = form.querySelectorAll('input[required], textarea[required]');
  inputs.forEach(input => {
    input.addEventListener('blur', function () {
      validateField(this);
    });
    input.addEventListener('input', function () {
      if (this.classList.contains('invalid')) {
        validateField(this);
      }
    });
  });

  function validateField(field) {
    const isValid = field.checkValidity();
    if (isValid) {
      field.classList.remove('invalid');
      field.classList.add('valid');
    } else {
      field.classList.remove('valid');
      field.classList.add('invalid');
    }
  }

  // Envío del formulario
  form.addEventListener('submit', async function (e) {
    // Si el navegador no soporta fetch/FormData, usa el POST normal
    if (!window.fetch || !window.FormData) {
      return;
    }
    e.preventDefault();

    const status = document.getElementById('formStatus');
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnHTML = submitBtn.innerHTML;

    // Validar todos los campos antes de enviar
    let allValid = true;
    inputs.forEach(input => {
      validateField(input);
      if (!input.checkValidity()) {
        allValid = false;
      }
    });

    if (!allValid) {
      status.textContent = messages.invalid;
      status.className = 'form-status error';
      return;
    }

    // Deshabilitar botón y mostrar estado de envío preservando el ícono si existe
    submitBtn.disabled = true;
    const svg = submitBtn.querySelector('svg');
    if (svg) {
      submitBtn.replaceChildren(svg.cloneNode(true), document.createTextNode(' ' + messages.sendingBtn));
    } else {
      submitBtn.textContent = messages.sendingBtn;
    }
    status.textContent = messages.sendingStatus;
    status.className = 'form-status loading';

    try {
      const data = new FormData(form);
      const res = await fetch(form.action, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' }
      });

      if (res.ok) {
        status.textContent = messages.success;
        status.className = 'form-status success';
        form.reset();
        inputs.forEach(input => {
          input.classList.remove('valid', 'invalid');
        });
      } else {
        const err = await res.json().catch(() => ({}));
        status.textContent =
          '✗ ' + ((err && err.errors && err.errors[0] && err.errors[0].message) || messages.genericError);
        status.className = 'form-status error';
      }
    } catch (err) {
      status.textContent = messages.networkError;
      status.className = 'form-status error';
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnHTML;
    }
  });
})();
