import { useEffect, useState } from "react";
import { toString as qrToString } from "qrcode";

interface QRDummyProps {
  orderId: string;
}

export const QRDummy = ({ orderId }: QRDummyProps) => {
  const url = `https://tiket.ku/pay/${orderId}`;
  const [svg, setSvg] = useState<string>("");

  useEffect(() => {
    let active = true;
    qrToString(url, { type: "svg", width: 160 })
      .then((result) => {
        if (active) setSvg(result);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [url]);

  return (
    <div className="flex flex-col items-center gap-2 p-4 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest">
      <div data-testid="qr-code" dangerouslySetInnerHTML={{ __html: svg }} />
      <p className="font-body text-body-md text-light-on-surface">{url}</p>
      <p className="font-label text-label-md text-light-on-surface-variant">Pindai QR untuk membayar</p>
    </div>
  );
};

export default QRDummy;
