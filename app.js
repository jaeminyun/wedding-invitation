/* 1. 폰트 로딩 상태 및 1.8초 안전 폴백 */
(function initCoupleFontFallback() {
    const target = document.querySelector('.couple-name-style');
    if (!target) return;

    let resolved = false;

    const applyReady = () => {
        if (resolved) return;
        resolved = true;
        target.classList.remove('font-fallback');
        target.classList.add('font-ready');
    };

    const applyFallback = () => {
        if (resolved) return;
        resolved = true;
        target.classList.remove('font-ready');
        target.classList.add('font-fallback');
    };

    const safetyTimer = window.setTimeout(applyFallback, 1800);

    if (document.fonts && typeof document.fonts.load === 'function') {
        document.fonts.load('400 48px "Sonpyeonji"').then((loaded) => {
            if (loaded && loaded.length > 0) {
                window.clearTimeout(safetyTimer);
                applyReady();
            }
        }).catch(() => {});
    }
})();

/* 2. 히어로 사진 터치 가드 (한 손가락 스크롤 허용, 핀치/제스처만 차단) */
(function initHeroZoomLock() {
    const heroFrame = document.getElementById('hero-photo-frame');
    if (!heroFrame) return;

    let lastHeroTap = 0;

    heroFrame.addEventListener('touchmove', (e) => {
        if (e.touches.length > 1 && e.cancelable) {
            e.preventDefault();
        }
    }, { passive: false });

    heroFrame.addEventListener('touchend', (e) => {
        if (e.touches.length > 0) return;
        const now = Date.now();
        lastHeroTap = now - lastHeroTap < 320 ? 0 : now;
    }, { passive: true });

    const blockGesture = (e) => {
        if (e.cancelable) e.preventDefault();
    };
    heroFrame.addEventListener('gesturestart', blockGesture, { passive: false });
    heroFrame.addEventListener('gesturechange', blockGesture, { passive: false });
})();

/* 3. 토스트 & 클립보드 복사 */
let toastTimer = null;
function showToast(message) {
    const toast = document.getElementById('toast-notification');
    const textEl = document.getElementById('toast-message');
    if (!toast || !textEl) return;

    textEl.textContent = message;
    toast.classList.remove('opacity-0', 'pointer-events-none', '-translate-y-4');
    toast.classList.add('opacity-100', 'translate-y-0');

    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
        toast.classList.remove('opacity-100', 'translate-y-0');
        toast.classList.add('opacity-0', 'pointer-events-none', '-translate-y-4');
    }, 2200);
}

function copyToClipboard(text) {
    if (!text) {
        showToast('등록된 계좌번호가 없습니다.');
        return;
    }

    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text)
            .then(() => showToast('계좌번호가 복사되었습니다.'))
            .catch(() => fallbackCopy(text));
    } else {
        fallbackCopy(text);
    }
}

function fallbackCopy(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
        document.execCommand('copy');
        showToast('계좌번호가 복사되었습니다.');
    } catch (_) {
        showToast('복사에 실패했습니다.');
    } finally {
        document.body.removeChild(textarea);
    }
}

/* 4. 아코디언 */
function toggleAccordion(id) {
    const content = document.getElementById(id);
    const icon = document.getElementById(`${id}-icon`);
    if (!content) return;

    const isOpen = content.classList.toggle('open');
    const trigger = content.previousElementSibling;
    if (trigger && trigger.hasAttribute('aria-expanded')) {
        trigger.setAttribute('aria-expanded', String(isOpen));
    }
    if (icon) {
        icon.classList.toggle('rotate-180', isOpen);
    }
}

/* 5. 갤러리 더보기 & 모달 (스크롤 잠금 해제 보장) */
const GALLERY_PHOTOS = Array.from({ length: 15 }, (_, i) => `photo${i + 1}.jpg`);
let currentModalIndex = 0;
let touchStartX = 0;

function unlockPageScroll() {
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
}

function toggleGallery() {
    const extras = document.querySelectorAll('#gallery-grid .extra-photo');
    const label = document.getElementById('gallery-btn-text');
    const icon = document.getElementById('gallery-btn-icon');
    if (!extras.length) return;

    const isExpanding = extras[0].classList.contains('hidden');
    extras.forEach((el) => el.classList.toggle('hidden', !isExpanding));

    if (label) label.textContent = isExpanding ? '사진 접기' : '사진 더보기';
    if (icon) icon.classList.toggle('rotate-180', isExpanding);
}

function renderThumbnails() {
    const strip = document.getElementById('thumbnail-strip');
    if (!strip) return;

    strip.innerHTML = '';
    GALLERY_PHOTOS.forEach((src, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `w-12 h-12 rounded-md overflow-hidden shrink-0 border ${
            idx === currentModalIndex ? 'border-gold ring-1 ring-gold' : 'border-transparent opacity-65'
        }`;
        btn.onclick = () => openModal(idx);

        const img = document.createElement('img');
        img.src = src;
        img.alt = `썸네일 ${idx + 1}`;
        img.className = 'w-full h-full object-cover';
        btn.appendChild(img);
        strip.appendChild(btn);
    });
}

function openModal(index) {
    const modal = document.getElementById('gallery-modal');
    const modalImg = document.getElementById('modal-img');
    const counter = document.getElementById('modal-counter');
    if (!modal || !modalImg) return;

    currentModalIndex = (index + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length;
    modalImg.src = GALLERY_PHOTOS[currentModalIndex];
    if (counter) counter.textContent = `${currentModalIndex + 1} / ${GALLERY_PHOTOS.length}`;

    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    renderThumbnails();
}

function closeModal() {
    const modal = document.getElementById('gallery-modal');
    if (!modal) return;

    modal.classList.add('hidden');
    modal.classList.remove('flex');
    unlockPageScroll();
}

function prevModalImg() {
    openModal(currentModalIndex - 1);
}

function nextModalImg() {
    openModal(currentModalIndex + 1);
}

(function bindModalGestures() {
    const area = document.getElementById('modal-touch-area');
    if (!area) return;

    area.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1) touchStartX = e.touches[0].clientX;
    }, { passive: true });

    area.addEventListener('touchend', (e) => {
        if (!e.changedTouches.length) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 45) {
            if (dx > 0) prevModalImg();
            else nextModalImg();
        }
    }, { passive: true });

    window.addEventListener('pageshow', unlockPageScroll);
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });
})();

/* 6. 캘린더 & D-Day (2027-04-10) */
(function initCalendar() {
    const titleEl = document.getElementById('calendar-title');
    const gridEl = document.getElementById('calendar-grid');
    const dDayEl = document.getElementById('d-day-counter');
    if (!titleEl || !gridEl) return;

    const year = 2027;
    const monthIndex = 3; // 4월
    const weddingDay = 10;

    titleEl.innerHTML = `<span class="text-xl tracking-wide">${year}. 04</span>`;

    const firstDay = new Date(year, monthIndex, 1).getDay();
    const lastDate = new Date(year, monthIndex + 1, 0).getDate();

    gridEl.innerHTML = '';
    for (let i = 0; i < firstDay; i += 1) {
        const empty = document.createElement('div');
        gridEl.appendChild(empty);
    }

    for (let day = 1; day <= lastDate; day += 1) {
        const cell = document.createElement('div');
        cell.textContent = String(day);
        const dayOfWeek = (firstDay + day - 1) % 7;

        cell.className = 'h-8 flex items-center justify-center rounded-full !font-sans';
        if (day === weddingDay) {
            cell.className += ' bg-gold text-white font-semibold shadow-sm';
        } else if (dayOfWeek === 0) {
            cell.className += ' text-rose-400';
        } else {
            cell.className += ' text-charcoal/85';
        }
        gridEl.appendChild(cell);
    }

    if (dDayEl) {
        const now = new Date();
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const targetStart = new Date(year, monthIndex, weddingDay);
        const diffDays = Math.round((targetStart - todayStart) / 86400000);

        if (diffDays > 0) dDayEl.textContent = `수한 ♥ 혜정 결혼식이 ${diffDays}일 남았습니다`;
        else if (diffDays === 0) dDayEl.textContent = '오늘, 수한 ♥ 혜정 결혼식입니다';
        else dDayEl.textContent = `결혼한 지 ${Math.abs(diffDays)}일 되었습니다`;
    }
})();

/* 7. 하트 폭죽(컨페티) */
function drawHeart(ctx, size) {
    ctx.beginPath();
    const topCurveHeight = size * 0.3;
    ctx.moveTo(0, topCurveHeight);
    ctx.bezierCurveTo(0, 0, -size / 2, 0, -size / 2, topCurveHeight);
    ctx.bezierCurveTo(-size / 2, (size + topCurveHeight) / 2, 0, (size + topCurveHeight) / 1.2, 0, size);
    ctx.bezierCurveTo(0, (size + topCurveHeight) / 1.2, size / 2, (size + topCurveHeight) / 2, size / 2, topCurveHeight);
    ctx.bezierCurveTo(size / 2, 0, 0, 0, 0, topCurveHeight);
    ctx.closePath();
    ctx.fill();
}

function triggerButtonConfetti(event) {
    if (event) event.stopPropagation();
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#4A90E2', '#7CB8FF', '#FFFFFF', '#F3EFEA', '#4E4A47'];
    const particles = Array.from({ length: 42 }, () => ({
        x: canvas.width * 0.5 + (Math.random() - 0.5) * 260,
        y: canvas.height * 0.28 + (Math.random() - 0.5) * 120,
        vx: (Math.random() - 0.5) * 5.5,
        vy: -Math.random() * 5 - 1.5,
        size: Math.random() * 14 + 12,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: (Math.random() - 0.5) * 0.6,
        vr: (Math.random() - 0.5) * 0.04,
        life: 1
    }));

    function frame() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        let active = 0;

        particles.forEach((p) => {
            if (p.life <= 0) return;
            active += 1;
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.14;
            p.rotation += p.vr;
            p.life -= 0.011;

            ctx.save();
            ctx.globalAlpha = Math.max(p.life, 0);
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation);
            ctx.fillStyle = p.color;
            drawHeart(ctx, p.size);
            ctx.restore();
        });

        if (active > 0) requestAnimationFrame(frame);
        else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    requestAnimationFrame(frame);
}
window.triggerButtonConfetti = triggerButtonConfetti;

/* 8. 카카오맵 초기화 (핀 + 인라인 말풍선 오버레이 포함) */
(function initKakaoMap() {
    const mapContainer = document.getElementById('map');
    const fallback = document.getElementById('map-fallback');
    if (!mapContainer) return;

    const showFallback = () => {
        if (fallback) {
            fallback.classList.remove('hidden');
            fallback.classList.add('flex');
        }
    };

    const mount = () => {
        if (!window.kakao || !window.kakao.maps) {
            showFallback();
            return;
        }
        window.kakao.maps.load(() => {
            const center = new window.kakao.maps.LatLng(37.38138, 126.65990);
            const map = new window.kakao.maps.Map(mapContainer, { center, level: 3 });

            new window.kakao.maps.Marker({
                position: center,
                map
            });

            const el = document.createElement('div');
            el.textContent = '송도 메리빌리아';
            el.style.cssText = [
                'padding:6px 12px',
                'border-radius:999px',
                'background:#24211E',
                'color:#FFFFFF',
                'font-size:12px',
                'font-weight:600',
                'white-space:nowrap',
                'box-shadow:0 4px 12px rgba(0,0,0,0.2)',
                'transform:translateY(-46px)',
                'border:1px solid rgba(197,168,128,0.7)'
            ].join(';');

            new window.kakao.maps.CustomOverlay({
                position: center,
                content: el,
                map,
                yAnchor: 1
            });
        });
    };

    if (window.kakao && window.kakao.maps) {
        mount();
    } else {
        const checkTimer = window.setInterval(() => {
            if (window.kakao && window.kakao.maps) {
                window.clearInterval(checkTimer);
                mount();
            }
        }, 200);
        window.setTimeout(() => {
            window.clearInterval(checkTimer);
            if (!window.kakao || !window.kakao.maps) showFallback();
        }, 5000);
    }
})();