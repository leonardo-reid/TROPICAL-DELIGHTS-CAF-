
$(document).ready(function () {

  /* ---- Navbar scroll effect ---- */
  $(window).on('scroll', function () {
    if ($(this).scrollTop() > 60) {
      $('.navbar').addClass('scrolled');
      $('#backToTop').addClass('visible');
    } else {
      $('.navbar').removeClass('scrolled');
      $('#backToTop').removeClass('visible');
    }
  });

  /* ---- Back to top ---- */
  $('#backToTop').on('click', function () {
    $('html, body').animate({ scrollTop: 0 }, 500);
  });

  /* ---- Active nav link highlight ---- */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  $('.nav-link').each(function () {
    const href = $(this).attr('href');
    if (href === currentPage) $(this).addClass('active');
  });

  /* ---- Scroll-triggered animations ---- */
  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.fade-up, .fade-in').forEach(function (el) {
    observer.observe(el);
  });

  /* ---- Smooth anchor scroll ---- */
  $('a[href^="#"]').on('click', function (e) {
    const target = $(this.getAttribute('href'));
    if (target.length) {
      e.preventDefault();
      $('html, body').animate({ scrollTop: target.offset().top - 80 }, 600);
    }
  });

  /* ---- Gallery lightbox ---- */
  $(document).on('click', '.gallery-item', function () {
    const src  = $(this).find('img').attr('src');
    const name = $(this).find('.gallery-overlay span').text();
    $('#galleryModal .modal-body img').attr('src', src);
    $('#galleryModal .modal-footer span').text(name);
    $('#galleryModal').modal('show');
  });

  /* ---- Counter animation (for stats section) ---- */
  function animateCounters() {
    $('.counter').each(function () {
      const $el  = $(this);
      const target = parseInt($el.data('target'));
      $({ val: 0 }).animate({ val: target }, {
        duration: 1800,
        easing: 'swing',
        step: function () { $el.text(Math.floor(this.val).toLocaleString()); },
        complete: function () { $el.text(target.toLocaleString()); }
      });
    });
  }

  /* Trigger counters when they enter viewport */
  const statsSection = document.querySelector('.stats-section');
  if (statsSection) {
    const statsObserver = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) {
        animateCounters();
        statsObserver.disconnect();
      }
    }, { threshold: 0.3 });
    statsObserver.observe(statsSection);
  }

  /* ---- Contact form validation ---- */
  $('#contactForm').on('submit', function (e) {
    e.preventDefault();
    const name    = $('#cName').val().trim();
    const email   = $('#cEmail').val().trim();
    const message = $('#cMessage').val().trim();

    if (!name || !email || !message) {
      showAlert('Please fill in all required fields.', 'warning');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showAlert('Please enter a valid email address.', 'warning');
      return;
    }

    /* Simulate submission */
    const $btn = $('#contactForm button[type="submit"]');
    $btn.prop('disabled', true).html('<span class="spinner-border spinner-border-sm me-2"></span>Sending…');

    setTimeout(function () {
      showAlert('Thank you! Your message has been sent. We\'ll be in touch soon! 🌴', 'success');
      $('#contactForm')[0].reset();
      $btn.prop('disabled', false).html('Send Message');
    }, 1800);
  });

  function showAlert(msg, type) {
    const html = `<div class="alert alert-${type} alert-dismissible fade show" role="alert">
      ${msg}
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    </div>`;
    $('#formAlert').html(html);
    $('html, body').animate({ scrollTop: $('#formAlert').offset().top - 120 }, 400);
  }

  /* ---- Reservation form ---- */
  $('#reservationForm').on('submit', function (e) {
    e.preventDefault();
    const $btn = $(this).find('button[type="submit"]');
    $btn.prop('disabled', true).html('<span class="spinner-border spinner-border-sm me-2"></span>Booking…');
    setTimeout(function () {
      $('#reservationAlert').html(`
        <div class="alert alert-success alert-dismissible fade show">
          🌺 Your reservation has been received! We look forward to welcoming you.
          <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>`);
      $('#reservationForm')[0].reset();
      $btn.prop('disabled', false).html('Book My Table');
    }, 1600);
  });

  /* ---- Menu filter buttons ---- */
  $(document).on('click', '.filter-btn', function () {
    $('.filter-btn').removeClass('active');
    $(this).addClass('active');
    const cat = $(this).data('category');
    if (cat === 'all') {
      $('.menu-item-card').show(300);
    } else {
      $('.menu-item-card').hide(200);
      $(`.menu-item-card[data-category="${cat}"]`).show(300);
    }
  });

  /* ---- Ticker duplicate for seamless loop ---- */
  const $ticker = $('.ticker');
  if ($ticker.length) {
    $ticker.html($ticker.html() + $ticker.html());
  }

  /* ---- Tooltip init ---- */
  $('[data-bs-toggle="tooltip"]').tooltip();

});

/* ============================================
   AJAX / JSON - Load Menu Data
   ============================================ */
function loadMenuData(section, containerId) {
  const $container = $(containerId);
  $container.html('<div class="spinner-tropical"></div>');

  $.ajax({
    url: 'data/menu.json',
    type: 'GET',
    dataType: 'json',
    success: function (data) {
      $container.empty();
      let html = '';

      if (section === 'mocktails') {
        data.signature_mocktails.forEach(function (item) {
          html += buildMenuCard(item);
        });
      } else if (section === 'sides') {
        data.food.sides.forEach(function (item) {
          html += buildMenuCard(item);
        });
      } else if (section === 'desserts') {
        data.food.desserts.forEach(function (item) {
          html += buildMenuCard(item);
        });
      } else if (section === 'bowls') {
        data.food.bowls.forEach(function (item) {
          html += buildMenuCard(item);
        });
      } else if (section === 'pastries') {
        data.food.pastries.forEach(function (item) {
          html += buildMenuCard(item);
        });
      } else if (section === 'beverages') {
        html += '<div class="col-12"><h5 class="text-teal fw-bold mb-3" style="font-family:var(--font-heading)">🧊 Cold Drinks</h5><div class="row g-3">';
        data.beverages.cold.forEach(function (item) {
          html += '<div class="col-md-4">' + buildSimpleCard(item) + '</div>';
        });
        html += '</div><h5 class="text-teal fw-bold mb-3 mt-4" style="font-family:var(--font-heading)">☕ Hot Drinks</h5><div class="row g-3">';
        data.beverages.hot.forEach(function (item) {
          html += '<div class="col-md-4">' + buildSimpleCard(item) + '</div>';
        });
        html += '</div></div>';
      } else if (section === 'specials') {
        data.specials.forEach(function (item) {
          html += `<div class="col-md-6 fade-up">
            <div class="special-card">
              <img src="${item.image}" alt="${item.title}" class="img-fluid">
            </div>
          </div>`;
        });
      }

      $container.html(html || '<p class="text-muted">No items found.</p>');

      /* Re-observe newly injected elements */
      document.querySelectorAll('.fade-up:not(.visible)').forEach(function (el) {
        setTimeout(function () { el.classList.add('visible'); }, 100);
      });
    },
    error: function () {
      $container.html('<p class="text-danger text-center py-4">Could not load menu data. Please try again.</p>');
    }
  });
}

function buildMenuCard(item) {
  const img = item.image
    ? `<div class="menu-card-img-wrap"><img src="${item.image}" alt="${item.name}" class="menu-card-img"></div>`
    : `<div style="height:80px;background:linear-gradient(135deg,var(--teal),var(--teal-light));display:flex;align-items:center;justify-content:center;font-size:2.5rem;">🌴</div>`;
  return `
    <div class="col-sm-6 col-lg-4 fade-up menu-item-card">
      <div class="menu-card h-100">
        ${img}
        <div class="menu-card-body">
          <div class="menu-card-title">${item.name}</div>
          <div class="menu-card-desc">${item.description}</div>
          <span class="price-badge">J$${item.price.toLocaleString()}</span>
        </div>
      </div>
    </div>`;
}

function buildSimpleCard(item) {
  return `
    <div class="feature-card">
      <h5>${item.name}</h5>
      <p class="text-muted small mb-2">${item.description}</p>
      <span class="price-badge">J$${item.price.toLocaleString()}</span>
    </div>`;
}
