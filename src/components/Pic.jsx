import { useState } from "react";
import { asset } from "../lib/equipmentCore.js";

/** Photo figure with the site's branch plate; on a failed load it falls back to the styled placeholder (pic-fallback). */
export default function Pic({ src, alt, cls, branch, eager = false, highPriority = false, tag, caption, plate = true }) {
  const [failed, setFailed] = useState(false);
  const fb = !src || failed;
  return (
    <figure className={"pic " + cls + (fb ? " pic-fallback" : "")} data-branch={branch}>
      {!fb && (
        <img src={asset(src)} alt={alt} loading={eager || highPriority ? undefined : "lazy"}
          fetchPriority={highPriority ? "high" : undefined} referrerPolicy="no-referrer" onError={() => setFailed(true)} />
      )}
      {tag != null && <span className="pic-tag">{tag}</span>}
      {plate && <span className="pic-plate" aria-hidden="true">{branch}</span>}
      {caption}
    </figure>
  );
}
