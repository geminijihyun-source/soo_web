const noBtn = document.getElementById('no-btn');
const yesBtn = document.getElementById('yes-btn');
const container = document.getElementById('container');
const celebration = document.getElementById('celebration');

const teasePhrases = [
    "어딜??", "못잡지렁?", "느려!!", "메롱~", "응 아니야~",
    "잡아봐라~", "ㅋㅋ루삥뽕", "킹받쥬?", "절대 안돼!", "사랑해줘!"
];

// 상태 변수
let hasDodged = false;
let canDodge = true;
let mouseX = 0;
let mouseY = 0;
let yesX = 0;
let yesY = 0;

// 마우스 위치 추적 (예 버튼 따라다니기용)
document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
});

// 아니오 버튼이 body로 이동했는지 여부
let noBtnMoved = false;

// 아니오 버튼 도망 함수
function dodgeButton(e) {
    if (!canDodge) return;

    // 쿨다운 설정 (짧게 해서 더 민감하게)
    canDodge = false;
    setTimeout(() => { canDodge = true; }, 50);

    // 마우스 위치
    const mx = e.clientX;
    const my = e.clientY;

    // 버튼 현재 위치 (body로 이동 전에 먼저 측정)
    const rect = noBtn.getBoundingClientRect();
    const btnW = rect.width;
    const btnH = rect.height;
    const btnCX = rect.left + btnW / 2;
    const btnCY = rect.top + btnH / 2;

    // 첫 도망 시: 버튼들을 body로 이동 (transform 부모에서 탈출)
    if (!hasDodged) {
        hasDodged = true;

        // noBtn을 body로 이동
        document.body.appendChild(noBtn);
        noBtn.style.position = 'fixed';
        noBtn.style.margin = '0';
        noBtn.style.zIndex = '100';
        // 현재 시각적 위치 유지
        noBtn.style.left = rect.left + 'px';
        noBtn.style.top = rect.top + 'px';
        noBtnMoved = true;

        // yesBtn도 body로 이동
        setupYesButtonFollow();
    }

    // 도망 방향 계산 (마우스 → 버튼 방향)
    let dx = btnCX - mx;
    let dy = btnCY - my;

    // 거리
    const dist = Math.sqrt(dx * dx + dy * dy);

    // 정규화 (거리가 너무 작으면 랜덤 방향)
    if (dist > 5) {
        dx /= dist;
        dy /= dist;
    } else {
        const angle = Math.random() * Math.PI * 2;
        dx = Math.cos(angle);
        dy = Math.sin(angle);
    }

    // 도망 거리 (더 멀리!)
    const escapeDistance = 500 + Math.random() * 150;

    // 새 위치 계산
    let newX = btnCX + dx * escapeDistance - btnW / 2;
    let newY = btnCY + dy * escapeDistance - btnH / 2;

    // 화면 경계
    const padding = 50;
    const screenW = window.innerWidth;
    const screenH = window.innerHeight;

    // 코너 감지: 버튼이 경계 근처에 있으면 반대쪽으로 텔레포트
    const cornerThreshold = 150;
    const isNearLeft = btnCX < cornerThreshold;
    const isNearRight = btnCX > screenW - cornerThreshold;
    const isNearTop = btnCY < cornerThreshold;
    const isNearBottom = btnCY > screenH - cornerThreshold;

    // 코너에 몰렸으면 반대쪽으로 순간이동
    if ((isNearLeft || isNearRight) && (isNearTop || isNearBottom)) {
        // 코너! 대각선 반대쪽으로 텔레포트
        newX = isNearLeft ? screenW - btnW - padding - Math.random() * 100 : padding + Math.random() * 100;
        newY = isNearTop ? screenH - btnH - padding - Math.random() * 100 : padding + Math.random() * 100;
    } else if (isNearLeft || isNearRight) {
        // 좌우 벽: 반대쪽으로
        newX = isNearLeft ? screenW - btnW - padding - Math.random() * 200 : padding + Math.random() * 200;
        newY = padding + Math.random() * (screenH - btnH - padding * 2);
    } else if (isNearTop || isNearBottom) {
        // 상하 벽: 반대쪽으로
        newX = padding + Math.random() * (screenW - btnW - padding * 2);
        newY = isNearTop ? screenH - btnH - padding - Math.random() * 200 : padding + Math.random() * 200;
    }

    // 최종 클램프 (혹시 모를 경계 이탈 방지)
    newX = Math.max(padding, Math.min(screenW - btnW - padding, newX));
    newY = Math.max(padding, Math.min(screenH - btnH - padding, newY));

    // 위치 적용
    noBtn.style.left = newX + 'px';
    noBtn.style.top = newY + 'px';
    noBtn.style.transform = `rotate(${(Math.random() - 0.5) * 20}deg)`;

    // 텍스트 변경
    if (Math.random() > 0.5) {
        noBtn.innerText = teasePhrases[Math.floor(Math.random() * teasePhrases.length)];
    }

    // 놀림 텍스트 생성
    showTeaseText(newX + btnW / 2, newY);
}

// 예 버튼 따라다니기 설정
function setupYesButtonFollow() {
    const rect = yesBtn.getBoundingClientRect();
    yesX = rect.left;
    yesY = rect.top;

    // body로 이동
    document.body.appendChild(yesBtn);
    yesBtn.style.position = 'fixed';
    yesBtn.style.margin = '0';
    yesBtn.style.zIndex = '100';
    yesBtn.style.left = yesX + 'px';
    yesBtn.style.top = yesY + 'px';

    requestAnimationFrame(followMouse);
}

// 예 버튼이 마우스 따라다니기
function followMouse() {
    if (container.classList.contains('hidden')) return;

    const targetX = mouseX - yesBtn.offsetWidth / 2;
    const targetY = mouseY - yesBtn.offsetHeight / 2;

    // 부드럽게 따라가기 (lerp)
    yesX += (targetX - yesX) * 0.12;
    yesY += (targetY - yesY) * 0.12;

    yesBtn.style.left = yesX + 'px';
    yesBtn.style.top = yesY + 'px';

    requestAnimationFrame(followMouse);
}

// 놀림 텍스트 표시
function showTeaseText(x, y) {
    const text = document.createElement('div');
    text.classList.add('tease-text');
    text.innerText = teasePhrases[Math.floor(Math.random() * teasePhrases.length)];
    text.style.left = x + 'px';
    text.style.top = y + 'px';
    const hue = Math.floor(Math.random() * 60) + 300;
    text.style.color = `hsl(${hue}, 100%, 60%)`;
    document.body.appendChild(text);

    setTimeout(() => text.remove(), 1000);
}

// 이벤트 리스너 (mousemove로 더 민감하게)
noBtn.addEventListener('mousemove', dodgeButton);
noBtn.addEventListener('mouseenter', dodgeButton);
noBtn.addEventListener('click', dodgeButton);

// 예 버튼 클릭 시 축하 화면
yesBtn.addEventListener('click', () => {
    container.classList.add('hidden');
    noBtn.style.display = 'none';
    yesBtn.style.display = 'none';
    celebration.classList.remove('hidden');

    const celebImg = celebration.querySelector('img');
    celebImg.src = 'rose.jpg';
    celebration.querySelector('h1').innerText = "오다주웠다. 밥 단디 사랑한데이!";

    document.body.style.animation = 'none';
    document.body.style.background = '#ffcce0';

    createHearts();
    setInterval(spawnHeartBatch, 200);
});

function createHearts() {
    for (let i = 0; i < 50; i++) {
        spawnHeart();
    }
}

function spawnHeartBatch() {
    for (let i = 0; i < 10; i++) {
        spawnHeart();
    }
}

function spawnHeart() {
    const heart = document.createElement('div');
    heart.classList.add('heart');
    const icons = ['❤️', '💖', '💝', '💕', '💗', '💓', '💞'];
    if (Math.random() < 0.1) icons.push('💩', '🤡', '😽');

    heart.innerHTML = icons[Math.floor(Math.random() * icons.length)];
    heart.style.left = Math.random() * 100 + 'vw';
    heart.style.top = '-50px';
    heart.style.fontSize = (Math.random() * 40 + 20) + 'px';
    heart.style.animationDuration = (Math.random() * 2 + 2) + 's';

    document.body.appendChild(heart);
    setTimeout(() => heart.remove(), 4000);
}
