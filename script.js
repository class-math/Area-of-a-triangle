const transformBtn = document.getElementById('transform-btn');
const nextBtn = document.getElementById('next-btn');
const checkBtn = document.getElementById('check-btn');
const shapeBlue = document.getElementById('shape-blue-base');
const shapeGreen = document.getElementById('shape-green-extra');
const heightGuide = document.getElementById('height-guide-container');
const baseGuide = document.getElementById('base-guide-container');
const resultMsg = document.getElementById('result-message');
const hintText = document.getElementById('hint-text');

const tab1 = document.getElementById('tab-method1');
const tab2 = document.getElementById('tab-method2');

const GRID = 40;
let b, h, apexOffset, isTransformed = false, currentMethod = 1;
let lastProblem = null; // 直前の問題と同じにならないようにするため記憶しておく
const startX = 240, startY = 40;

function init() {
    isTransformed = false;
    resultMsg.classList.add('hidden');
    nextBtn.classList.add('hidden');
    transformBtn.innerText = "変形マジックを使う！";
    transformBtn.style.background = "#34495e";
    document.getElementById('user-answer').value = "";
    document.getElementById('input-base').value = "";
    document.getElementById('input-height').value = "";
    checkBtn.disabled = false;

    // 直前の問題（底辺・高さ・頂点の位置）と全く同じにならないよう、違うものが出るまで作り直す
    let next;
    do {
        const newB = Math.floor(Math.random() * 3) + 4; // 4-6
        const newH = (Math.floor(Math.random() * 2) + 2) * 2; // 4 or 6
        // apexOffset: 三角形の頂点が底辺の左端から何マス右にあるか（0なら直角三角形）
        const newApexOffset = Math.floor(Math.random() * (newB + 1)); // 0 〜 newB
        next = { b: newB, h: newH, apexOffset: newApexOffset };
    } while (
        lastProblem &&
        next.b === lastProblem.b &&
        next.h === lastProblem.h &&
        next.apexOffset === lastProblem.apexOffset
    );
    lastProblem = next;
    b = next.b;
    h = next.h;
    apexOffset = next.apexOffset;

    document.getElementById('val-base').innerText = b;
    document.getElementById('val-height').innerText = h;

    resetShapes();
}

function resetShapes() {
    const widthPx = b * GRID;
    const heightPx = h * GRID;
    const apexPx = apexOffset * GRID; // 頂点のx座標（三角形の左端からの距離）

    // reset時はアニメーションさせず、瞬時に「元の状態」を表示する
    shapeBlue.classList.add('no-transition');
    shapeGreen.classList.add('no-transition');

    shapeBlue.style.left = `${startX}px`;
    shapeBlue.style.bottom = `${startY}px`;
    shapeBlue.style.width = `${widthPx}px`;
    shapeBlue.style.height = `${heightPx}px`;
    shapeBlue.style.clipPath = `polygon(${apexPx}px 0, 0 ${heightPx}px, ${widthPx}px ${heightPx}px)`;
    shapeBlue.style.transform = "none";
    shapeBlue.style.transformOrigin = "50% 50%";

    // 高さ（頂点から底辺へ垂直に下ろした線）は、頂点の真下に表示する
    heightGuide.style.left = `${startX + apexPx}px`;
    heightGuide.style.bottom = `${startY}px`;
    heightGuide.style.height = `${heightPx}px`;
    heightGuide.querySelector('.height-label').innerText = "高さ";

    baseGuide.style.left = `${startX}px`;
    baseGuide.style.bottom = `${startY - 35}px`;
    baseGuide.style.width = `${widthPx}px`;
    document.getElementById('base-arrow').innerText = "←" + "─".repeat(b * 3) + "→";

    if (currentMethod === 1) {
        // 緑は元の三角形とまったく同じ形・同じ位置のコピー（最初は透明で重ねて待機）
        shapeGreen.style.left = `${startX}px`;
        shapeGreen.style.bottom = `${startY}px`;
        shapeGreen.style.width = `${widthPx}px`;
        shapeGreen.style.height = `${heightPx}px`;
        shapeGreen.style.clipPath = `polygon(${apexPx}px 0, 0 ${heightPx}px, ${widthPx}px ${heightPx}px)`;
        // 辺AC（頂点⇔右下）の中点を軸に180°回転させると、点対称でぴったり合わさる
        shapeGreen.style.transformOrigin = `${(apexPx + widthPx) / 2}px ${heightPx / 2}px`;
        shapeGreen.style.transform = "rotate(0deg)";
        shapeGreen.style.opacity = "0";
        hintText.innerHTML = "<strong>【2倍の平行四辺形にする方法】</strong><br>同じ三角形をもう1つ、くるっと180度回転させてくっつけると、面積2倍の四角形になるよ！";
    } else {
        // 最初は「切る前」の三角形をそのまま見せる（①と同じ完全な三角形）
        shapeBlue.style.clipPath = `polygon(${apexPx}px 0, 0 ${heightPx}px, ${widthPx}px ${heightPx}px)`;

        // 切り取られる上半分の三角形（頂点, 左辺の中点, 斜辺の中点）にちょうど合わせた箱を作る
        // 頂点から見て、この箱の左端は「頂点のx座標の半分」の位置になる
        const upperLeft = apexPx / 2;
        shapeGreen.style.left = `${startX + upperLeft}px`;
        shapeGreen.style.bottom = `${startY + heightPx / 2}px`;
        shapeGreen.style.width = `${widthPx / 2}px`;
        shapeGreen.style.height = `${heightPx / 2}px`;
        shapeGreen.style.clipPath = `polygon(${apexPx / 2}px 0, 0 ${heightPx / 2}px, ${widthPx / 2}px ${heightPx / 2}px)`;
        // 斜辺の中点（この箱の右下の角にあたる）を軸に180°回転させると台形の欠けにぴったりはまる
        shapeGreen.style.transformOrigin = "100% 100%";
        shapeGreen.style.transform = "rotate(0deg)";
        shapeGreen.style.opacity = "0";
        hintText.innerHTML = "<strong>【高さを半分にする方法】</strong><br>「変形マジック」を押すと、テントの上半分がスパッと切り取られて、くるっと回転移動するよ！";
    }

    // 強制的にレイアウトを再計算させ、上記のスタイルを「アニメーションなし」で確定させる
    void shapeBlue.offsetHeight;
    void shapeGreen.offsetHeight;

    // 次回のクリック（変形マジック）からは再びアニメーションできるようにする
    shapeBlue.classList.remove('no-transition');
    shapeGreen.classList.remove('no-transition');
}

transformBtn.addEventListener('click', () => {
    const widthPx = b * GRID;
    const heightPx = h * GRID;
    const apexPx = apexOffset * GRID;

    if (!isTransformed) {
        if (currentMethod === 1) {
            // 同じ三角形のコピーを、辺ACの中点を軸に180°回転（点対称）させて合体させる
            shapeGreen.style.opacity = "1";
            shapeGreen.style.transform = "rotate(180deg)";
            heightGuide.style.left = `${startX + apexPx + widthPx}px`;
        } else {
            // ステップ1：三角形を高さの半分でスパッと切る（瞬時に切り替え、アニメーションさせない）
            shapeBlue.classList.add('no-transition');
            shapeGreen.classList.add('no-transition');

            shapeBlue.style.clipPath =
                `polygon(0 ${heightPx}px, ${apexPx/2}px ${heightPx/2}px, ${(apexPx+widthPx)/2}px ${heightPx/2}px, ${widthPx}px ${heightPx}px)`;

            // 切り取られた上の部分（緑）を、切る前と同じ位置に一旦そのまま出現させる
            shapeGreen.style.transform = "rotate(0deg)";
            shapeGreen.style.opacity = "1";

            // 強制的にレイアウトを確定させ、「切った直後」の状態をアニメーションなしで表示する
            void shapeBlue.offsetHeight;
            void shapeGreen.offsetHeight;

            shapeBlue.classList.remove('no-transition');
            shapeGreen.classList.remove('no-transition');

            // ステップ2：切り取った三角形を、斜辺の中点を軸にくるっと180°回転 → 台形の欠けにぴったりはまり込む
            shapeGreen.style.transform = "rotate(180deg)";
            heightGuide.style.height = `${heightPx / 2}px`;
            heightGuide.querySelector('.height-label').innerText = "高さの半分";
        }
        transformBtn.innerText = "元に戻す";
        transformBtn.style.background = "#e67e22";
        isTransformed = true;
    } else {
        resetShapes();
        transformBtn.innerText = "変形マジックを使う！";
        transformBtn.style.background = "#34495e";
        isTransformed = false;
    }
});

tab1.addEventListener('click', () => {
    if(isTransformed) transformBtn.click();
    currentMethod = 1;
    tab1.classList.add('active');
    tab2.classList.remove('active');
    init();
});
tab2.addEventListener('click', () => {
    if(isTransformed) transformBtn.click();
    currentMethod = 2;
    tab2.classList.add('active');
    tab1.classList.remove('active');
    init();
});

checkBtn.addEventListener('click', () => {
    const inputBase = parseInt(document.getElementById('input-base').value, 10);
    const inputHeight = parseInt(document.getElementById('input-height').value, 10);
    const ans = parseInt(document.getElementById('user-answer').value, 10);
    resultMsg.classList.remove('hidden', 'success', 'fail');
    const correct = (b * h) / 2;

    if (isNaN(inputBase) || isNaN(inputHeight) || isNaN(ans)) {
        resultMsg.innerText = "😅 底辺・高さ・面積、すべてのマスに数字を入れてね。";
        resultMsg.classList.add('fail');
        return;
    }

    if (inputBase !== b || inputHeight !== h) {
        resultMsg.innerText = "😢 式に入れる「底辺」と「高さ」の数字をもう一度確認してみよう。";
        resultMsg.classList.add('fail');
        return;
    }

    if (ans === correct) {
        resultMsg.innerText = `🎉 正解！どちらの方法で考えても、面積は ${correct} ㎡ になるね！`;
        resultMsg.classList.add('success');
        nextBtn.classList.remove('hidden');
        checkBtn.disabled = true;
    } else {
        resultMsg.innerText = `😢 底辺・高さはOK！計算(×÷2)をもう一度確認してみよう。`;
        resultMsg.classList.add('fail');
    }
});

nextBtn.addEventListener('click', init);
init();
