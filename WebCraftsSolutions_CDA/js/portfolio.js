document.addEventListener('DOMContentLoaded', () => {
  const portfolioGrid = document.querySelector('.portfolio-grid');
  const loader = document.querySelector('.loader');
  const errorMessage = document.querySelector('.error-message');
  const modal = document.querySelector('.modal');
  const modalBody = document.querySelector('.modal-body');
  const modalClose = document.querySelector('.modal-close');
  const filterButtons = document.querySelectorAll('.filter-btn');
  let allProjects = [];

  const showLoader = () => { if (loader) loader.classList.add('active'); };
  const hideLoader = () => { if (loader) loader.classList.remove('active'); };
  const showError = (msg) => {
    if (errorMessage) {
      errorMessage.textContent = msg || 'Une erreur est survenue lors du chargement des projets.';
      errorMessage.classList.add('active');
    }
  };

  // Amélioration de la grille portfolio : animation, badges, disposition, accessibilité
  const displayProjects = (projects) => {
    if (!portfolioGrid) return;
    portfolioGrid.innerHTML = '';
    if (!projects || projects.length === 0) {
      portfolioGrid.innerHTML = '<p class="empty">Aucun projet à afficher.</p>';
      return;
    }
    projects.forEach(p => {
      const card = document.createElement('article');
      card.className = 'card project-card fade-in';
      card.setAttribute('tabindex', '0');
      card.innerHTML = `
        <div class="card-img-wrap">
          <img src="${p.image || 'https://via.placeholder.com/600x400?text=Projet'}" alt="${p.title}" class="card-img">
        </div>
        <div class="card-content">
          <h3 class="card-title">${p.title}</h3>
          <p class="client">Client : <span>${p.client || 'N/A'}</span></p>
          <div class="tech-badges">${(p.technologies || []).map(t => `<span class="tech-badge">${t}</span>`).join('')}</div>
          <button class="btn-open" data-id="${p.id}" aria-label="Voir le projet ${p.title}">Voir le projet</button>
        </div>
      `;
      portfolioGrid.appendChild(card);
    });
    // Animation d'apparition
    setTimeout(() => {
      document.querySelectorAll('.fade-in').forEach(el => el.classList.add('visible'));
    }, 100);
    portfolioGrid.querySelectorAll('.btn-open').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.dataset.id;
        const project = allProjects.find(pr => String(pr.id) === String(id));
        if (project) openModal(project);
      });
    });
    portfolioGrid.querySelectorAll('.project-card').forEach(card => {
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          const btn = card.querySelector('.btn-open');
          if (btn) btn.click();
        }
      });
    });

    const openModal = (project) => {
      if (!modal || !modalBody) return;
      modalBody.innerHTML = `
      <button class="modal-close" aria-label="Fermer la fenêtre" tabindex="0">×</button>
      <h2 id="modal-title">${project.title}</h2>
      <p class="client">Client: ${project.client || 'N/A'}</p>
      <img src="${project.image}" alt="Image du projet ${project.title}" role="img" />
      <p>${project.description || ''}</p>
      <h4>Fonctionnalités</h4>
      <ul>${(project.features || []).map(f => `<li>${f}</li>`).join('')}</ul>
      <p class="tech">Technologies: ${(project.technologies || []).join(', ')}</p>
    `;
      const innerClose = modalBody.querySelector('.modal-close');
      innerClose && innerClose.addEventListener('click', closeModal);
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
      const focusable = modalBody.querySelectorAll('button, [tabindex], a, input, textarea');
      let first = focusable[0], last = focusable[focusable.length - 1];
      modal.addEventListener('keydown', trapFocus);
      innerClose && innerClose.focus();
    };

    function trapFocus(e) {
      const focusable = modalBody.querySelectorAll('button, [tabindex], a, input, textarea');
      let first = focusable[0], last = focusable[focusable.length - 1];
      if (e.key === 'Tab') {
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault(); last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault(); first.focus();
        }
      }
      if (e.key === 'Escape') closeModal();
    }

    const closeModal = () => {
      if (!modal) return;
      modal.classList.remove('active');
      document.body.style.overflow = 'auto';
      modal.removeEventListener('keydown', trapFocus);
    };

    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal && modal.classList.contains('active')) closeModal();
    });


    filterButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        filterButtons.forEach(b => {
          b.classList.remove('active');
          b.setAttribute('aria-pressed', 'false');
        });
        const target = e.currentTarget;
        target.classList.add('active');
        target.setAttribute('aria-pressed', 'true');
        const tech = target.dataset.filter;
        if (tech === 'all') displayProjects(allProjects);
        else displayProjects(allProjects.filter(p => (p.technologies || []).includes(tech)));
        target.focus();
      });
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          const idx = Array.from(filterButtons).indexOf(e.currentTarget);
          let nextIdx = e.key === 'ArrowRight' ? idx + 1 : idx - 1;
          if (nextIdx < 0) nextIdx = filterButtons.length - 1;
          if (nextIdx >= filterButtons.length) nextIdx = 0;
          filterButtons[nextIdx].focus();
        }
      });
    });

    const loadProjects = async () => {
      try {
        const apiUrl = 'https://gabistam.github.io/Demo_API/data/projects.json';
        const fallback = 'data/projects-fallback.json';
        let res;
        try {
          res = await fetch(apiUrl, { cache: 'no-cache' });
        } catch (err) {
          res = await fetch(fallback, { cache: 'no-cache' });
          if (!res.ok) throw new Error('Fallback local non disponible');
        }
        const data = await res.json();
        allProjects = Array.isArray(data) ? data : (data.projects || []);
        displayProjects(allProjects);
      } catch (err) {
        console.error('Erreur chargement projets:', err);
        showError('Impossible de charger les projets. Affichage des projets de secours si disponible.');
        try {
          const fb = await fetch('data/projects-fallback.json');
          const fbData = await fb.json();
          allProjects = Array.isArray(fbData) ? fbData : (fbData.projects || []);
          displayProjects(allProjects);
        } catch (e) {
          console.error('Fallback local échoué', e);
        }
      } finally {
        hideLoader();
      }
    };

    // Menu burger et mobile
    const burger = document.querySelector('.nav-burger');
    const navMobile = document.querySelector('.nav-mobile');
    const navLinks = document.querySelectorAll('.nav-mobile a');
    if (burger && navMobile) {
      burger.addEventListener('click', () => {
        const expanded = burger.getAttribute('aria-expanded') === 'true';
        burger.setAttribute('aria-expanded', !expanded);
        navMobile.style.display = expanded ? 'none' : 'flex';
        navMobile.setAttribute('aria-hidden', expanded ? 'true' : 'false');
        if (!expanded) navLinks[0].focus();
      });
      // Fermer le menu mobile au clic sur un lien
      navLinks.forEach(link => link.addEventListener('click', () => {
        navMobile.style.display = 'none';
      }));
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navMobile.style.display === 'flex') {
          navMobile.style.display = 'none';
          burger.setAttribute('aria-expanded', 'false');
          burger.focus();
        }
      });
    }

    // Initialize
    loadProjects();
  }
});