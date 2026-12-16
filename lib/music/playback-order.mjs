/** @param {string[]} order
 * @param {ReadonlySet<string>} playableIds
 * @param {string | undefined} currentId
 * @param {boolean} shuffle
 * @param {boolean} repeatAll
 * @param {Set<string>} visited
 * @param {() => number} [random]
 * @returns {string | undefined}
 */
export function nextPlaybackId(order, playableIds, currentId, shuffle, repeatAll, visited, random = Math.random) {
  const playable = order.filter((id) => playableIds.has(id));
  if (!playable.length) return undefined;
  if (!shuffle) {
    return order.slice(order.indexOf(currentId ?? "") + 1).find((id) => playableIds.has(id)) ??
      (repeatAll ? playable[0] : undefined);
  }
  if (currentId) visited.add(currentId);
  let candidates = playable.filter((id) => !visited.has(id));
  if (!candidates.length && repeatAll) {
    visited.clear();
    // Avoid an immediate repeat without counting the previous cycle\'s last song in the new cycle.
    candidates = playable.length > 1 ? playable.filter((id) => id !== currentId) : playable;
  }
  return candidates[Math.floor(random() * candidates.length)];
}

/** Mix follows the displayed queue; manual next can wrap existing playable songs without a network request.
 * @param {string[]} order
 * @param {ReadonlySet<string>} playable
 * @param {string | undefined} current
 * @param {boolean} manual
 * @returns {string | undefined}
 */
export function nextMixId(order,playable,current,manual){
 const next=order.slice(order.indexOf(current??"")+1).find(id=>id!==current&&playable.has(id));
 return next??(manual?order.find(id=>id!==current&&playable.has(id)):undefined);
}
