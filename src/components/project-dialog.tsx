"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { scenes, type Scene } from "@/data/content";
import { details } from "@/data/details";

/** Full write-up of one project, opened from its section. */
export function ProjectDialog({ scene, onChange }: { scene: Scene | null; onChange: (s: Scene | null) => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current!;
    if (scene && !d.open) d.showModal();
    if (scene) d.scrollTop = 0;
  }, [scene]);

  const d = scene && details[scene.id];
  const next = scene && scenes[(scenes.indexOf(scene) + 1) % scenes.length];
  const close = () => ref.current?.close();

  return (
    <dialog ref={ref} className="sheet" aria-labelledby="sheet-title" onClose={() => onChange(null)} onClick={(e) => e.target === ref.current && close()}>
      {scene && d && next && (
        <div>
          <div className="sheet-bar"><button type="button" className="btn" onClick={close}>Close</button></div>
          <div className="sheet-top">
            <h2 id="sheet-title">{scene.title}</h2>
            <p>{d.problem}</p>
            <dl className="sheet-facts">
              {d.facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}
            </dl>
          </div>
          <div className="sheet-body">
            <div>
              <h3>What I did</h3>
              <ol>{d.steps.map((s) => <li key={s}>{s}</li>)}</ol>
            </div>
            <div>
              <h3>{d.foundTitle ?? "What I found"}</h3>
              <ul>{d.found.map((s) => <li key={s}>{s}</li>)}</ul>
            </div>
            {d.images && (
              <div className="sheet-shots">
                {d.images.map((i) => (
                  <figure key={i.src}>
                    <Image src={i.src} alt={i.alt} width={i.w} height={i.h} sizes="(min-width: 1120px) 1020px, 92vw" />
                    <figcaption>{i.alt}</figcaption>
                  </figure>
                ))}
              </div>
            )}
            <div className="sheet-end">
              <p>{scene.tools}</p>
              <div className="actions">
                {scene.repo && <a className="btn solid" href={scene.repo} target="_blank" rel="noreferrer">View code on GitHub</a>}
                <button type="button" className="btn" onClick={() => onChange(next)}>Next project</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
