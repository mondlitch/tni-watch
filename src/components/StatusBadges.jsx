import { t } from "../lib/equipmentCore.js";

export default function StatusBadges({ it }) {
  const st = it.status === "order" || it.status === "planned" ? it.status : "service";
  return (
    <>
      <span className={"eq-badge " + st}>{t(st)}</span>
      {it.status === "service" && it.onOrder > 0 && <span className="eq-badge order">+{it.onOrder} {t("order")}</span>}
    </>
  );
}
