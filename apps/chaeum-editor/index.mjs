// 채움 편집기로 열기: 드라이브 웹(OpenCloud Web) 확장(office-editor-main 12-03 청, 설계 editor/README.md 1절 「드라이브 연결 프로그램」).
// .hwp·.hwpx 파일의 오른쪽 클릭 메뉴(와 자세히 창의 동작)에 「채움 편집기로 열기」를 넣고, 누르면 편집기를 새 탭으로 연다.
//   여는 주소: <편집기>/?id=<fileid>. 경로가 아니라 파일 번호라 AI비서가 파일을 옮겨도 같은 문서를 붙든다(docs/교훈.md 「드라이브 파일을 fileid 로 붙들기」).
//   편집기 주소는 manifest.json 의 config.editorUrl 로 준다. 없으면 드라이브 주소의 맨 앞 이름을 editor 로 바꾼 곳(storage.aiuniv.me → editor.aiuniv.me).
// 짜임은 채움슬라이드 확장(apps/chaeum-slides)과 같다. 웹이 넘기는 공유 모듈은 쓰지 않는다.

const LABEL = "채움 편집기로 열기";
const EXTS = ["hwp", "hwpx"];

function isDoc(resource) {
  if (!resource || resource.isFolder || resource.type === "folder") return false;
  const ext = String(resource.extension || String(resource.name || "").split(".").pop() || "").toLowerCase();
  return EXTS.includes(ext);
}

function defaultBase(host) {
  const parts = String(host || "").split(".");
  return parts.length > 2 ? "https://editor." + parts.slice(1).join(".") + "/" : null;
}

function editorHref(config, resource, host) {
  const id = resource && (resource.fileId || resource.id);
  const base = (config && config.editorUrl) || defaultBase(host);
  if (!id || !base) return null;
  const u = new URL(base);
  u.searchParams.set("id", id);
  return u.href;
}

function makeApp() {
  return {
    setup({ applicationConfig } = {}) {
      const action = {
        name: "chaeum-editor-open",
        id: "chaeum-editor-open",
        icon: "file-text",
        category: "secondary",
        label: () => LABEL,
        isVisible: ({ resources } = {}) => Array.isArray(resources) && resources.length === 1 && isDoc(resources[0]),
        isDisabled: () => false,
        handler: ({ resources } = {}) => {
          const href = editorHref(applicationConfig, resources[0], location.hostname);
          if (href) window.open(href, "_blank", "noopener");
        },
        class: "oc-files-actions-chaeum-editor-trigger",
      };
      const ext = (id, point) => ({ id, type: "action", extensionPointIds: [point], action });
      return {
        appInfo: { name: "채움 편집기", id: "chaeum-editor", icon: "file-text", isFileEditor: false },
        extensions: [
          ext("com.chaeumai.editor.open.context", "global.files.context-actions"),
          ext("com.chaeumai.editor.open.sidebar", "app.files.sidebar.actions"),
        ],
      };
    },
  };
}

// module federation 원격 입구
export function init() {}
export async function get() {
  return () => ({ default: makeApp() });
}

// 시험용(node 에서 주소 꼴만 본다)
export const _test = { isDoc, defaultBase, editorHref };
