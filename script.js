const form = document.querySelector('#quote-form');
const formStatus = document.querySelector('#form-status');
const service = form.elements.namedItem('service');
const filmDialog = document.querySelector('#film-dialog');
const filmContent = document.querySelector('#film-content');
const infoDialog = document.querySelector('#info-dialog');
const isPreview = document.documentElement.dataset.mode === 'preview' || location.protocol === 'file:';
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const isSpanish = document.documentElement.lang === 'es';
// muted hero loop; skipped when the visitor prefers reduced motion
const heroReel = document.querySelector('.reel-frame video');
if (heroReel && !motionPreference.matches) heroReel.play().catch(() => {});

const films = isSpanish ? {
  client: { title: 'Reel de barbería: Estilo Propio', description: 'Un reel vertical de 25 segundos para una barbería de Cape Coral: historia, ritmo, títulos animados y música armados con cortes reales. Compartido con permiso.', vertical: true },
  reel: { title: 'Demo de Vanterra Films', description: 'Grabación propia, filmada y editada por Vanterra Films: un recorrido por la casa, el exterior al anochecer y un detalle navideño, montado con música y títulos por capítulo. Los títulos en pantalla están en inglés.' },
  property: { title: 'Una propiedad de Vermont desde el aire', description: 'Mira la casa y el terreno en una misma toma. Elige el video vertical para ver cómo se ve la misma propiedad en un celular.' },
  coast: { title: 'Un recorrido por la costa de Galveston', description: 'Mira cómo una toma aérea puede presentar un destino y mostrar qué hay alrededor.' },
  motion: { title: 'Ruta de vuelo', description: 'Una animación 3D original de una costa ficticia. Podemos añadir gráficos para mostrar una ruta o ubicar puntos importantes en una propiedad.', captions: '/vanterra-films/assets/flight-path-es.vtt' },
} : {
  client: { title: 'Barbershop reel: Estilo Propio', description: 'A 25-second vertical reel for a Cape Coral barbershop: story, pacing, motion titles and music built around real cuts from the shop. Shared with permission.', vertical: true },
  reel: { title: 'Vanterra Films Demo', description: 'Our own footage, filmed and edited by Vanterra Films: a walk through the home, the outside at nightfall and a holiday detail, cut to music with chapter titles.' },
  property: { title: 'A closer look at a Vermont property', description: 'See how wide aerial views show the home and land together. Choose the vertical cut to see how the same property looks on a phone.' },
  coast: { title: 'A look along the Galveston coast', description: 'See how an aerial pass can introduce a destination and show what’s nearby.' },
  motion: { title: 'Flight Path', description: 'An original 3D animation of a fictional coast. A custom overlay can help show a route or explain how a site is laid out.' },
};

const copy = isSpanish ? {
  wide: 'Video horizontal',
  vertical: 'Video vertical',
  format: 'Elige el formato del video',
  preview: 'En esta vista previa puedes llenar la solicitud y descargar una copia.',
  download: 'Descargar solicitud',
  downloadReady: 'Tu solicitud está lista para descargar.',
  sending: 'Enviando tu solicitud…',
  sendError: 'No se pudo enviar tu solicitud. Inténtalo de nuevo.',
  connectionError: 'No pude confirmar el envío. Inténtalo de nuevo.',
  received: reference => `Recibimos tu solicitud. Tu número de referencia es ${reference}.`,
  documentName: 'Vanterra Films — solicitud de cotización',
  name: 'Nombre',
  email: 'Correo electrónico',
  project: 'Proyecto',
  location: 'Ubicación',
  pendingLocation: 'Por confirmar',
  required: 'Completa este campo.',
  chooseService: 'Elige un tipo de proyecto.',
  invalidEmail: 'Escribe un correo electrónico válido.',
} : {
  wide: 'Wide video',
  vertical: 'Vertical video',
  format: 'Choose video format',
  preview: 'In this preview, you can fill out and download a copy of your request.',
  download: 'Download quote request',
  downloadReady: 'Your quote request is ready to download.',
  sending: 'Sending your request…',
  sendError: 'Your request could not be sent. Please try again.',
  connectionError: 'I couldn’t confirm delivery. Please try again.',
  received: reference => `Request received. Your reference is ${reference}.`,
  documentName: 'Vanterra Films — quote request',
  name: 'Name',
  email: 'Email',
  project: 'Project',
  location: 'Location',
  pendingLocation: 'To be confirmed',
};

function element(tag, content, className) {
  const node = document.createElement(tag);
  if (content) node.textContent = content;
  if (className) node.className = className;
  return node;
}

function setFormatControls(player, landscape) {
  const choices = [
    { label: copy.wide, src: landscape },
    { label: copy.vertical, src: '/vanterra-films/assets/property-vertical.mp4' },
  ];
  const group = element('div', '', 'formats');
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', copy.format);
  const buttons = choices.map((choice, index) => {
    const button = element('button', choice.label);
    button.type = 'button';
    button.setAttribute('aria-pressed', String(index === 0));
    button.addEventListener('click', () => {
      player.src = choice.src;
      player.classList.toggle('vertical', index === 1);
      buttons.forEach((item, selected) => item.setAttribute('aria-pressed', String(index === selected)));
      player.play().catch(() => {});
    });
    group.append(button);
    return button;
  });
  filmContent.append(group);
}

if (typeof filmDialog.showModal === 'function') {
  document.body.classList.add('enhanced');
  for (const dialog of [filmDialog, infoDialog]) {
    dialog.querySelector('.close-dialog').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const frame = dialog.getBoundingClientRect();
      if (event.clientX < frame.left || event.clientX > frame.right ||
          event.clientY < frame.top || event.clientY > frame.bottom) dialog.close();
    });
  }

  filmDialog.addEventListener('close', () => {
    const player = filmContent.querySelector('video');
    if (player) player.pause();
    filmContent.replaceChildren();
    if (heroReel && !motionPreference.matches) heroReel.play().catch(() => {});
  });

  document.querySelectorAll('[data-film]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const film = films[link.dataset.film];
      const player = element('video');
      player.controls = true;
      player.playsInline = true;
      player.preload = 'metadata';
      const still = link.querySelector('img');
      player.poster = still ? still.src : link.querySelector('video').poster;
      if (film.vertical) player.classList.add('vertical', 'tall');
      if (heroReel) heroReel.pause();
      player.src = link.getAttribute('href');
      player.setAttribute('aria-label', film.title);
      if (film.captions) {
        const track = element('track');
        track.kind = 'subtitles';
        track.label = 'Español';
        track.srclang = 'es';
        track.src = film.captions;
        track.default = true;
        player.append(track);
      }
      filmDialog.querySelector('#film-title').textContent = film.title;
      if (link.dataset.film === 'property') setFormatControls(player, player.src);
      filmContent.append(player, element('p', film.description));
      filmDialog.showModal();
      if (!motionPreference.matches) player.play().catch(() => {});
    });
  });

  document.querySelectorAll('[data-info]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      const details = document.getElementById(link.dataset.info);
      infoDialog.querySelector('#info-title').textContent = details.querySelector('summary').textContent;
      infoDialog.querySelector('#info-content').replaceChildren(...Array.from(details.querySelectorAll('p'), node => node.cloneNode(true)));
      infoDialog.showModal();
    });
  });
}

document.querySelectorAll('[data-service]').forEach(link => {
  link.addEventListener('click', () => {
    service.value = link.dataset.service;
    service.setCustomValidity('');
  });
});

if (isSpanish) {
  form.addEventListener('invalid', ({ target: field }) => {
    if (field.validity.valueMissing) {
      field.setCustomValidity(field === service ? copy.chooseService : copy.required);
    } else if (field.type === 'email' && field.validity.typeMismatch) {
      field.setCustomValidity(copy.invalidEmail);
    }
  }, true);
  form.addEventListener('input', ({ target: field }) => field.setCustomValidity(''));
}

const submit = form.querySelector('button[type="submit"]');
if (isPreview) {
  document.querySelector('#form-mode').textContent = copy.preview;
  submit.textContent = copy.download;
}

function announce(message, error = false) {
  formStatus.hidden = false;
  formStatus.textContent = message;
  formStatus.dataset.error = String(error);
}

function downloadRequest(values) {
  const text = [
    copy.documentName,
    `${copy.name}: ${values.name}`,
    `${copy.email}: ${values.email}`,
    `${copy.project}: ${service.selectedOptions[0].textContent}`,
    `${copy.location}: ${values.location || copy.pendingLocation}`,
    '',
    values.details,
  ].join('\n');
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  const link = element('a');
  link.href = url;
  link.download = isSpanish ? 'vanterra-films-solicitud.txt' : 'vanterra-films-quote-request.txt';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

// Visit attribution the visitor's URL already carries (row 4).
function attribution() {
  const params = new URLSearchParams(location.search);
  const pick = key => params.get(key) || '';
  return {
    utm_source: pick('utm_source'), utm_medium: pick('utm_medium'),
    utm_campaign: pick('utm_campaign'), utm_content: pick('utm_content'),
    utm_term: pick('utm_term'), referrer: document.referrer || '',
    landing_page: location.pathname,
  };
}

let priorPayload;
let inquiryId;
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submit.disabled) return;
  const values = Object.fromEntries(new FormData(form));
  if (isPreview) {
    downloadRequest(values);
    announce(copy.downloadReady);
    return;
  }
  const payload = JSON.stringify(values);
  if (payload !== priorPayload) {
    priorPayload = payload;
    inquiryId = crypto.randomUUID();
  }
  submit.disabled = true;
  announce(copy.sending);
  try {
    const response = await fetch(form.action, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ ...values, ...attribution(), id: inquiryId }),
      signal: AbortSignal.timeout(12000),
    });
    const result = await response.json();
    if (!response.ok || !result.reference) {
      announce(result.error || copy.sendError, true);
      return;
    }
    form.reset();
    priorPayload = null;
    announce(copy.received(result.reference));
  } catch {
    announce(copy.connectionError, true);
  } finally {
    submit.disabled = false;
  }
});
