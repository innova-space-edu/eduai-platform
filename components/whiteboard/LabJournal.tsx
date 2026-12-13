import React from "react";
import { journal, type LabEvent } from "./lab-missions";
export function LabJournal({
  events,
  compact = false,
}: {
  events: LabEvent[];
  compact?: boolean;
}) {
  const rows = React.useMemo(
    () =>
      journal(events).rows.sort((a, b) => Number(b.manual) - Number(a.manual)),
    [events],
  );
  return (
    <section
      aria-label="Bitácora automática"
      style={{
        padding: 12,
        marginTop: 12,
        fontSize: 13,
        borderRadius: 12,
        background: "#fffef7",
        border: "1px solid #deddd1",
        color: "#243b4d",
      }}
    >
      <strong>Bitácora de investigación · {rows.length}</strong>
      {!rows.length && (
        <p>
          Al empezar una misión se registrarán los pasos, las observaciones y
          los resultados.
        </p>
      )}
      <div style={{ maxHeight: compact ? 150 : 460, overflowY: "auto" }}>
        {rows.map(
          ({ title, archive, manual, at, detail, attempt, alert }, i) => (
            <div
              key={rows.length - i}
              style={{
                background: manual ? "#dbf8ed" : undefined,
                padding: "9px 4px",
                whiteSpace: "pre-wrap",
                overflowWrap: "anywhere",
                borderBottom: "1px solid #cddce7",
                color: alert ? "#a22d14" : undefined,
              }}
            >
              <b>
                {manual ? "✎ Mi bitácora · " : alert ? "⚠ Incidente · " : ""}
                {title}
                {attempt ? " · Intento " + attempt : ""}
                {archive ? " · anterior" : ""}
              </b>
              <div style={{ fontSize: 11, color: "#426c83" }}>
                {new Date(at).toLocaleString("es-CL")}
              </div>
              {detail}
            </div>
          ),
        )}
      </div>
    </section>
  );
}
