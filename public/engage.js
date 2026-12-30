(() => {
  const find = (s, root = document) => root.querySelector(s);
  const endpoint = '/api/engagement/';
  const post = async (data) => {
    const response = await fetch(endpoint, {
      method: 'POST',
      credentials: 'omit',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(12000),
    });
    return response.status;
  };
  const counts = find('#metrics');
  const optKey = 'foundation-counts';
  const privateMode = navigator.globalPrivacyControl || navigator.doNotTrack === '1';
  function optIn() {
    try {
      return !privateMode && sessionStorage.getItem(optKey) === 'yes';
    } catch {
      return false;
    }
  }
  function count(event) {
    if (optIn()) post({ action: 'count', event }).catch(() => {});
  }
  if (/^\/projects\/[^/]+\/$/.test(location.pathname)) count('project');
  if (/^\/news\/[^/]+\/$/.test(location.pathname)) count('article');
  if (counts && !privateMode) {
    fetch(endpoint, { credentials: 'omit', cache: 'no-store' })
      .then((r) => r.json())
      .then((data) => {
        if (!data.analytics) return;
        counts.hidden = false;
        const box = find('input', counts);
        box.checked = optIn();
        box.onchange = () => {
          try {
            if (box.checked) sessionStorage.setItem(optKey, 'yes');
            else sessionStorage.removeItem(optKey);
            find('[role=status]', counts).textContent = box.checked
              ? 'Counts enabled for this tab.'
              : 'Counts disabled.';
          } catch {
            box.checked = false;
            find('[role=status]', counts).textContent =
              'This browser cannot save your choice. Counts are off.';
          }
        };
      })
      .catch(() => {});
  }
  const search = find('[data-search]');
  if (search) {
    const query = find('input', search);
    const [type, topic] = search.querySelectorAll('select');
    const cards = [...document.querySelectorAll('[data-kind]')];
    function filter() {
      let n = 0;
      for (const card of cards) {
        card.hidden = !!(
          (topic.value && topic.value !== card.dataset.topic) ||
          (type.value && type.value !== card.dataset.kind) ||
          !card.textContent.toLowerCase().includes(query.value.toLowerCase().trim())
        );
        if (!card.hidden) n++;
      }
      find('.library [role=status]').textContent = n
        ? `${n} publication${n === 1 ? '' : 's'}`
        : type.value && !cards.some((el) => el.dataset.kind === type.value)
          ? 'No editions in this collection yet. Browse all publications or read our sample letter.'
          : 'No matches. Try a different keyword or reset the filters.';
    }
    search.oninput = filter;
    find('button', search).onclick = () => {
      query.value = type.value = topic.value = '';
      filter();
      query.focus();
    };
    search.hidden = false;
    filter();
  }
  const panel = find('[data-enquiry]');
  if (panel) {
    const form = find('form', panel),
      review = find('[data-review]', panel);
    const fields = form.elements;
    const topic = new URLSearchParams(location.search).get('project');
    if ([...fields.project.options].some((o) => o.value === topic)) fields.project.value = topic;
    const draft = find('.draft', review),
      address = find('a', review);
    const status = find('[role=status]', review);
    const original = address.href;
    panel.hidden = false;
    if (fields.proposal) fields.proposal.oninput = () => fields.proposal.setCustomValidity('');
    form.onsubmit = (e) => {
      e.preventDefault();
      if (fields.proposal && !fields.proposal.value.trim()) {
        fields.proposal.setCustomValidity('Please include a short message.');
        fields.proposal.reportValidity();
        return;
      }
      const body = [...form.querySelectorAll('[name]')]
        .map((field) => {
          const value = field.selectedOptions?.[0]?.textContent || field.value.trim();
          return field.name === 'proposal'
            ? '\n' + value
            : field.parentElement.firstChild.textContent + ': ' + value;
        })
        .join('\n');
      draft.textContent = body;
      const url = original + '&body=' + encodeURIComponent(body.replaceAll('\n', '\r\n'));
      address.hidden = url.length > 1900;
      if (!address.hidden) address.href = url;
      status.textContent = address.hidden ? 'Please copy this longer draft into your email app.' : '';
      form.hidden = true;
      review.hidden = false;
      find('h2', review).focus();
      count('draft');
    };
    find('[data-edit]', review).onclick = () => {
      review.hidden = true;
      form.hidden = false;
      address.href = original;
      draft.textContent = '';
      fields[0].focus();
    };
    find('[data-copy]', review).onclick = async () => {
      try {
        await navigator.clipboard.writeText(draft.textContent);
        status.textContent = 'Draft copied. Paste it into your email app.';
      } catch {
        window.getSelection().selectAllChildren(draft);
        status.textContent = 'Draft selected. Use your device’s copy command.';
      }
    };
  }
  const box = find('#subscription');
  if (!box) return;
  // Opening a link in the current newsletter tab only changes the fragment.
  window.addEventListener('hashchange', () => {
    if (/^#(confirm|unsubscribe)=/.test(location.hash)) location.reload();
  });
  const fragment = location.hash;
  if (fragment && fragment !== '#subscription') history.replaceState(null, '', location.pathname);
  const token = /^#(confirm|unsubscribe)=([A-Za-z0-9_-]{43})$/.exec(fragment);
  const form = find('form', box),
    submit = find('.btn', form),
    change = find('[data-switch]', form),
    consent = form.elements.consent;
  const title = find('h2', box),
    message = find('[data-availability]', box),
    status = find('[role=status]', box),
    apply = find('[data-token]', box);
  let manage = false;
  const show = () => {
    title.textContent = manage ? 'Manage subscription' : 'Newsletter sign-up';
    message.textContent = manage
      ? 'Request a private link to unsubscribe.'
      : 'We’ll send a link to confirm your address. The link expires in 24 hours.';
    consent.checked = false;
    consent.required = !manage;
    consent.parentElement.hidden = manage;
    change.textContent = manage ? 'Back to sign-up' : 'Manage or unsubscribe';
    submit.textContent = manage ? 'Request a link' : 'Send confirmation';
    status.textContent = '';
    form.hidden = false;
  };
  change.onclick = () => {
    manage = !manage;
    show();
    form.elements.email.focus();
  };
  async function send(data) {
    submit.disabled = change.disabled = apply.disabled = true;
    status.textContent = 'Please wait…';
    let code = 0;
    try {
      code = await post(data);
    } catch {}
    submit.disabled = change.disabled = apply.disabled = false;
    if (code === 200 || code === 202) {
      form.hidden = apply.hidden = true;
      message.hidden = true;
      form.reset();
      status.textContent =
        data.action === 'confirm'
          ? 'Your subscription is confirmed. You can unsubscribe from any edition.'
          : data.action === 'unsubscribe'
            ? 'You are unsubscribed. No further editions will be sent.'
            : 'Check your inbox. If your address is eligible, a link will arrive shortly. Check your spam folder and allow ten minutes before requesting a fresh link.';
    } else if (code === 410) {
      apply.hidden = true;
      manage = data.action === 'unsubscribe';
      show();
      status.textContent = 'This link has expired or has already been used. Request another below.';
    } else
      status.textContent =
        code === 400
          ? 'Please check your email address and consent.'
          : code === 429
            ? 'Please wait before trying again.'
            : 'We couldn’t complete your request. Please try again or email us for help.';
    status.focus();
  }
  form.onsubmit = (e) => {
    e.preventDefault();
    send({
      action: manage ? 'manage' : 'subscribe',
      email: form.elements.email.value.trim(),
      consent: consent.checked,
      website: form.elements.website.value,
    });
  };
  fetch(endpoint, { credentials: 'omit', cache: 'no-store' })
    .then((r) => r.json())
    .then((data) => {
      if (!data.newsletter && !data.withdrawal) return;
      if (token && (token[1] === 'unsubscribe' || data.newsletter)) {
        const confirm = token[1] === 'confirm';
        title.textContent = confirm ? 'Confirm subscription' : 'Leave the newsletter';
        message.textContent = confirm
          ? 'Confirm you agree to receive The Friday Letter every week by email. You can unsubscribe at any time.'
          : 'This removes your address from the Foundation newsletter.';
        apply.textContent = confirm ? 'Confirm my subscription' : 'Unsubscribe';
        apply.hidden = false;
        apply.onclick = () => send({ action: token[1], token: token[2] });
        title.focus();
      } else {
        manage = !data.newsletter;
        change.hidden = !data.newsletter;
        show();
        if (fragment.includes('=')) {
          status.textContent = 'This link is invalid. Request a new link.';
          title.focus();
        }
      }
    })
    .catch(() => {});
})();
