import { useState } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";

/** An installed app window can stay open for hours, so it also looks for a new version by itself. */
const CHECK_EVERY_MS = 10 * 60 * 1000;

/** Offers a reload when a new version has been deployed; never reloads on its own. */
export function UpdateNotice() {
  const [dismissed, setDismissed] = useState(false);
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      if (!registration) return;
      const check = () => void registration.update().catch(() => {});
      setInterval(check, CHECK_EVERY_MS);
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") check();
      });
    },
  });

  if (!needRefresh || dismissed) return null;

  return (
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
  );
}
