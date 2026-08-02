(function(){
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Sticky nav ---------- */
  var nav = document.getElementById('siteNav');
  function onScrollNav(){
    if (window.scrollY > 40) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  }
  onScrollNav();
  window.addEventListener('scroll', onScrollNav, { passive: true });

  /* ---------- Mobile menu ---------- */
  var hamburger = document.getElementById('hamburger');
  var mobileMenu = document.getElementById('mobileMenu');
  function closeMenu(){
    hamburger.setAttribute('aria-expanded', 'false');
    mobileMenu.classList.remove('open');
  }
  hamburger.addEventListener('click', function(){
    var isOpen = hamburger.getAttribute('aria-expanded') === 'true';
    hamburger.setAttribute('aria-expanded', String(!isOpen));
    mobileMenu.classList.toggle('open', !isOpen);
  });
  mobileMenu.querySelectorAll('a').forEach(function(a){
    a.addEventListener('click', closeMenu);
  });

  /* ---------- Scroll cue ---------- */
  var scrollCue = document.getElementById('scrollCue');
  if (scrollCue){
    scrollCue.addEventListener('click', function(){
      var origin = document.getElementById('origin');
      if (origin) origin.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  function applyStagger(container, selector){
    var items = container.querySelectorAll(selector);
    items.forEach(function(el, i){
      el.style.transitionDelay = (i * 90) + 'ms';
    });
  }
  applyStagger(document.querySelector('.product-grid'), '.product-card');
  applyStagger(document.querySelector('.usp-grid'), '.usp-card');
  applyStagger(document.querySelector('.testimonial-grid'), '.testimonial-card');
  applyStagger(document.querySelector('.gallery-grid'), '.gallery-item');
  applyStagger(document.querySelector('.frequency-grid'), '.frequency-card');

  if (reduceMotion || !('IntersectionObserver' in window)){
    revealEls.forEach(function(el){ el.classList.add('is-visible'); });
  } else {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if (entry.isIntersecting){
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
    revealEls.forEach(function(el){ io.observe(el); });
  }

  /* ---------- Frequency card selection ---------- */
  var freqCards = document.querySelectorAll('.frequency-card');
  var subWhatsapp = document.getElementById('subWhatsapp');
  freqCards.forEach(function(card){
    card.addEventListener('click', function(){
      freqCards.forEach(function(c){
        c.classList.remove('is-selected');
        c.setAttribute('aria-pressed', 'false');
      });
      card.classList.add('is-selected');
      card.setAttribute('aria-pressed', 'true');
      if (subWhatsapp){
        var freq = card.getAttribute('data-freq');
        var text = encodeURIComponent("Hi RabisNest, I'd like to subscribe to honey delivery — " + freq + ".");
        subWhatsapp.setAttribute('href', 'https://wa.me/918179610661?text=' + text);
      }
    });
  });

  /* ---------- Enquire buttons -> prefill contact topic/message ---------- */
  document.querySelectorAll('[data-enquire]').forEach(function(link){
    link.addEventListener('click', function(){
      var product = link.getAttribute('data-enquire');
      var topicSelect = document.getElementById('cf-topic');
      var messageField = document.getElementById('cf-message');
      if (topicSelect){
        for (var i = 0; i < topicSelect.options.length; i++){
          if (topicSelect.options[i].value === 'Product Question'){
            topicSelect.selectedIndex = i;
            break;
          }
        }
      }
      if (messageField && !messageField.value){
        messageField.value = "Hi, I'd like to enquire about ordering " + product + ".";
      }
    });
  });

  /* ---------- Contact form: mailto ---------- */
  var contactForm = document.getElementById('contactForm');
  var formConfirmation = document.getElementById('formConfirmation');
  if (contactForm){
    contactForm.addEventListener('submit', function(e){
      e.preventDefault();
      var name = document.getElementById('cf-name').value.trim();
      var email = document.getElementById('cf-email').value.trim();
      var phone = document.getElementById('cf-phone').value.trim();
      var topic = document.getElementById('cf-topic').value;
      var message = document.getElementById('cf-message').value.trim();

      if (!name || !email || !message){
        contactForm.reportValidity();
        return;
      }

      var subject = encodeURIComponent('RabisNest Enquiry: ' + topic);
      var bodyLines = [
        'Name: ' + name,
        'Email: ' + email,
        'Phone: ' + (phone || '—'),
        'Topic: ' + topic,
        '',
        message
      ];
      var body = encodeURIComponent(bodyLines.join('\n'));
      window.location.href = 'mailto:rabisnest@gmail.com?subject=' + subject + '&body=' + body;

      formConfirmation.classList.add('is-shown');
    });
  }

  /* ---------- Newsletter ---------- */
  var newsletterForm = document.getElementById('newsletterForm');
  var newsletterConfirmation = document.getElementById('newsletterConfirmation');
  if (newsletterForm){
    newsletterForm.addEventListener('submit', function(e){
      e.preventDefault();
      var email = document.getElementById('nl-email').value.trim();
      if (!email){
        newsletterForm.reportValidity();
        return;
      }
      newsletterConfirmation.classList.add('is-shown');
      newsletterForm.reset();
    });
  }

})();
