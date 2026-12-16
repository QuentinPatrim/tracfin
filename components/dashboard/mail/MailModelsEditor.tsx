// components/dashboard/mail/MailModelsEditor.tsx — Paramètres : vos modèles d'e-mails
//
// Un bloc par e-mail de la marche à suivre. Par défaut, le texte proposé par Klaris ;
// « Modifier » ouvre l'éditeur, « Enregistrer » le remplace pour toute l'agence.
// Les repères ({client}, {bien}…) s'insèrent d'un clic et s'adaptent à chaque dossier.

"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Pencil, RotateCcw, ShieldAlert } from "lucide-react";
import { MAIL_TEMPLATES, PLACEHOLDERS, defaultModel, type MailId } from "./templates";
import { loadMailModels } from "./MailComposer";

const ORDER: MailId[] = ["refus", "pieces", "infos", "validation", "convocation"];
type Models = Partial<Record<MailId, { subject: string; body: string }>>;

export default function MailModelsEditor() {
  const [models, setModels] = useState<Models>({});
  const [open, setOpen] = useState<MailId | null>(null);
  useEffect(() => { loadMailModels(true).then(setModels); }, []);
  const refresh = async () => setModels(await loadMailModels(true));

  return (
    <ul className="mm">
      {ORDER.map((id) => (
        <li key={id} className="mm-item" data-open={open === id ? "" : undefined}>
          <div className="mm-row">
            <div className="mm-t">
              <b>{MAIL_TEMPLATES[id].title}</b>
              <span>{MAIL_TEMPLATES[id].to === "client" ? "Au client" : "À votre correspondant LCB-FT"} · {models[id] ? "votre modèle" : "texte proposé par Klaris"}</span>
            </div>
            {open !== id && (
              <button type="button" className="ghost-btn small" onClick={() => setOpen(id)}><Pencil width={13} height={13} />Modifier</button>
            )}
          </div>
          {open === id && <Editor id={id} own={models[id]} onClose={() => setOpen(null)} onSaved={refresh} />}
        </li>
      ))}
    </ul>
  );
}

function Editor({ id, own, onClose, onSaved }: { id: MailId; own?: { subject: string; body: string }; onClose: () => void; onSaved: () => Promise<void> }) {
  const start = own ?? defaultModel(id);
  const [subject, setSubject] = useState(start.subject);
  const [body, setBody] = useState(start.body);
  const [state, setState] = useState<"idle" | "saving" | "error">("idle");
  const ta = useRef<HTMLTextAreaElement>(null);

  const insert = (key: string) => {
    const el = ta.current;
    if (!el) return setBody((b) => b + key);
    const { selectionStart: a, selectionEnd: b } = el;
    const next = body.slice(0, a) + key + body.slice(b);
    setBody(next);
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(a + key.length, a + key.length); });
  };

  const save = async () => {
    setState("saving");
    const res = await fetch("/api/mail-models", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mailId: id, subject, body }) }).catch(() => null);
    if (!res?.ok) return setState("error");
    await onSaved();
    setState("idle");
    onClose();
  };
  const reset = async () => {
    setState("saving");
    await fetch(`/api/mail-models?mailId=${id}`, { method: "DELETE" }).catch(() => null);
    await onSaved();
    setState("idle");
    onClose();
  };

  const warning = MAIL_TEMPLATES[id].warning;
  return (
    <div className="mm-ed">
      {warning && <p className="mm-warn"><ShieldAlert width={15} height={15} /><span>{warning}</span></p>}
      <label className="mm-f">
        <span>Objet</span>
        <input value={subject} onChange={(e) => setSubject(e.target.value)} />
      </label>
      <label className="mm-f">
        <span>Texte</span>
        <textarea ref={ta} value={body} onChange={(e) => setBody(e.target.value)} rows={12} />
      </label>
      <div className="mm-ph">
        <small>Insérer :</small>
        {PLACEHOLDERS.map((p) => (
          <button key={p.key} type="button" onClick={() => insert(p.key)} title={`Remplacé par le ${p.label} de chaque dossier`}>{p.label}</button>
        ))}
      </div>
      {state === "error" && <p className="mm-err">L&apos;enregistrement a échoué. Réessayez.</p>}
      <div className="mm-act">
        <button type="button" className="btn-grad small" onClick={save} disabled={state === "saving" || !subject.trim() || !body.trim()}>
          <Check width={14} height={14} />{state === "saving" ? "Enregistrement…" : "Enregistrer mon modèle"}
        </button>
        <button type="button" className="ghost-btn small" onClick={onClose}>Annuler</button>
        {own && (
          <button type="button" className="ghost-btn small" onClick={reset} disabled={state === "saving"}>
            <RotateCcw width={13} height={13} />Revenir au texte de Klaris
          </button>
        )}
      </div>
    </div>
  );
}
