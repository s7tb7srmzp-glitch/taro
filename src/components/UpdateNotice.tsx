import { useRef, useState } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";

declare const __APP_VERSION__: string;

/** An installed app window can stay open for hours, so it also looks for a new version by itself. */
const CHECK_EVERY_MS = 3 * 60 * 1000;

/**
 * Offers a reload when a new version has been deployed; never reloads on its own. Also shows which
 * build is running, with a button to look for a newer one right away.
 */
export function UpdateNotice() {
  const [dismissed, setDismissed] = useState(false);
  const [status, setStatus] = useState("");
  const registrationRef = useRef<ServiceWorkerRegistration | null>(null);
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      if (!registration) return;
      registrationRef.current = registration;
      const check = () => void registration.update().catch(() => {});
      setInterval(check, CHECK_EVERY_MS);
      window.addEventListener("focus", check);
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") check();
      });
    },
  });

  async function checkNow() {
    setDismissed(false);
    const registration = registrationRef.current;
    if (!registration) return setStatus("이 브라우저에서는 확인할 수 없어요.");
    setStatus("확인 중…");
    try {
      await registration.update();
      setStatus(registration.installing || registration.waiting ? "새 버전을 받고 있어요." : "최신 버전이에요.");
    } catch {
      setStatus("확인하지 못했어요. 인터넷 연결을 확인해 주세요.");
    }
  }

  return (
    <>
      <footer className="app-version no-print">
        <span>버전 {__APP_VERSION__}</span>
        <button type="button" className="btn btn--ghost" onClick={() => void checkNow()}>
          업데이트 확인
        </button>
        {status && !needRefresh && <span role="status">{status}</span>}
      </footer>

      {needRefresh && !dismissed && (
        <div className="update-notice no-print" role="status">
          <p>
            <strong>새 버전이 있어요.</strong> 진행 중인 채팅상담은 남아요. 학습 모드 리딩은 먼저 저장해 주세요.
          </p>
          <div className="update-notice__actions">
            <button type="button" className="btn btn--primary" onClick={() => void updateServiceWorker(true)}>
              새로고침
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => setDismissed(true)}>
              나중에
            </button>
          </div>
        </div>
      )}
    </>
  );
}
