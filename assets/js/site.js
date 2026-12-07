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

  // Videos page (privacy-enhanced click-to-play YouTube embeds from assets/data/videos.json).
  const videosGrid = document.getElementById('videos-grid');
  const shortsGrid = document.getElementById('shorts-grid');
  const featuredSlot = document.getElementById('featured-slot');
  if (videosGrid && shortsGrid && featuredSlot) {
    const makeCard = (item, isShort) => {
      const card = document.createElement('article');
      card.className = isShort ? 'vcard short' : 'vcard';

      const frame = document.createElement('div');
      frame.className = 'vframe';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'vthumb-btn';
      btn.setAttribute('aria-label', `Play ${item.title}`);

      const img = document.createElement('img');
      img.src = item.poster || `https://i.ytimg.com/vi/${encodeURIComponent(item.id)}/hqdefault.jpg`;
      img.alt = item.title;
      img.loading = 'lazy';

      const play = document.createElement('span');
      play.className = 'vplay';
      play.setAttribute('aria-hidden', 'true');

      btn.append(img, play);
      btn.addEventListener('click', () => {
        const iframe = document.createElement('iframe');
        iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(item.id)}?autoplay=1&rel=0`;
        iframe.title = item.title;
        iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
        iframe.allowFullscreen = true;
        iframe.referrerPolicy = 'strict-origin-when-cross-origin';
        frame.replaceChildren(iframe);
      });
      frame.appendChild(btn);

      const body = document.createElement('div');
      body.className = 'vbody';

      const h3 = document.createElement('h3');
      h3.className = 'vtitle';
      h3.textContent = item.title;
      body.appendChild(h3);

      if (item.meta || item.duration) {
        const meta = document.createElement('div');
        meta.className = 'vmeta';
        meta.textContent = item.meta || `Duration · ${item.duration}`;
        body.appendChild(meta);
      }

      const link = document.createElement('a');
      link.className = 'vlink';
      link.href = isShort
        ? `https://www.youtube.com/shorts/${encodeURIComponent(item.id)}`
        : `https://www.youtube.com/watch?v=${encodeURIComponent(item.id)}`;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'Watch on YouTube →';
      body.appendChild(link);

      card.append(frame, body);
      return card;
    };

    fetch('assets/data/videos.json')
      .then((r) => r.json())
      .then((data) => {
        const latestSlot = document.getElementById('latest-slot');
        const latestSetlist = document.getElementById('latest-setlist');
        const latestShorts = document.getElementById('latest-shorts');
        if (latestSlot && data.latestEvent) {
          const ev = data.latestEvent;
          const le = document.getElementById('latest-eyebrow');
          const lt = document.getElementById('latest-title');
          const ls = document.getElementById('latest-sub');
          if (le && ev.eyebrow) le.textContent = ev.eyebrow;
          if (lt && ev.title) lt.textContent = ev.title;
          if (ls && ev.subtitle) ls.textContent = ev.subtitle;

          if (ev.youtubeId) {
            const card = makeCard({
              id: ev.youtubeId,
              title: ev.title,
              meta: ev.statusLabel || 'Full Live Set',
              poster: ev.poster,
            }, false);
            latestSlot.replaceChildren(card);
          } else {
            const card = document.createElement('article');
            card.className = 'vcard';
            const frame = document.createElement('div');
            frame.className = 'vframe';
            const img = document.createElement('img');
            img.src = ev.poster || 'assets/img/goddess-2026-thumb.webp';
            img.alt = ev.title;
            frame.appendChild(img);
            const body = document.createElement('div');
            body.className = 'vbody status-banner';
            const left = document.createElement('div');
            const h3 = document.createElement('h3');
            h3.className = 'vtitle';
            h3.textContent = ev.title;
            const meta = document.createElement('div');
            meta.className = 'vmeta';
            meta.textContent = ev.statusLabel || 'Coming soon on YouTube';
            left.append(h3, meta);
            const jump = document.createElement('a');
            jump.className = 'btn btn-gold';
            jump.href = '#seraphim-video';
            jump.textContent = 'Watch Live Videos Below ↓';
            body.append(left, jump);
            card.append(frame, body);
            latestSlot.replaceChildren(card);
          }

          if (latestSetlist && Array.isArray(ev.highlights) && ev.highlights.length) {
            latestSetlist.replaceChildren(
              ...ev.highlights.map((song, idx) => {
                const chip = document.createElement('span');
                chip.className = 'setlist-chip';
                chip.textContent = idx === 0 ? song : `${idx}. ${song}`;
                return chip;
              })
            );
          }
          if (latestShorts) {
            const evShorts = Array.isArray(ev.shorts) ? ev.shorts : [];
            if (evShorts.length) {
              latestShorts.replaceChildren(...evShorts.map((s) => makeCard(s, true)));
            } else {
              latestShorts.classList.add('hidden');
            }
          }
        }

        if (data.featured) {
          const ft = document.getElementById('featured-title');
          const fs = document.getElementById('featured-sub');
          if (ft) ft.textContent = data.featured.title;
          if (fs) fs.textContent = data.featured.subtitle || '';
          featuredSlot.replaceChildren(makeCard(data.featured, false));
        }
        videosGrid.replaceChildren(...(data.videos || []).map((v) => makeCard(v, false)));
        shortsGrid.replaceChildren(...(data.shorts || []).map((s) => makeCard(s, true)));
      })
      .catch(() => {
        videosGrid.textContent = 'Videos could not be loaded right now. Visit our YouTube channel directly.';
      });
  }
})();
