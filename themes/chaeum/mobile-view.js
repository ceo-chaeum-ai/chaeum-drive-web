// 파일 목록 기본 보기를 「촘촘하게」(resource-table-condensed)로 연다(사람 12-12 09:48 「촘촘하게 보기를 기본으로 하자」).
// OpenCloud Web 7.5.0 은 기본이 바둑판(resource-tiles)이고, 기본 보기를 고르는 설정이 없다.
// 보기 방식은 localStorage 「oc-options_view-mode」 에 남는다. 앱이 이 값을 읽기 전에 돌아야 하므로
// config 의 scripts(앱이 뜬 뒤 실림)가 아니라 index.html <head> 에 nginx sub_filter 로 끼운다(core/README.md).
// 한 번만 정한다. 그 뒤 사람이 다른 보기로 바꾸면 그대로 둔다. 전에 고른 값이 있어도 이번 한 번은 촘촘하게로 바꾼다.
// (11-25 판은 휴대폰 폭에서만 목록 보기로 열었다. 이번 판이 그 일을 겸한다.)
(function () {
  try {
    var KEY = 'oc-options_view-mode';
    var DONE = 'chaeum-view-condensed-set';
    if (localStorage.getItem(DONE)) return;
    localStorage.setItem(KEY, 'resource-table-condensed');
    localStorage.setItem(DONE, '1');
  } catch (e) {}
})();
// 왼쪽 메뉴를 접어 둔 사람(ko-apply.js 의 접기 단추, 12-12)은 첫 화면부터 접힌 채로 그린다. 펼쳤다 접히는 움찔을 없앤다.
try { if (localStorage.getItem('chaeum-nav-closed') === '1') document.documentElement.classList.add('chaeum-nav-closed'); } catch (e) {}
