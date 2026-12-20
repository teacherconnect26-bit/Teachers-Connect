"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import { cloudinarySrc } from "@/lib/cloudinary-url";
import type { EventTopic, Post, SiteContent, SiteSettings } from "@/lib/types";

type Tab = "settings" | "conclave" | "initiatives" | "updates" | "media";

type MediaImage = {
  publicId: string;
  url: string;
  bytes: number;
  width: number;
  height: number;
  createdAt: string;
};

const emptyPost = (): Post => ({
  id: "", kind: "update", title: "", date: "", summary: "", body: "", imageUrl: "",
  imagePublicId: "", imageAlt: "", gallery: [], videoUrl: "", videoPublicId: "",
  linkLabel: "", linkUrl: "", published: true, sortOrder: 0,
});

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function Field({ label, value, onChange, type = "text", max, rows, required }: {
  label: string; value: string; onChange: (value: string) => void; type?: string; max?: number; rows?: number; required?: boolean;
}) {
  return <label className="field"><span>{label}</span>{type === "textarea"
    ? <textarea value={value} onChange={(event) => onChange(event.target.value)} maxLength={max} rows={rows} required={required} />
    : <input value={value} onChange={(event) => onChange(event.target.value)} type={type} maxLength={max} required={required} />}</label>;
}

function ImageEditor({ value, onChange, folder, label }: {
  value: { url: string; publicId: string; alt: string };
  onChange: (value: { url: string; publicId: string; alt: string }) => void;
  folder: "site" | "posts";
  label: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");

  async function upload(file?: File) {
    if (!file) return;
    setError("");
    setProgress("Preparing upload…");
    try {
      const signResponse = await fetch("/api/images/signature", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ folder }),
      });
      if (!signResponse.ok) throw new Error("Could not authorize the upload.");
      const signed = await signResponse.json() as {
        timestamp: number; folder: string; signature: string; cloudName: string; apiKey: string;
      };
      const form = new FormData();
      form.append("file", file);
      form.append("timestamp", String(signed.timestamp));
      form.append("folder", signed.folder);
      form.append("signature", signed.signature);
      form.append("api_key", signed.apiKey);
      setProgress("Uploading…");
      const uploadResponse = await fetch(`https://api.cloudinary.com/v1_1/${signed.cloudName}/image/upload`, { method: "POST", body: form });
      const uploaded = await uploadResponse.json() as { secure_url?: string; public_id?: string; error?: { message?: string } };
      if (!uploadResponse.ok || !uploaded.secure_url || !uploaded.public_id) throw new Error(uploaded.error?.message || "Upload failed.");
      onChange({ url: uploaded.secure_url, publicId: uploaded.public_id, alt: value.alt });
      setProgress("Upload complete.");
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed.");
      setProgress("");
    }
  }

  function remove() {
    onChange({ url: "", publicId: "", alt: value.alt });
  }

  return (
    <div className="image-editor">
      {value.url ? <Image className="image-preview" src={cloudinarySrc(value.url)} alt={value.alt || label} width={380} height={253} /> : <div className="image-preview image-empty">No image</div>}
      <div>
        <strong>{label}</strong>
        <Field label="Alt text" value={value.alt} onChange={(next) => onChange({ ...value, alt: next })} max={180} />
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => void upload(event.target.files?.[0])} hidden />
        <div className="item-actions"><button className="button button-secondary" type="button" onClick={() => inputRef.current?.click()}>Replace</button>{value.url && <button className="button button-quiet" type="button" onClick={remove}>Remove</button>}</div>
        {progress && <p className="image-progress" role="status">{progress}</p>}
        {error && <p className="editor-message error" role="alert">{error}</p>}
      </div>
    </div>
  );
}

function SettingsPanel({ value, onChange }: { value: SiteSettings; onChange: (value: SiteSettings) => void }) {
  function update<K extends keyof SiteSettings>(key: K, next: SiteSettings[K]) { onChange({ ...value, [key]: next }); }
  return (
    <div>
      <h2>Site settings</h2>
      <Field label="Brand name" value={value.brandName} onChange={(next) => update("brandName", next)} max={80} required />
      <Field label="Brand mark" value={value.brandMark} onChange={(next) => update("brandMark", next)} max={8} required />
      <ImageEditor label="Brand logo" value={{ url: value.brandLogoUrl, publicId: value.brandLogoPublicId, alt: value.brandLogoAlt }} onChange={(next) => onChange({ ...value, brandLogoUrl: next.url, brandLogoPublicId: next.publicId, brandLogoAlt: next.alt })} folder="site" />
      <fieldset><legend>Navigation labels</legend><div className="form-row three">
        <Field label="Home" value={value.navLabels.home} onChange={(next) => update("navLabels", { ...value.navLabels, home: next })} max={40} required />
        <Field label="Conclave" value={value.navLabels.conclave} onChange={(next) => update("navLabels", { ...value.navLabels, conclave: next })} max={40} required />
        <Field label="Initiatives" value={value.navLabels.initiatives} onChange={(next) => update("navLabels", { ...value.navLabels, initiatives: next })} max={40} required />
        <Field label="Updates" value={value.navLabels.updates} onChange={(next) => update("navLabels", { ...value.navLabels, updates: next })} max={40} required />
      </div></fieldset>
      <Field label="Hero headline" value={value.heroHeadline} onChange={(next) => update("heroHeadline", next)} max={180} required />
      <Field label="Hero subtext" value={value.heroSubtext} onChange={(next) => update("heroSubtext", next)} max={560} rows={3} required />
      <div className="form-row"><Field label="Primary button label" value={value.heroPrimaryLabel} onChange={(next) => update("heroPrimaryLabel", next)} max={60} /><Field label="Primary button URL" value={value.heroPrimaryUrl} onChange={(next) => update("heroPrimaryUrl", next)} type="url" max={1600} /></div>
      <div className="form-row"><Field label="Secondary button label" value={value.heroSecondaryLabel} onChange={(next) => update("heroSecondaryLabel", next)} max={60} /><Field label="Secondary button URL" value={value.heroSecondaryUrl} onChange={(next) => update("heroSecondaryUrl", next)} type="url" max={1600} /></div>
      <div className="form-row"><Field label="Header button label" value={value.headerButtonLabel} onChange={(next) => update("headerButtonLabel", next)} max={60} /><Field label="Header button URL" value={value.headerButtonUrl} onChange={(next) => update("headerButtonUrl", next)} type="url" max={1600} /></div>
      <ImageEditor label="Hero image" value={{ url: value.heroImageUrl, publicId: value.heroImagePublicId, alt: value.heroImageAlt }} onChange={(next) => onChange({ ...value, heroImageUrl: next.url, heroImagePublicId: next.publicId, heroImageAlt: next.alt })} folder="site" />
      <Field label="Footer text" value={value.footerText} onChange={(next) => update("footerText", next)} max={400} rows={2} />
      <fieldset><legend>Footer links</legend>{value.footerLinks.map((link, index) => <div className="item-card" key={index}><div className="form-row"><Field label={`Link ${index + 1} label`} value={link.label} onChange={(next) => update("footerLinks", value.footerLinks.map((item, itemIndex) => itemIndex === index ? { ...item, label: next } : item))} max={60} /><Field label={`Link ${index + 1} URL`} value={link.url} onChange={(next) => update("footerLinks", value.footerLinks.map((item, itemIndex) => itemIndex === index ? { ...item, url: next } : item))} type="url" max={1600} /></div><button className="button button-quiet" type="button" onClick={() => update("footerLinks", value.footerLinks.filter((_, itemIndex) => itemIndex !== index))}>Remove link</button></div>)}
        <button className="button button-secondary" type="button" onClick={() => update("footerLinks", [...value.footerLinks, { label: "", url: "" }])}>Add footer link</button>
      </fieldset>
      <fieldset><legend>Public page copy</legend>
        <div className="form-row">
          <Field label="Upcoming label" value={value.copy.upcomingLabel} onChange={(next) => update("copy", { ...value.copy, upcomingLabel: next })} max={60} />
          <Field label="Event details label" value={value.copy.eventDetailsLabel} onChange={(next) => update("copy", { ...value.copy, eventDetailsLabel: next })} max={60} />
        </div>
        <div className="form-row">
          <Field label="Initiatives heading" value={value.copy.initiativesHeading} onChange={(next) => update("copy", { ...value.copy, initiativesHeading: next })} max={80} />
          <Field label="All initiatives label" value={value.copy.allInitiativesLabel} onChange={(next) => update("copy", { ...value.copy, allInitiativesLabel: next })} max={60} />
        </div>
        <div className="form-row">
          <Field label="Updates heading" value={value.copy.updatesHeading} onChange={(next) => update("copy", { ...value.copy, updatesHeading: next })} max={80} />
          <Field label="All updates label" value={value.copy.allUpdatesLabel} onChange={(next) => update("copy", { ...value.copy, allUpdatesLabel: next })} max={60} />
        </div>
        <div className="form-row">
          <Field label="Read more label" value={value.copy.readMoreLabel} onChange={(next) => update("copy", { ...value.copy, readMoreLabel: next })} max={60} />
          <Field label="Read update label" value={value.copy.readUpdateLabel} onChange={(next) => update("copy", { ...value.copy, readUpdateLabel: next })} max={60} />
        </div>
        <Field label="No initiatives text" value={value.copy.noInitiativesText} onChange={(next) => update("copy", { ...value.copy, noInitiativesText: next })} max={180} />
        <Field label="No updates text" value={value.copy.noUpdatesText} onChange={(next) => update("copy", { ...value.copy, noUpdatesText: next })} max={180} />
        <Field label="Initiatives introduction" value={value.copy.initiativesIntro} onChange={(next) => update("copy", { ...value.copy, initiativesIntro: next })} max={560} rows={3} />
        <Field label="Updates introduction" value={value.copy.updatesIntro} onChange={(next) => update("copy", { ...value.copy, updatesIntro: next })} max={560} rows={3} />
        <div className="form-row">
          <Field label="Conclave eyebrow" value={value.copy.eventEyebrow} onChange={(next) => update("copy", { ...value.copy, eventEyebrow: next })} max={80} />
          <Field label="See event updates label" value={value.copy.seeEventUpdatesLabel} onChange={(next) => update("copy", { ...value.copy, seeEventUpdatesLabel: next })} max={60} />
        </div>
        <div className="form-row">
          <Field label="Date label" value={value.copy.dateLabel} onChange={(next) => update("copy", { ...value.copy, dateLabel: next })} max={40} />
          <Field label="Location label" value={value.copy.locationLabel} onChange={(next) => update("copy", { ...value.copy, locationLabel: next })} max={40} />
        </div>
        <div className="form-row">
          <Field label="Venue announcement" value={value.copy.venueTbaLabel} onChange={(next) => update("copy", { ...value.copy, venueTbaLabel: next })} max={80} />
          <Field label="Programme heading" value={value.copy.programmeHeading} onChange={(next) => update("copy", { ...value.copy, programmeHeading: next })} max={80} />
        </div>
        <div className="form-row">
          <Field label="Venue label" value={value.copy.venueLabel} onChange={(next) => update("copy", { ...value.copy, venueLabel: next })} max={40} />
          <Field label="Location announcement" value={value.copy.locationTbaLabel} onChange={(next) => update("copy", { ...value.copy, locationTbaLabel: next })} max={80} />
        </div>
        <div className="form-row">
          <Field label="Date announcement" value={value.copy.dateTbaLabel} onChange={(next) => update("copy", { ...value.copy, dateTbaLabel: next })} max={80} />
          <Field label="Awards heading" value={value.copy.awardsHeading} onChange={(next) => update("copy", { ...value.copy, awardsHeading: next })} max={80} />
        </div>
        <Field label="Tentative date suffix" value={value.copy.tentativeSuffix} onChange={(next) => update("copy", { ...value.copy, tentativeSuffix: next })} max={30} />
        <div className="form-row">
          <Field label="Conclave details label" value={value.copy.conclaveDetailsLabel} onChange={(next) => update("copy", { ...value.copy, conclaveDetailsLabel: next })} max={60} />
          <Field label="Update fallback date" value={value.copy.updateFallbackDateLabel} onChange={(next) => update("copy", { ...value.copy, updateFallbackDateLabel: next })} max={80} />
        </div>
        <Field label="Participation heading" value={value.copy.participationHeading} onChange={(next) => update("copy", { ...value.copy, participationHeading: next })} max={80} />
        <Field label="Participation available text" value={value.copy.participationAvailableText} onChange={(next) => update("copy", { ...value.copy, participationAvailableText: next })} max={240} />
        <Field label="Participation unavailable text" value={value.copy.participationUnavailableText} onChange={(next) => update("copy", { ...value.copy, participationUnavailableText: next })} max={240} />
        <Field label="View updates label" value={value.copy.viewUpdatesLabel} onChange={(next) => update("copy", { ...value.copy, viewUpdatesLabel: next })} max={60} />
      </fieldset>
    </div>
  );
}

function MediaPanel() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [images, setImages] = useState<MediaImage[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    setError("");
    const response = await fetch("/api/images");
    const body = await response.json() as { images?: MediaImage[]; error?: string };
    if (!response.ok) throw new Error(body.error || "Could not load media.");
    setImages(body.images ?? []);
  }

  useEffect(() => {
    void load().catch((loadError: Error) => setError(loadError.message));
  }, []);

  async function upload(file?: File) {
    if (!file) return;
    setBusy(true); setError(""); setMessage("");
    try {
      const signResponse = await fetch("/api/images/signature", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ folder: "site" }),
      });
      if (!signResponse.ok) throw new Error("Could not authorize the upload.");
      const signed = await signResponse.json() as {
        timestamp: number; folder: string; signature: string; cloudName: string; apiKey: string;
      };
      const form = new FormData();
      form.append("file", file);
      form.append("timestamp", String(signed.timestamp));
      form.append("folder", signed.folder);
      form.append("signature", signed.signature);
      form.append("api_key", signed.apiKey);
      const response = await fetch(`https://api.cloudinary.com/v1_1/${signed.cloudName}/image/upload`, { method: "POST", body: form });
      const uploaded = await response.json() as { error?: { message?: string } };
      if (!response.ok) throw new Error(uploaded.error?.message || "Upload failed.");
      await load();
      setMessage("Image uploaded.");
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function remove(publicId: string) {
    if (!window.confirm("Delete this image from Cloudinary? It will also stop appearing in any saved slots that use it.")) return;
    setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/images/delete", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ publicId }),
      });
      if (!response.ok) throw new Error((await response.json()).error || "Delete failed.");
      setImages((current) => current.filter((image) => image.publicId !== publicId));
      setMessage("Image deleted.");
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Delete failed.");
    } finally {
      setBusy(false);
    }
  }

  return <div>
    <h2>Media</h2>
    <p>Upload and manage images stored in Cloudinary.</p>
    <div className="media-upload">
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(event) => void upload(event.target.files?.[0])} />
      <button className="button" type="button" disabled={busy} onClick={() => inputRef.current?.click()}>{busy ? "Working…" : "Upload image"}</button>
      <button className="button button-quiet" type="button" disabled={busy} onClick={() => void load()}>Refresh</button>
    </div>
    {message && <p className="editor-message" role="status">{message}</p>}
    {error && <p className="editor-message error" role="alert">{error}</p>}
    {images.length
      ? <div className="media-grid">{images.map((image) => <article className="media-card" key={image.publicId}>
          <Image src={cloudinarySrc(image.url)} alt="" width={400} height={267} />
          <strong title={image.publicId}>{image.publicId}</strong>
          <small>{image.width} × {image.height} · {Math.max(1, Math.round(image.bytes / 1024))} KB</small>
          <button className="button button-quiet" type="button" disabled={busy} onClick={() => void remove(image.publicId)}>Delete</button>
        </article>)}</div>
      : <p>No media uploaded yet.</p>}
  </div>;
}

function ConclavePanel({ content, onChange }: { content: SiteContent; onChange: (content: SiteContent) => void }) {
  const event = content.event;
  const setEvent = (next: SiteContent["event"]) => onChange({ ...content, event: next });
  function move(index: number, offset: number) {
    const topics = [...content.topics];
    const target = index + offset;
    if (target < 0 || target >= topics.length) return;
    [topics[index], topics[target]] = [topics[target], topics[index]];
    onChange({ ...content, topics: topics.map((topic, sortOrder) => ({ ...topic, sortOrder })) });
  }
  return <div><h2>Conclave</h2>
    <Field label="Event title" value={event.title} onChange={(title) => setEvent({ ...event, title })} max={110} required />
    <div className="form-row"><Field label="Date" value={event.date} onChange={(date) => setEvent({ ...event, date })} type="date" /><label className="field"><span>Date status</span><select value={event.dateStatus} onChange={(e) => setEvent({ ...event, dateStatus: e.target.value as SiteContent["event"]["dateStatus"] })}><option>Tentative</option><option>Confirmed</option><option>To be announced</option></select></label></div>
    <div className="form-row"><Field label="City" value={event.city} onChange={(city) => setEvent({ ...event, city })} max={80} /><Field label="Venue" value={event.venue} onChange={(venue) => setEvent({ ...event, venue })} max={220} /></div>
    <Field label="Event introduction" value={event.summary} onChange={(summary) => setEvent({ ...event, summary })} max={560} rows={4} required />
    <ImageEditor label="Conclave hero image" value={{ url: event.heroImageUrl, publicId: event.heroImagePublicId, alt: event.heroImageAlt }} onChange={(next) => setEvent({ ...event, heroImageUrl: next.url, heroImagePublicId: next.publicId, heroImageAlt: next.alt })} folder="site" />
    <fieldset><legend>Programme topics</legend>{content.topics.map((topic, index) => <div className="item-card" key={topic.id}><Field label="Topic ID" value={topic.id} onChange={(id) => onChange({ ...content, topics: content.topics.map((item, itemIndex) => itemIndex === index ? { ...item, id } : item) })} max={100} required /><Field label="Title" value={topic.title} onChange={(title) => onChange({ ...content, topics: content.topics.map((item, itemIndex) => itemIndex === index ? { ...item, title } : item) })} max={75} required /><Field label="Description" value={topic.description} onChange={(description) => onChange({ ...content, topics: content.topics.map((item, itemIndex) => itemIndex === index ? { ...item, description } : item) })} max={350} rows={3} required /><div className="item-actions"><button className="button button-quiet" type="button" disabled={index === 0} onClick={() => move(index, -1)}>Move up</button><button className="button button-quiet" type="button" disabled={index === content.topics.length - 1} onClick={() => move(index, 1)}>Move down</button><button className="button button-quiet" type="button" onClick={() => onChange({ ...content, topics: content.topics.filter((_, itemIndex) => itemIndex !== index) })}>Delete</button></div></div>)}
      <button className="button button-secondary" type="button" disabled={content.topics.length >= 8} onClick={() => onChange({ ...content, topics: [...content.topics, { id: `topic-${Date.now()}`, title: "", description: "", sortOrder: content.topics.length }] })}>Add topic</button>
    </fieldset>
    <Field label="School Excellence Awards description" value={event.awards} onChange={(awards) => setEvent({ ...event, awards })} max={2000} rows={6} />
    <fieldset><legend>Participation link</legend><div className="form-row"><Field label="Link label" value={event.registrationLabel} onChange={(registrationLabel) => setEvent({ ...event, registrationLabel })} max={60} /><Field label="HTTPS link" value={event.registrationUrl} onChange={(registrationUrl) => setEvent({ ...event, registrationUrl })} type="url" max={1600} /></div></fieldset>
  </div>;
}

function PostsPanel({ kind, posts, onChange }: { kind: Post["kind"]; posts: Post[]; onChange: (posts: Post[]) => void }) {
  const list = posts.filter((post) => post.kind === kind);
  function update(id: string, next: Post) { onChange(posts.map((post) => post.id === id ? next : post)); }
  function move(id: string, offset: number) {
    const all = [...posts];
    const index = all.findIndex((post) => post.id === id);
    const target = index + offset;
    if (target < 0 || target >= all.length || all[target].kind !== kind) return;
    [all[index], all[target]] = [all[target], all[index]];
    onChange(all.map((post, sortOrder) => ({ ...post, sortOrder })));
  }
  return <div><h2>{kind === "initiative" ? "Initiatives" : "Updates"}</h2>{list.map((post) => <article className="item-card" key={post.id}>
    <h3>{post.title || "Untitled post"}</h3>
    <div className="form-row"><Field label="Post ID (slug)" value={post.id} onChange={(id) => update(post.id, { ...post, id })} max={100} required /><label className="field"><span>Post type</span><select value={post.kind} onChange={(event) => update(post.id, { ...post, kind: event.target.value as Post["kind"] })}><option value="initiative">Initiative</option><option value="update">Update</option></select></label></div>
    <Field label="Date" value={post.date} onChange={(date) => update(post.id, { ...post, date })} type="date" />
    <Field label="Title" value={post.title} onChange={(title) => update(post.id, { ...post, title })} max={105} required />
    <Field label="Short summary" value={post.summary} onChange={(summary) => update(post.id, { ...post, summary })} max={280} rows={3} required />
    <Field label="Post details" value={post.body} onChange={(body) => update(post.id, { ...post, body })} max={16000} rows={8} />
    <ImageEditor label="Cover image" value={{ url: post.imageUrl, publicId: post.imagePublicId, alt: post.imageAlt }} onChange={(next) => update(post.id, { ...post, imageUrl: next.url, imagePublicId: next.publicId, imageAlt: next.alt })} folder="posts" />
    <fieldset><legend>Photo gallery</legend>
      {post.gallery.map((image, index) => <div className="item-card" key={`${image.publicId}-${index}`}>
        <ImageEditor label={`Gallery image ${index + 1}`} value={image} onChange={(next) => update(post.id, { ...post, gallery: post.gallery.map((item, itemIndex) => itemIndex === index ? next : item) })} folder="posts" />
        <button className="button button-quiet" type="button" onClick={() => update(post.id, { ...post, gallery: post.gallery.filter((_, itemIndex) => itemIndex !== index) })}>Remove image</button>
      </div>)}
      <button className="button button-secondary" type="button" disabled={post.gallery.length >= 24} onClick={() => update(post.id, { ...post, gallery: [...post.gallery, { url: "", publicId: "", alt: "" }] })}>Add gallery image</button>
    </fieldset>
    <Field label="Promo video URL" value={post.videoUrl} onChange={(videoUrl) => update(post.id, { ...post, videoUrl })} type="url" max={1600} />
    <Field label="Promo video public ID" value={post.videoPublicId} onChange={(videoPublicId) => update(post.id, { ...post, videoPublicId })} max={255} />
    <div className="form-row"><Field label="Optional link label" value={post.linkLabel} onChange={(linkLabel) => update(post.id, { ...post, linkLabel })} max={60} /><Field label="Optional HTTPS link" value={post.linkUrl} onChange={(linkUrl) => update(post.id, { ...post, linkUrl })} type="url" max={1600} /></div>
    <label className="toggle"><input type="checkbox" checked={post.published} onChange={(event) => update(post.id, { ...post, published: event.target.checked })} />Published</label>
    <div className="item-actions"><button className="button button-quiet" type="button" onClick={() => move(post.id, -1)}>Move up</button><button className="button button-quiet" type="button" onClick={() => move(post.id, 1)}>Move down</button><button className="button button-quiet" type="button" onClick={() => onChange(posts.filter((item) => item.id !== post.id))}>Delete</button></div>
  </article>)}
    <button className="button button-secondary" type="button" disabled={list.length >= 250} onClick={() => onChange([...posts, { ...emptyPost(), kind, sortOrder: posts.length }])}>Add {kind}</button>
  </div>;
}

export default function Editor() {
  const [content, setContent] = useState<SiteContent | null>(null);
  const [saved, setSaved] = useState<SiteContent | null>(null);
  const [tab, setTab] = useState<Tab>("settings");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const dirty = useMemo(() => content && saved ? JSON.stringify(content) !== JSON.stringify(saved) : false, [content, saved]);

  useEffect(() => {
    fetch("/api/content").then(async (response) => {
      if (!response.ok) throw new Error((await response.json()).error || "Could not load content.");
      const loaded = await response.json() as SiteContent;
      setContent(loaded);
      setSaved(clone(loaded));
    }).catch((loadError: Error) => setError(loadError.message));
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const handler = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  async function save() {
    if (!content || saving) return;
    setSaving(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/content", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(content) });
      if (!response.ok) throw new Error((await response.json()).error || "Save failed.");
      const oldIds = saved ? [
        saved.settings.brandLogoPublicId,
        saved.settings.heroImagePublicId,
        saved.event.heroImagePublicId,
        ...saved.posts.flatMap((post) => [post.imagePublicId, post.videoPublicId, ...post.gallery.map((image) => image.publicId)]),
      ] : [];
      const newIds = [
        content.settings.brandLogoPublicId,
        content.settings.heroImagePublicId,
        content.event.heroImagePublicId,
        ...content.posts.flatMap((post) => [post.imagePublicId, post.videoPublicId, ...post.gallery.map((image) => image.publicId)]),
      ];
      for (const publicId of oldIds.filter((id) => id && !newIds.includes(id))) {
        const deletion = await fetch("/api/images/delete", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ publicId }) });
        if (!deletion.ok) throw new Error((await deletion.json()).error || "Could not delete the replaced image.");
      }
      await fetch("/api/revalidate", { method: "POST" });
      setSaved(clone(content));
      setMessage("Changes saved and public pages updated.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Save failed.");
    } finally { setSaving(false); }
  }

  async function signOut() {
    await createBrowserSupabase().auth.signOut();
    window.location.href = "/edit/login";
  }

  function exportJson() {
    if (!content) return;
    const url = URL.createObjectURL(new Blob([JSON.stringify(content, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url; link.download = "teachers-connect-content.json"; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  if (!content) return <main className="admin-page"><div className="admin-shell"><p role="status">{error || "Loading editor…"}</p></div></main>;
  const tabs: Array<[Tab, string]> = [["settings", "Site settings"], ["conclave", "Conclave"], ["initiatives", "Initiatives"], ["updates", "Updates"], ["media", "Media"]];
  return (
    <main className="admin-page"><div className="admin-shell">
      <header className="admin-header"><div><h1>Content editor</h1><p>{dirty ? "You have unsaved changes." : "All changes are saved."}</p></div><div className="admin-actions"><Link className="button button-secondary" href="/" target="_blank">View public page</Link><button className="button button-quiet" type="button" onClick={exportJson}>Export JSON</button><button className="button button-quiet" type="button" onClick={() => void signOut()}>Sign out</button></div></header>
      <div className="admin-tabs" role="tablist">{tabs.map(([id, label]) => <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}>{label}</button>)}</div>
      <div className="admin-panel">
        {tab === "settings" && <SettingsPanel value={content.settings} onChange={(settings) => setContent({ ...content, settings })} />}
        {tab === "conclave" && <ConclavePanel content={content} onChange={setContent} />}
        {tab === "initiatives" && <PostsPanel kind="initiative" posts={content.posts} onChange={(posts) => setContent({ ...content, posts })} />}
        {tab === "updates" && <PostsPanel kind="update" posts={content.posts} onChange={(posts) => setContent({ ...content, posts })} />}
        {tab === "media" && <MediaPanel />}
        {message && <p className="editor-message" role="status">{message}</p>}
        {error && <p className="editor-message error" role="alert">{error}</p>}
        <div className="admin-actions"><button className="button" type="button" disabled={saving || !dirty} onClick={() => void save()}>{saving ? "Saving…" : "Save changes"}</button>{dirty && <button className="button button-quiet" type="button" onClick={() => setContent(clone(saved))}>Discard changes</button>}</div>
      </div>
    </div></main>
  );
}
