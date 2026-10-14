import { QRCodeSVG } from "qrcode.react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function FamilyQR({ familyCode, familyName, phone }: { familyCode: string; familyName: string; phone: string }) {
  const payload = JSON.stringify({ code: familyCode, phone, name: familyName, app: "dcoramed-family" });
  return (
    <Card className="border-2 border-indigo-200 bg-white">
      <CardHeader><CardTitle className="text-sm">Family QR — Scan at Reception</CardTitle></CardHeader>
      <CardContent className="flex flex-col items-center gap-3">
        <div className="bg-white p-3 rounded-xl border shadow-sm">
          <QRCodeSVG value={payload} size={160} level="M" includeMargin />
        </div>
        <Badge variant="outline" className="font-mono text-lg">{familyCode}</Badge>
        <p className="text-[11px] text-muted-foreground text-center">Scan to auto-add members • {familyName} • {phone}</p>
        <p className="text-[10px] text-muted-foreground">Login: {phone} / {phone.slice(-6)}</p>
      </CardContent>
    </Card>
  );
}
