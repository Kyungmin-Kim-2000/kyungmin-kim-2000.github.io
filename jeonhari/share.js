(() => {
  'use strict';
  const key = '';
  const hostedImage = '';
  const instagram = 'https://www.instagram.com/jeonhari_youth/';
  const invitation = document.querySelector('link[rel="canonical"]').href;
  const title = '전하리교회 청년부 크리스마스 파티';
  const description = '12월 25일, 크리스마스 파티에 초대합니다. 선물과 행사 소식을 확인해 보세요!';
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
  function payload(imageUrl) {
    const link = {webUrl:instagram, mobileWebUrl:instagram};
    return {
      objectType:'feed',
      content:{ title, description, imageUrl, imageWidth:600, imageHeight:800, link:{...link} },
      buttons:[{title:'인스타그램 바로가기',link:{...link}}]
    };
  }
  // Kakao-hosted images expire. Reuse the upload between shares for a limited time.
  const cacheKey = 'jeonhari.christmas26.image.v1';
  function valid(url) {
    try {
      const u = new URL(url);
      return u.protocol==='https:' && !u.username && !u.password &&
        /(^|\.)(kakao\.com|kakaocdn\.net|daumcdn\.net)$/.test(u.hostname);
    } catch { return false; }
  }
  function cachedImage() {
    if (valid(hostedImage)) return hostedImage;
    try {
      const v = JSON.parse(localStorage.getItem(cacheKey));
      if (v && Date.now() < v.expires && valid(v.url)) return v.url;
    } catch {}
    return '';
  }
  async function upload() {
    const res = await fetch('./christmas.jpg',{credentials:'omit'});
    if (!res.ok) throw Error('poster');
    const jpg = await res.blob();
    if (!jpg.size || jpg.size > 5000000 || jpg.type !== 'image/jpeg') throw Error('format');
    const list = new DataTransfer();
    list.items.add(new File([jpg],'christmas.jpg',{type:jpg.type}));
    const result = await window.Kakao.Share.uploadImage({file:list.files});
    const url = result.infos.original.url;
    if (!valid(url)) throw Error('upload');
    try { localStorage.setItem(cacheKey,JSON.stringify({url,expires:Date.now()+60*86400000})); } catch {}
    return url;
  }
  function enableKakao() {
    try {
      const kakao = window.Kakao;
      if (!kakao.isInitialized()) kakao.init(key);
      if (!kakao.isInitialized() || !kakao.Share) throw Error('SDK');
      let url = cachedImage();
      share.hidden = false;
      label.textContent = url ? '카카오톡으로 공유하기' : '카카오톡 초대장 준비하기';
      share.onclick = async () => {
        setStatus('');
        if (!url) {
          share.disabled = true;
          label.textContent = '포스터 준비 중…';
          try {
            url = await upload();
            label.textContent = '카카오톡으로 공유하기';
            setStatus('준비됐습니다. 공유하기를 눌러 보낼 대화방을 선택하세요.');
          } catch {
            label.textContent = '카카오톡 초대장 다시 준비하기';
            setStatus('포스터를 불러오지 못했습니다. 다시 시도하거나 초대 링크를 복사하세요.');
          } finally { share.disabled = false; }
          return;
        }
        try {
          await kakao.Share.sendDefault(payload(url));
        } catch {
          setStatus('카카오톡 공유 창을 열 수 없습니다. 브라우저의 팝업 설정을 확인하거나 초대 링크를 복사하세요.');
        }
      };
    } catch { fallback(); }
  }
  if (!key) { fallback(); return; }
  const sdk = document.createElement('script');
  sdk.src = 'https://t1.kakaocdn.net/kakao_js_sdk/2.8.5/kakao.min.js';
  sdk.integrity = 'sha384-v6JKY3z4FUkWq21oZDHZe74YvuPk/WUrVLrDHTBojHXClOSa3iXy7sCXPY1jkFbj';
  sdk.crossOrigin = 'anonymous';
  sdk.onload = enableKakao;
  sdk.onerror = fallback;
  document.head.appendChild(sdk);
})();
