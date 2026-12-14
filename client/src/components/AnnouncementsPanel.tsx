import { ArrowLeft, Megaphone, ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { publicAsset } from "../lib/assets";

export default function AnnouncementsPanel({ onClose }: { onClose: () => void }) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [frameHeight, setFrameHeight] = useState(980);

  useEffect(() => {
    const receiveSize = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== frameRef.current?.contentWindow) return;
      if (event.data?.type !== "neh-announcements-size" || !Number.isFinite(event.data.height)) return;
      setFrameHeight(Math.max(720, Math.min(12_000, Math.ceil(event.data.height))));
    };
    window.addEventListener("message", receiveSize);
    return () => window.removeEventListener("message", receiveSize);
  }, []);

  return (
    <section className="announcements-in-app" aria-labelledby="announcements-title">
      <header className="announcements-page-head">
        <div className="announcements-heading">
          <div className="announcements-mark"><Megaphone size={19} /></div>
          <div>
            <span className="announcements-kicker">ÖĞRENCİ HAYATI · TOPLULUK</span>
            <h1 id="announcements-title">Duyurular</h1>
            <p>Ana sitenin içindeki duyuru panosu. Oturumun ana hesabınla paylaşılır.</p>
          </div>
        </div>
        <button className="announcements-back" type="button" onClick={onClose}>
          <ArrowLeft size={15} /> Koç ekranına dön
        </button>
      </header>
      <div className="announcements-session-note"><ShieldCheck size={15} /><span>Giriş bilgilerin ana site hesabından alınır. Duyuru ve etkileşim verileri şu an bu cihazda saklanır.</span></div>
      <iframe
        ref={frameRef}
        className="announcements-frame"
        src={publicAsset("duyurular.html?embed=1")}
        title="Öğrenci Hayatı duyuru panosu"
        height={frameHeight}
        loading="lazy"
      />
    </section>
  );
}
