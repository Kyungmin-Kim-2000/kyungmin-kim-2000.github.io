(() => {
  'use strict';
  const key = '2f20d252ba84e6fbd678f24ac8e734a9';
  const templateId = 140337;
  const invitation = document.querySelector('link[rel="canonical"]').href;
  const title = '전하리교회 청년부 크리스마스 파티';
  const share = document.getElementById('share');
  const label = share.querySelector('span');
  const copy = document.getElementById('copy');
  const status = document.getElementById('status');
  const manual = document.getElementById('manual');
  const setStatus = value => { status.textContent = value; };
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(invitation);
      manual.hidden = true;
      setStatus('초대 링크를 복사했습니다. 카카오톡 대화창에 붙여넣으세요.');
    } catch {
      manual.value = invitation;
      manual.hidden = false;
      manual.focus();
      manual.select();
      setStatus('아래 주소를 복사해 카카오톡에 붙여넣으세요.');
    }
  });
  function fallback() {
    share.hidden = typeof navigator.share !== 'function';
    label.textContent = '초대 링크 공유하기';
    share.onclick = async () => {
      try { await navigator.share({title, url:invitation}); }
      catch (error) { if (error.name !== 'AbortError') copy.click(); }
    };
  }
  function enableKakao() {
    try {
      const kakao = window.Kakao;
      if (!kakao.isInitialized()) kakao.init(key);
      if (!kakao.isInitialized() || !kakao.Share) throw Error('SDK');
      const imageUrl = new URL('christmas.jpg', invitation).href;
      label.textContent = '카카오톡으로 공유하기';
      share.hidden = false;
      share.onclick = async () => {
        setStatus('');
        try {
          await kakao.Share.sendCustom({templateId, templateArgs: {POSTER: imageUrl}});
        } catch {
          setStatus('공유 창을 열 수 없습니다. 브라우저에서 팝업을 허용하거나 초대 링크를 복사하세요.');
        }
      };
    } catch { fallback(); }
  }
  const sdk = document.createElement('script');
  sdk.src = 'https://t1.kakaocdn.net/kakao_js_sdk/2.8.5/kakao.min.js';
  sdk.integrity = 'sha384-v6JKY3z4FUkWq21oZDHZe74YvuPk/WUrVLrDHTBojHXClOSa3iXy7sCXPY1jkFbj';
  sdk.crossOrigin = 'anonymous';
  sdk.onload = enableKakao;
  sdk.onerror = fallback;
  document.head.appendChild(sdk);
})();
