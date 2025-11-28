// ===== СЛАЙДЕР "ЦИТАТА НАСТРОЕНИЯ" (полноэкранные слайды) =====
const track = document.getElementById('mood-quote-track');
const slides = track ? Array.from(track.querySelectorAll('.mood-quote-slide')) : [];
const prevBtn = document.getElementById('mood-quote-prev');
const nextBtn = document.getElementById('mood-quote-next');          // "Сменить настроение"
const nextIconBtn = document.getElementById('mood-quote-next-icon'); // правая стрелка
const dotsContainer = document.getElementById('mood-quote-dots');
const sliderElement = document.querySelector('.mood-quote-slider');

if (track && slides.length && dotsContainer && nextBtn && prevBtn && nextIconBtn) {
  let currentIndex = 0;
  let dots = [];

  // Интервал автопрокрутки (мс) — 7 секунд, чтобы не раздражать
  const AUTO_PLAY_INTERVAL = 7000;
  let autoPlayTimer = null;

  // Создаём точки
  function createDots() {
    dotsContainer.innerHTML = '';
    dots = slides.map((_, index) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.classList.add('mood-quote-dot');
      dot.dataset.index = String(index);
      if (index === 0) {
        dot.classList.add('is-active');
      }
      dotsContainer.appendChild(dot);
      return dot;
    });
  }

  function setActiveDot(index) {
    dots.forEach((dot, i) => {
      if (i === index) {
        dot.classList.add('is-active');
      } else {
        dot.classList.remove('is-active');
      }
    });
  }

  function goToSlide(index) {
    currentIndex = (index + slides.length) % slides.length; // защита от выхода за пределы
    const offset = -currentIndex * 100;
    track.style.transform = `translateX(${offset}%)`;
    setActiveDot(currentIndex);
  }

  function nextSlide() {
    goToSlide(currentIndex + 1);
  }

  function prevSlide() {
    goToSlide(currentIndex - 1);
  }

  function stopAutoPlay() {
    if (autoPlayTimer !== null) {
      clearInterval(autoPlayTimer);
      autoPlayTimer = null;
    }
  }

  function startAutoPlay() {
    // на всякий случай очищаем старый таймер
    stopAutoPlay();
    autoPlayTimer = setInterval(() => {
      nextSlide();
    }, AUTO_PLAY_INTERVAL);
  }

  function restartAutoPlay() {
    // вызывать после любой ручной навигации
    startAutoPlay();
  }

  // Инициализация
  createDots();
  goToSlide(0);
  startAutoPlay();

  // Левая стрелка
  prevBtn.addEventListener('click', () => {
    prevSlide();
    restartAutoPlay();
  });

  // Кнопка "Сменить настроение" — вперёд
  nextBtn.addEventListener('click', () => {
    nextSlide();
    restartAutoPlay();
  });

  // Правая стрелка
  nextIconBtn.addEventListener('click', () => {
    nextSlide();
    restartAutoPlay();
  });

  // Клик по точке
  dotsContainer.addEventListener('click', (event) => {
    const target = event.target;
    if (target.classList.contains('mood-quote-dot')) {
      const index = Number(target.dataset.index);
      if (!Number.isNaN(index)) {
        goToSlide(index);
        restartAutoPlay();
      }
    }
  });

  // Пауза автопрокрутки при наведении мыши на слайдер
  if (sliderElement) {
    sliderElement.addEventListener('mouseenter', () => {
      stopAutoPlay();
    });
    sliderElement.addEventListener('mouseleave', () => {
      startAutoPlay();
    });
  }

  // Пауза при переключении вкладки браузера
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopAutoPlay();
    } else {
      startAutoPlay();
    }
  });
}



  // ===== ИСТОРИИ: карточки, кнопка "Показать все" и фильтры =====
  const storyCards = Array.from(document.querySelectorAll('.story-card'));
  const showAllBtn = document.getElementById('show-all-stories');
  const categoryButtons = Array.from(document.querySelectorAll('.category-btn'));

  // Переключатель: "часть историй" / "все истории"
  if (showAllBtn && storyCards.length > 4) {
    let storiesExpanded = false; // false = сжато, true = все истории показаны

    const collapseExtraStories = () => {
      storyCards.forEach((card, index) => {
        if (index > 2) {          // оставляем первые 3
          card.classList.add('is-collapsed');
        } else {
          card.classList.remove('is-collapsed');
        }
        card.style.display = '';  // на всякий случай сбрасываем display
      });
    };

    // начальное состояние — показываем только часть историй
    collapseExtraStories();
    showAllBtn.textContent = 'Показать больше историй';
    showAllBtn.style.display = '';

    showAllBtn.addEventListener('click', () => {
      storiesExpanded = !storiesExpanded;

      if (storiesExpanded) {
        // показать все истории
        storyCards.forEach((card) => {
          card.classList.remove('is-collapsed');
          card.style.display = '';
        });
        showAllBtn.textContent = 'Скрыть часть историй';
      } else {
        // вернуть урезанный список
        collapseExtraStories();
        showAllBtn.textContent = 'Показать больше историй';
      }
    });
  }

  // ===== ДИНАМИЧЕСКИЕ ФИЛЬТРЫ ПО КАТЕГОРИЯМ =====
  if (categoryButtons.length && storyCards.length) {
    categoryButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const category = btn.dataset.category; // например "relations" или "all"

        // активная кнопка
        categoryButtons.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');

        // при фильтрации: показываем все подходящие карточки и прячем кнопку "Показать все истории"
        if (showAllBtn) {
          showAllBtn.style.display = 'none';
          storyCards.forEach((card) => card.classList.remove('is-collapsed'));
        }

        // фильтрация
        storyCards.forEach((card) => {
          const cardCategory = card.dataset.category;

          if (category === 'all' || cardCategory === category) {
            card.style.display = '';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  // ===== ПОЛИТИКА КОНФИДЕНЦИАЛЬНОСТИ (MODAL + AJAX) =====
  const privacyLink = document.getElementById('privacy-link');
  const modal = document.getElementById('privacy-modal');
  const closeBtn = document.getElementById('privacy-close');
  const content = document.getElementById('privacy-content');

  if (privacyLink && modal && closeBtn && content) {
    privacyLink.addEventListener('click', (e) => {
      e.preventDefault();

      fetch('privacy.html')
        .then((response) => {
          if (!response.ok) {
            throw new Error('Ошибка сети');
          }
          return response.text();
        })
        .then((html) => {
          content.innerHTML = html;
          modal.removeAttribute('hidden');
        })
        .catch((error) => {
          console.error('Ошибка при загрузке политики:', error);
          content.innerHTML =
            '<p>Не удалось загрузить политику конфиденциальности. Попробуйте позже.</p>';
          modal.removeAttribute('hidden');
        });
    });

    // Закрытие по крестику
    closeBtn.addEventListener('click', () => {
      modal.setAttribute('hidden', true);
    });

    // Закрытие по клику на фон
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.setAttribute('hidden', true);
      }
    });

    // Закрытие по Esc
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.hasAttribute('hidden')) {
        modal.setAttribute('hidden', true);
      }
    });
  }
