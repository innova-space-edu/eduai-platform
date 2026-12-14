import { readEvents, type LabEvent } from "./lab-missions";
export const currentNotebookKey = "eduai-digital-whiteboard-current-v4";
// Keep only pending events outside the notebook. Never serialize the canvas on each gesture.
const journalKey = (id: string) => "eduai-lab-pending-v1:" + id;
function pending(id: string) {
  return readEvents(JSON.parse(localStorage.getItem(journalKey(id)) || "[]"));
}
export function mergeLabLog(id: string, events: LabEvent[]) {
  try {
    const delta = pending(id);
    if (!delta.length) return events;
    const seen = new Set(
      events.map((e) => JSON.stringify([e.at, e.key, e.id, e.text, e.run, e.simulation])),
    );
    return [
      ...events,
      ...delta.filter(
        (e) => !seen.has(JSON.stringify([e.at, e.key, e.id, e.text, e.run, e.simulation])),
      ),
    ];
  } catch {
    return events;
  }
}
export function readLabLog(expectedId?:string) {
  try {
    let n = JSON.parse(localStorage.getItem(currentNotebookKey) || "null");
    if(expectedId&&n?.id!==expectedId){const library=JSON.parse(localStorage.getItem("eduai-digital-whiteboard-library-v4")||"[]");n=Array.isArray(library)?library.find(b=>b?.id===expectedId):null}
    if(expectedId&&n?.id!==expectedId)return null;
    return typeof n?.id === "string" && Array.isArray(n.pages)
      ? {
          id: n.id as string,
          events: mergeLabLog(n.id, readEvents(n.labEvents)),
        }
      : null;
  } catch {
    return null;
  }
}
export function appendLabEvent(id: string, event: LabEvent) {
  localStorage.setItem(journalKey(id), JSON.stringify([...pending(id), event]));
}
// Called only after the notebook and its library copy have been saved successfully.
export function confirmLabLog(id: string, events: LabEvent[]) {
  try {
    const key = journalKey(id);
    if (
      localStorage.getItem(key) &&
      mergeLabLog(id, events).length === events.length
    )
      localStorage.removeItem(key);
  } catch {}
}
