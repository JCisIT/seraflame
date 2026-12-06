// Seraflame site interactions (static, zero trackers).
(() => {
  // Insert-only public key for Astra's existing contact_messages table (same as joyfulpurposecoaching.com).
  // Database RLS only allows inserting a new inquiry, never reading existing messages.
  const DB_URL = 'https://ewqgwsjsmkpkpmcpsprg.supabase.co';
  const DB_KEY = 'sb_publishable_oEw63XMw_TenER3eBgGE-g_3mK-UXU1';

  const hdr = document.getElementById('hdr');
  if (hdr) {
    const onScroll = () => hdr.classList.toggle('solid', window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  const drawer = document.getElementById('drawer');
  const burger = document.getElementById('burger');
  const closeBtn = document.getElementById('drawer-close');
  if (drawer && burger && closeBtn) {
    const setDrawer = (open) => {
      drawer.classList.toggle('open', open);
      drawer.setAttribute('aria-hidden', String(!open));
    };
    burger.addEventListener('click', () => setDrawer(true));
    closeBtn.addEventListener('click', () => setDrawer(false));
    drawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setDrawer(false)));
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setDrawer(false);
    });
  }

  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      }),
      { threshold: 0.08 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  const form = document.getElementById('booking-form');
  if (form) {
    const msg = form.querySelector('.msg');
    const btn = form.querySelector('button[type="submit"]');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(form));
      if (d.website) return; // honeypot

      const fullName = String(d.name || '').trim();
      const parts = fullName.split(/\s+/).filter(Boolean);
      const firstName = parts[0] || 'Seraflame';
      const lastName = parts.slice(1).join(' ') || 'Inquiry';
      const org = String(d.organization || '').trim();
      const phone = String(d.phone || '').trim();
      const eventDate = String(d.event_date || '').trim();
      const email = String(d.email || '').trim();
      const bodyText = String(d.message || '').trim();

      const details = [
        org ? `Event / Org: ${org}` : null,
        eventDate ? `Event Date: ${eventDate}` : null,
        phone ? `Phone: ${phone}` : null,
        '',
        bodyText,
      ].filter((line) => line !== null).join('\n').trim();

      btn.disabled = true;
      btn.textContent = 'Sending…';
      msg.className = 'msg';
      msg.textContent = '';

      try {
        const res = await fetch(`${DB_URL}/rest/v1/contact_messages`, {
          method: 'POST',
          headers: {
            apikey: DB_KEY,
            Authorization: `Bearer ${DB_KEY}`,
            'Content-Type': 'application/json',
            Prefer: 'return=minimal',
          },
          body: JSON.stringify({
            first_name: firstName.slice(0, 100),
            last_name: lastName.slice(0, 100),
            email: email.slice(0, 200),
            subject: `[Seraflame Booking] ${org || 'Event Inquiry'}`.slice(0, 200),
            message: details.slice(0, 5000),
          }),
        });
        if (!res.ok) throw new Error(String(res.status));
        form.reset();
        msg.textContent = 'Thank you. Your booking inquiry has been received by Seraflame.';
        msg.className = 'msg ok';
      } catch (_) {
        msg.textContent = 'That did not go through. Please try again in a moment.';
        msg.className = 'msg err';
      } finally {
        btn.disabled = false;
        btn.textContent = 'Send Inquiry';
      }
    });
  }
})();
