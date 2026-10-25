import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const FILE = resolve(process.cwd(), "public/.well-known/assetlinks.json");

function readStatement() {
  const raw = readFileSync(FILE, "utf8");
  return JSON.parse(raw) as Array<{
    relation: string[];
    target: {
      namespace: string;
      package_name: string;
      sha256_cert_fingerprints: string[];
    };
  }>;
}

describe("Android digital asset links", () => {
  it("delegates all URLs to the D-Coramed trusted web activity package", () => {
    const statements = readStatement();
    expect(statements).toHaveLength(1);
    const [statement] = statements;
    expect(statement.relation).toEqual(["delegate_permission/common.handle_all_urls"]);
    expect(statement.target.namespace).toBe("android_app");
    expect(statement.target.package_name).toBe("com.dcoramed.twa");
  });

  it("lists only the signing certificate fingerprint Google must accept", () => {
    const [statement] = readStatement();
    expect(statement.target.sha256_cert_fingerprints).toEqual([
      "09:75:2D:53:07:53:55:FA:60:6C:CB:D1:E2:3C:67:9F:FB:88:AE:AF:83:29:B5:98:DF:E1:A4:06:53:C3:04:BB",
    ]);
  });
});
