@font-face {
    font-family: 'Sonpyeonji';
    src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/naverfont_05@1.0/Handletter.woff') format('woff');
    font-weight: normal;
    font-style: normal;
    font-display: block;
}

.couple-name-style {
    font-family: 'Sonpyeonji', sans-serif !important;
    font-size: 3rem !important;
    font-weight: 400 !important;
    color: #4A4543 !important;
    letter-spacing: 0.02em;
    line-height: 1.2;
}

body {
    background-color: #FAF8F5;
    color: #24211E;
    font-family: 'Noto Serif KR', serif;
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
    padding-bottom: env(safe-area-inset-bottom);
}

.section-heading-ko {
    font-family: 'Noto Serif KR', serif !important;
    font-size: 1.25rem !important;
    font-weight: 500 !important;
    letter-spacing: -0.02em !important;
    color: #24211E !important;
    line-height: 1.4 !important;
}

.glass-btn {
    background: rgba(255, 255, 255, 0.25);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.4);
}

#confetti-canvas {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100dvh;
    pointer-events: none;
    z-index: 9999;
}

/* 사진 길게 눌러 저장·드래그 방지 */
img {
    -webkit-user-drag: none;
    -webkit-touch-callout: none;
    -webkit-user-select: none;
    user-select: none;
    pointer-events: auto;
    background-color: #F2ECE1;
}

.accordion-content {
    max-height: 0;
    overflow: hidden;
    transition: max-height 0.4s ease-in-out, opacity 0.3s ease-in-out;
    opacity: 0;
}

.accordion-content.open {
    max-height: 1500px;
    opacity: 1;
}

.zoomable-image {
    transition: transform 0.2s cubic-bezier(0.25, 1, 0.5, 1);
    transform-origin: center center;
}

#modal-img {
    border-radius: 0;
    background-color: transparent;
}

#modal-touch-area,
#modal-img {
    touch-action: manipulation;
}
