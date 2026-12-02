// 首頁介紹影片：捲進畫面才開始靜音播放（減少動態時不自動播）；按「開聲音」換成有聲版並顯示控制列。
(function () {
  var v = document.querySelector('video.iv'), b = document.querySelector('.vid .snd');
  if (!v) return;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches, loud = false;
  if (!still && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (x) {
        if (loud) return;
        if (x.isIntersecting) { v.preload = 'auto'; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else v.pause();
      });
    }, {threshold: 0.4}).observe(v);
  }
  if (b) b.addEventListener('click', function () {
    loud = true;
    v.loop = false; v.src = v.dataset.sound; v.muted = false; v.controls = true; v.currentTime = 0;
    var p = v.play(); if (p && p.catch) p.catch(function () {});
    b.hidden = true;
    if (window.gtag) gtag('event', 'video_sound_on', {video: 'hourblok-intro'});
  });
})();
