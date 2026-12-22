'use strict';

// [이미지 저장·드래그·롱프레스 가드]
(function initImageSaveGuard() {
    document.addEventListener('contextmenu', (e) => {
        if (e.target && (e.target.tagName === 'IMG' || e.target.closest('img, #modal-touch-area, #gallery-grid, #hero-photo-frame'))) {
            e.preventDefault();
        }
    }, { capture: true });

    document.addEventListener('dragstart', (e) => {
        if (e.target && (e.target.tagName === 'IMG' || e.target.closest('img'))) {
            e.preventDefault();
        }
    }, { capture: true });

    document.addEventListener('selectstart', (e) => {
        if (e.target && e.target.closest && e.target.closest('#gallery-modal, #gallery-grid, #hero-photo-frame')) {
            e.preventDefault();
        }
    }, { capture: true });
})();

// [대문 사진 전용 핀치·더블탭 확대 차단]
(function initHeroZoomLock() {
    const heroFrame = document.getElementById('hero-photo-frame');
    if (!heroFrame) return;

    let lastHeroTap = 0;

    heroFrame.addEventListener('touchstart', (e) => {
        if (e.touches.length > 1) {
            e.preventDefault();
        }
    }, { passive: false });

    heroFrame.addEventListener('touchmove', (e) => {
        if (e.touches.length > 1) {
            e.preventDefault();
        }
    }, { passive: false });

    heroFrame.addEventListener('touchend', (e) => {
        const now = Date.now();
        if (now - lastHeroTap < 320) {
            e.preventDefault();
            lastHeroTap = 0;
        } else {
            lastHeroTap = now;
        }
    }, { passive: false });

    heroFrame.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false });
    heroFrame.addEventListener('gesturechange', (e) => e.preventDefault(), { passive: false });
})();

// [이미지 깨짐 폴백 - 숨김 처리하지 않고 배경만 유지]
function initImageFallbacks() {
    document.querySelectorAll('img').forEach((img) => {
        img.addEventListener('error', () => {
            if (img.parentElement) {
                img.parentElement.classList.add('bg-cream-dark');
            }
        }, { once: true });
    });
}

// [대문 사진 src·스타일 고정]
(function lockHeroPhoto() {
    const heroImg = document.getElementById('hero-photo') || document.querySelector('#hero-photo-frame img');
    if (!heroImg) return;

    const lockedSrc = heroImg.getAttribute('data-locked-src') || 'photo.jpg';

    const enforceHeroPhoto = () => {
        if (heroImg.getAttribute('src') !== lockedSrc) {
            heroImg.setAttribute('src', lockedSrc);
        }
        heroImg.style.opacity = '1';
        heroImg.style.transform = 'none';
    };

    enforceHeroPhoto();
    heroImg.addEventListener('error', enforceHeroPhoto);

    const observer = new MutationObserver(enforceHeroPhoto);
    observer.observe(heroImg, { attributes: true, attributeFilter: ['src', 'style', 'class'] });
})();

// [카카오맵 초기화 - SDK 로딩 대기 & 폴백]
function initKakaoMap(attempt = 0) {
    const container = document.getElementById('map');
    const fallback = document.getElementById('map-fallback');
    if (!container) return;

    if (typeof kakao === 'undefined' || !kakao.maps) {
        if (attempt < 25) {
            setTimeout(() => initKakaoMap(attempt + 1), 200);
        } else if (fallback) {
            container.classList.add('hidden');
            fallback.classList.remove('hidden');
            fallback.classList.add('flex');
        }
        return;
    }

    kakao.maps.load(() => {
        const pinLatLng = new kakao.maps.LatLng(37.38138, 126.65990);
        const mapCenter = new kakao.maps.LatLng(37.38120, 126.65780);

        const map = new kakao.maps.Map(container, {
            center: mapCenter,
            level: 4
        });

        const content = document.createElement('div');
        content.style.cssText = 'background:transparent!important;border:none!important;box-shadow:none!important;padding:0;margin:0;line-height:0;';
        content.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="32" viewBox="0 0 29 42" style="display:block;background:transparent;filter:drop-shadow(0px 1.5px 2px rgba(0,0,0,0.25));">
                <path d="M14.5 0C6.5 0 0 6.5 0 14.5c0 10.9 14.5 27.5 14.5 27.5s14.5-16.6 14.5-27.5C29 6.5 22.5 0 14.5 0z" fill="#2E70FF"/>
                <circle cx="14.5" cy="14.5" r="5" fill="#FFFFFF"/>
            </svg>
        `;

        const customOverlay = new kakao.maps.CustomOverlay({
            position: pinLatLng,
            content,
            xAnchor: 0.5,
            yAnchor: 1.0
        });
        customOverlay.setMap(map);

        const keepPosition = () => customOverlay.setPosition(pinLatLng);
        kakao.maps.event.addListener(map, 'zoom_changed', keepPosition);
        kakao.maps.event.addListener(map, 'dragend', keepPosition);

        setTimeout(() => {
            map.relayout();
            map.setCenter(mapCenter);
            keepPosition();
        }, 300);
    });
}

// [폭죽 파티클]
const canvas = document.getElementById('confetti-canvas');
const ctx = canvas ? canvas.getContext('2d') : null;
let width = canvas ? (canvas.width = window.innerWidth) : 0;
let height = canvas ? (canvas.height = window.innerHeight) : 0;

window.addEventListener('resize', () => {
    if (!canvas) return;
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
});

const heartEmojis = ['🤍', '🖤', '💙'];
const sparkColors = ['#C5A880', '#FFFDF9', '#7BA7FF', '#E8DCC9'];
let particles = [];
let burstTimers = [];
let lastBurstAt = 0;

class HeartParticle {
    constructor(x, y, isUpwardBurst = false) {
        this.x = x;
        this.y = y;
        this.emoji = heartEmojis[Math.floor(Math.random() * heartEmojis.length)];
        this.size = Math.random() * 6 + 14;
        this.opacity = 1;
        this.fade = Math.random() * 0.009 + 0.0065;

        if (isUpwardBurst) {
            const spreadAngle = ((Math.random() - 0.5) * 110 - 115) * (Math.PI / 180);
            const speed = Math.random() * 4.2 + 6.4;
            this.vx = Math.cos(spreadAngle) * speed;
            this.vy = Math.sin(spreadAngle) * speed;
            this.gravity = 0.17;
            this.drag = 0.974;
        } else {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 4.5 + 3.2;
            this.vx = Math.cos(angle) * speed;
            this.vy = Math.sin(angle) * speed - 2.8;
            this.gravity = 0.14;
            this.drag = 0.976;
        }

        this.drift = (Math.random() - 0.5) * 0.22;
        this.rotation = (Math.random() - 0.5) * 0.45;
        this.vRot = (Math.random() - 0.5) * 0.045;
    }

    update() {
        this.x += this.vx + Math.sin(this.y * 0.025) * this.drift;
        this.y += this.vy;
        this.vy += this.gravity;
        this.vx *= this.drag;
        this.vy *= 0.99;
        this.opacity -= this.fade;
        this.rotation += this.vRot;
    }

    draw() {
        if (!ctx || this.opacity <= 0) return;
        ctx.save();
        ctx.globalAlpha = Math.max(this.opacity, 0);
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.font = `${this.size}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.emoji, 0, 0);
        ctx.restore();
    }
}

class SparkParticle {
    constructor(x, y, isUpwardBurst = false) {
        this.x = x;
        this.y = y;
        this.color = sparkColors[Math.floor(Math.random() * sparkColors.length)];
        this.radius = Math.random() * 2.2 + 1.4;
        this.opacity = 1;
        this.fade = Math.random() * 0.018 + 0.012;

        if (isUpwardBurst) {
            const spreadAngle = ((Math.random() - 0.5) * 115 - 115) * (Math.PI / 180);
            const speed = Math.random() * 5.2 + 5.6;
            this.vx = Math.cos(spreadAngle) * speed;
            this.vy = Math.sin(spreadAngle) * speed;
            this.gravity = 0.16;
            this.drag = 0.968;
        } else {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 5.5 + 2.8;
            this.vx = Math.cos(angle) * speed;
            this.vy = Math.sin(angle) * speed - 2.2;
            this.gravity = 0.13;
            this.drag = 0.972;
        }
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += this.gravity;
        this.vx *= this.drag;
        this.vy *= 0.988;
        this.opacity -= this.fade;
    }

    draw() {
        if (!ctx || this.opacity <= 0) return;
        ctx.save();
        ctx.globalAlpha = Math.max(this.opacity, 0);
        ctx.fillStyle = this.color;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

function clearBurstTimers() {
    burstTimers.forEach((id) => clearTimeout(id));
    burstTimers = [];
}

function spawnFireworkBurst(originX, originY, isUpwardBurst = false, heartCount = 26, sparkCount = 34) {
    const now = Date.now();
    if (isUpwardBurst && now - lastBurstAt < 350) return;
    lastBurstAt = now;

    for (let i = 0; i < heartCount; i++) {
        const id = setTimeout(() => {
            particles.push(new HeartParticle(
                originX + (Math.random() - 0.5) * 12,
                originY + (Math.random() - 0.5) * 8,
                isUpwardBurst
            ));
        }, i * 12);
        burstTimers.push(id);
    }

    for (let j = 0; j < sparkCount; j++) {
        const id = setTimeout(() => {
            particles.push(new SparkParticle(
                originX + (Math.random() - 0.5) * 10,
                originY + (Math.random() - 0.5) * 6,
                isUpwardBurst
            ));
        }, j * 8);
        burstTimers.push(id);
    }
}

function triggerInitialConfetti() {
    spawnFireworkBurst(width / 2, height * 0.34, false, 28, 36);
}

function triggerButtonConfetti(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    spawnFireworkBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, true, 26, 36);
}

function animateConfetti() {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        particles[i].draw();
        if (particles[i].opacity <= 0) particles.splice(i, 1);
    }
    requestAnimationFrame(animateConfetti);
}

let initialConfettiFired = false;

function fireInitialConfettiOnce() {
    if (initialConfettiFired) return;
    initialConfettiFired = true;
    triggerInitialConfetti();
}

// [폰트 로드 확인 후 이름 노출: Sonpyeonji 우선 -> 1.8초 폴백 Noto Serif KR 볼드 + 폭죽]
function prepareCoupleNameAndConfetti() {
    const el = document.querySelector('.couple-name-style');
    if (!el) {
        fireInitialConfettiOnce();
        return;
    }

    el.classList.remove('font-ready', 'font-fallback');

    let settled = false;
    const finish = (mode) => {
        if (settled) return;
        settled = true;
        clearTimeout(safetyTimer);
        el.classList.remove('font-ready', 'font-fallback');
        el.classList.add(mode === 'script' ? 'font-ready' : 'font-fallback');
        requestAnimationFrame(() => {
            fireInitialConfettiOnce();
        });
    };

    const safetyTimer = setTimeout(() => {
        finish('fallback');
    }, 1800);

    const checkScriptReady = () => {
        if (document.fonts && document.fonts.check && document.fonts.check('48px "Sonpyeonji"')) {
            finish('script');
            return true;
        }
        return false;
    };

    if (document.fonts && document.fonts.load) {
        document.fonts.load('48px "Sonpyeonji"')
            .then((loaded) => {
                const isLoaded = Array.isArray(loaded) ? loaded.length > 0 : false;
                if (isLoaded || checkScriptReady()) {
                    finish('script');
                }
            })
            .catch(() => {});

        if (document.fonts.ready) {
            document.fonts.ready.then(() => {
                checkScriptReady();
            }).catch(() => {});
        }
    }
}

// [갤러리 4·8·11번 상단 여백 & 5번 목록 좌측 벽 제거 / 모달 흰 프레임 유지]
function applyGalleryHeadroom() {
    const headroomTargets = ['photo4', 'photo8', 'photo11'];
    const zoomTargets = ['photo5'];
    const imgs = document.querySelectorAll('#gallery-grid img, #thumbnail-strip img');

    imgs.forEach((img) => {
        const src = (img.getAttribute('src') || '').toLowerCase();
        const isHeadroom = headroomTargets.some((name) => src.includes(name));
        const isPhoto5 = zoomTargets.some((name) => src.includes(name));

        img.style.setProperty('object-fit', 'cover', 'important');

        if (isPhoto5) {
            if (img.closest('#gallery-grid')) {
                img.style.setProperty('object-position', '88% 35%', 'important');
                img.style.setProperty('transform-origin', 'right center', 'important');
                img.style.setProperty('transform', 'scale(1.24)', 'important');
            } else {
                img.style.setProperty('object-position', 'center center', 'important');
                img.style.setProperty('transform-origin', 'center center', 'important');
                img.style.setProperty('transform', 'none', 'important');
            }
        } else if (isHeadroom) {
            if (img.closest('#gallery-grid')) {
                img.style.setProperty('object-position', '50% 6%', 'important');
                img.style.setProperty('transform-origin', 'center center', 'important');
                img.style.setProperty('transform', 'translateY(4%) scale(1.08)', 'important');
            } else {
                img.style.setProperty('object-position', '50% 8%', 'important');
                img.style.setProperty('transform', 'none', 'important');
            }
        } else {
            img.style.setProperty('object-position', 'center center', 'important');
            img.style.setProperty('transform-origin', 'center center', 'important');
            img.style.setProperty('transform', 'none', 'important');
        }
    });
}

// [갤러리 & 모달 - 확대 잠금 · 스와이프·더블탭 분리]
let isGalleryExpanded = false;
function toggleGallery() {
    const extraPhotos = document.querySelectorAll('.extra-photo');
    const btnText = document.getElementById('gallery-btn-text');
    const btnIcon = document.getElementById('gallery-btn-icon');
    const gallerySection = document.getElementById('gallery-section');

    if (!isGalleryExpanded) {
        extraPhotos.forEach((el) => el.classList.remove('hidden'));
        if (btnText) btnText.textContent = '사진 접기';
        if (btnIcon) btnIcon.className = 'fa-solid fa-chevron-up text-[10px] text-gold';
        isGalleryExpanded = true;
        applyGalleryHeadroom();
    } else {
        if (gallerySection) gallerySection.scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => {
            extraPhotos.forEach((el) => el.classList.add('hidden'));
            if (btnText) btnText.textContent = '사진 더보기';
            if (btnIcon) btnIcon.className = 'fa-solid fa-chevron-down text-[10px] text-gold';
            isGalleryExpanded = false;
            applyGalleryHeadroom();
        }, 300);
    }
}

const galleryImages = [
    'photo1.jpg', 'photo2.jpg', 'photo3.jpg', 'photo4.jpg', 'photo5.jpg',
    'photo6.jpg', 'photo7.jpg', 'photo8.jpg', 'photo9.jpg', 'photo10.jpg',
    'photo11.jpg', 'photo12.jpg', 'photo13.jpg', 'photo14.jpg', 'photo15.jpg'
];
let currentImgIdx = 0;
let currentScale = 1;
const MAX_SCALE = 1.5;

const modal = document.getElementById('gallery-modal');
const modalImg = document.getElementById('modal-img');
const modalCounter = document.getElementById('modal-counter');
const thumbnailStrip = document.getElementById('thumbnail-strip');
const touchArea = document.getElementById('modal-touch-area');

function isZoomed() {
    return currentScale > 1.01;
}

function updateModalNavButtons() {
    if (!modal) return;
    const navButtons = modal.querySelectorAll('button[onclick*="ModalImg"]');
    navButtons.forEach((btn) => {
        btn.disabled = isZoomed();
        btn.classList.toggle('opacity-20', isZoomed());
        btn.classList.toggle('pointer-events-none', isZoomed());
    });
}

function initThumbnailStrip() {
    if (!thumbnailStrip) return;
    thumbnailStrip.innerHTML = '';
    galleryImages.forEach((imgUrl, index) => {
        const thumbWrap = document.createElement('button');
        thumbWrap.type = 'button';
        thumbWrap.className = 'relative w-12 h-12 rounded-md overflow-hidden flex-shrink-0 border-2 transition-all focus:outline-none';

        const thumb = document.createElement('img');
        thumb.src = imgUrl;
        thumb.alt = `썸네일 ${index + 1}`;
        thumb.className = 'w-full h-full object-cover';

        thumbWrap.appendChild(thumb);
        thumbWrap.onclick = () => {
            if (isZoomed()) return;
            showModalImg(index);
        };
        thumbnailStrip.appendChild(thumbWrap);
    });
    applyGalleryHeadroom();
}

function openModal(index) {
    currentImgIdx = ((index % galleryImages.length) + galleryImages.length) % galleryImages.length;
    initThumbnailStrip();
    showModalImg(currentImgIdx, true);
    if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    }
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
    document.body.style.overflow = '';
    resetZoom();
}

function showModalImg(index, forceResetZoom = false) {
    if (isZoomed() && !forceResetZoom) return;

    const safeIdx = ((index % galleryImages.length) + galleryImages.length) % galleryImages.length;
    currentImgIdx = safeIdx;
    if (modalImg) modalImg.src = galleryImages[safeIdx];
    if (modalCounter) modalCounter.textContent = `${safeIdx + 1} / ${galleryImages.length}`;
    resetZoom();

    if (!thumbnailStrip) return;
    Array.from(thumbnailStrip.children).forEach((thumbBtn, idx) => {
        if (idx === safeIdx) {
            thumbBtn.className = 'relative w-12 h-12 rounded-md overflow-hidden flex-shrink-0 border-2 border-gold scale-105 opacity-100 transition-all';
            thumbBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        } else {
            thumbBtn.className = 'relative w-12 h-12 rounded-md overflow-hidden flex-shrink-0 border-2 border-transparent opacity-60 transition-all';
        }
    });
}

function nextModalImg() {
    if (isZoomed()) return;
    showModalImg(currentImgIdx + 1);
}

function prevModalImg() {
    if (isZoomed()) return;
    showModalImg(currentImgIdx - 1);
}

function resetZoom() {
    currentScale = 1;
    if (modalImg) modalImg.style.transform = 'scale(1)';
    updateModalNavButtons();
}

let touchStartX = 0;
let touchStartY = 0;
let touchMoved = false;
let isMultiTouch = false;
let lastTapTime = 0;

if (touchArea && modalImg) {
    touchArea.addEventListener('touchstart', (e) => {
        if (e.touches.length > 1) {
            isMultiTouch = true;
            touchMoved = false;
            return;
        }
        isMultiTouch = false;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        touchMoved = false;
    }, { passive: true });

    touchArea.addEventListener('touchmove', (e) => {
        if (e.touches.length > 1) {
            isMultiTouch = true;
            return;
        }
        if (isMultiTouch) return;

        const dx = Math.abs(e.touches[0].clientX - touchStartX);
        const dy = Math.abs(e.touches[0].clientY - touchStartY);
        if (dx > 12 || dy > 12) {
            touchMoved = true;
        }
    }, { passive: true });

    touchArea.addEventListener('touchend', (e) => {
        const endX = e.changedTouches[0]?.clientX ?? touchStartX;
        const deltaX = endX - touchStartX;

        if (!isMultiTouch && !isZoomed() && touchMoved && Math.abs(deltaX) > 55) {
            deltaX < 0 ? nextModalImg() : prevModalImg();
        } else if (!isMultiTouch && !touchMoved) {
            const now = Date.now();
            if (now - lastTapTime < 320) {
                currentScale = isZoomed() ? 1 : MAX_SCALE;
                modalImg.style.transform = `scale(${currentScale})`;
                updateModalNavButtons();
                lastTapTime = 0;
            } else {
                lastTapTime = now;
            }
        }

        if (e.touches.length === 0) {
            isMultiTouch = false;
        }
    }, { passive: true });
}

if (modal) {
    modal.addEventListener('click', (e) => {
        if (e.target === modal && !isZoomed()) closeModal();
    });
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && !modal.classList.contains('hidden')) {
        closeModal();
    }
});

// [아코디언 & 복사]
function toggleAccordion(id) {
    const content = document.getElementById(id);
    if (!content) return;
    const icon = document.getElementById(`${id}-icon`);
    const trigger = content.previousElementSibling;
    const isOpen = content.classList.toggle('open');
    if (trigger) trigger.setAttribute('aria-expanded', String(isOpen));
    if (icon) icon.style.transform = isOpen ? 'rotate(180deg)' : 'rotate(0deg)';
}

function copyToClipboard(text) {
    const savedScrollY = window.scrollY;
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text)
            .then(() => showToast('계좌번호가 복사되었습니다.'))
            .catch(() => fallbackCopy(text, savedScrollY));
    } else {
        fallbackCopy(text, savedScrollY);
    }
}

function fallbackCopy(text, savedScrollY) {
    const temp = document.createElement('textarea');
    temp.value = text;
    temp.setAttribute('readonly', '');
    temp.style.cssText = 'position:fixed;top:0;left:-9999px;opacity:0;';
    document.body.appendChild(temp);
    temp.select();
    let succeeded = false;
    try {
        succeeded = document.execCommand('copy');
    } catch (_) {
        succeeded = false;
    }
    document.body.removeChild(temp);
    window.scrollTo(0, savedScrollY);
    showToast(succeeded ? '계좌번호가 복사되었습니다.' : '복사에 실패했습니다. 직접 복사해 주세요.');
}

let toastTimer = null;
function showToast(message) {
    const toast = document.getElementById('toast-notification');
    const msgEl = document.getElementById('toast-message');
    if (!toast || !msgEl) return;
    msgEl.textContent = message;
    toast.classList.remove('opacity-0', 'pointer-events-none', '-translate-y-4');
    toast.classList.add('opacity-100', 'translate-y-0');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.remove('opacity-100', 'translate-y-0');
        toast.classList.add('opacity-0', 'pointer-events-none', '-translate-y-4');
    }, 2500);
}

// [캘린더 & D-Day]
const WEDDING_DATE = new Date(2027, 3, 10, 13, 20, 0);
let countdownTimer = null;

function renderCalendar() {
    const grid = document.getElementById('calendar-grid');
    const title = document.getElementById('calendar-title');
    if (!grid || !title) return;

    title.innerHTML = '<span class="text-[28px] font-semibold leading-none">4</span><span class="text-[21px] font-medium leading-none ml-0.5">월</span>';
    grid.innerHTML = '';

    const firstDayIndex = new Date(2027, 3, 1).getDay();
    const totalDays = new Date(2027, 4, 0).getDate();

    for (let i = 0; i < firstDayIndex; i++) {
        grid.appendChild(Object.assign(document.createElement('div'), { className: 'h-9' }));
    }
    for (let day = 1; day <= totalDays; day++) {
        const dayEl = document.createElement('div');
        dayEl.className = 'h-9 flex items-center justify-center relative font-light text-slate-700 text-sm';
        if (day === 10) {
            dayEl.innerHTML = `<span class="relative z-10 font-bold text-white">${day}</span><span class="absolute inset-0 m-auto w-8 h-8 bg-[#C5A880] rounded-full flex items-center justify-center animate-pulse shadow-md"></span>`;
        } else {
            dayEl.textContent = day;
        }
        grid.appendChild(dayEl);
    }
}

function updateCountdown() {
    const now = new Date();
    const diff = WEDDING_DATE - now;
    const counterEl = document.getElementById('d-day-counter');
    if (!counterEl) return;

    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weddingStart = new Date(2027, 3, 10);
    const dayDiff = Math.round((weddingStart - todayStart) / (1000 * 60 * 60 * 24));

    if (dayDiff === 0) {
        counterEl.textContent = '2027. 04. 10. 토 오후 1시 20분 · 오늘 결혼식';
    } else if (dayDiff > 0 || diff > 0) {
        counterEl.textContent = `2027. 04. 10. 토 오후 1시 20분 · D-${Math.max(dayDiff, 1)}`;
    } else {
        counterEl.textContent = `2027. 04. 10. 토 오후 1시 20분 · D+${Math.abs(dayDiff)}`;
    }
}

window.addEventListener('DOMContentLoaded', () => {
    initImageFallbacks();
    initKakaoMap();
    animateConfetti();
    renderCalendar();
    updateCountdown();
    countdownTimer = setInterval(updateCountdown, 1000);
    prepareCoupleNameAndConfetti();
    applyGalleryHeadroom();
});

window.addEventListener('beforeunload', () => {
    if (countdownTimer) clearInterval(countdownTimer);
    clearBurstTimers();
});

window.addEventListener('pageshow', () => {
    document.body.style.overflow = '';
    updateCountdown();
    applyGalleryHeadroom();
});

document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
        document.body.style.overflow = '';
        initKakaoMap();
    }
});