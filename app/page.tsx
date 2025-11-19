"use client";

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Slide } from '@/components/SlidePreview';
import { SlidePreview } from '@/components/SlidePreview';

function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    if (typeof window === 'undefined') return initial;
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }, [key, value]);
  return [value, setValue] as const;
}

export default function HomePage() {
  const [topic, setTopic] = useLocalStorage('topic', 'Modern Web Performance Best Practices');
  const [audience, setAudience] = useLocalStorage('audience', 'engineers');
  const [tone, setTone] = useLocalStorage<'professional' | 'casual' | 'technical' | 'inspirational'>('tone', 'professional');
  const [slideCount, setSlideCount] = useLocalStorage('slideCount', 8);
  const [includeNotes, setIncludeNotes] = useLocalStorage('includeNotes', true);

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string>('Idle');
  const [title, setTitle] = useState<string>('');
  const [slides, setSlides] = useState<Slide[]>([]);

  const canGenerate = useMemo(() => topic.trim().length > 2 && slideCount >= 3, [topic, slideCount]);

  const generate = useCallback(async () => {
    setLoading(true);
    setStatus('Planning outline...');
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, audience, tone, slideCount, includeNotes }),
      });
      if (!res.ok) throw new Error('Failed');
      setStatus('Drafting slides...');
      const data = await res.json();
      setTitle(data.title);
      setSlides(data.slides);
      setStatus('Ready');
    } catch (e) {
      console.error(e);
      setStatus('Something went wrong');
    } finally {
      setLoading(false);
    }
  }, [topic, audience, tone, slideCount, includeNotes]);

  const exportPptx = useCallback(async () => {
    setStatus('Preparing PPTX...');
    const PptxGenJS = (await import('pptxgenjs')).default;
    const pptx = new PptxGenJS();
    pptx.author = 'Agentic Presenter';
    pptx.company = 'Agentic Presenter';
    pptx.title = title || 'Presentation';

    slides.forEach((s, idx) => {
      const slide = pptx.addSlide();
      slide.addText(s.title, { x: 0.5, y: 0.3, w: 9, h: 1, fontSize: 28, bold: true });
      const bulletText = s.bullets.map((b) => `? ${b}`).join('\n');
      slide.addText(bulletText, { x: 0.7, y: 1.3, fontSize: 16, lineSpacing: 20 });
      if (s.notes) {
        slide.addNotes(s.notes);
      }
      // Minimal visual accent
      slide.addShape(pptx.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.15, fill: { color: '007ACC' } });
    });

    await pptx.writeFile({ fileName: `${(title || 'presentation').replace(/[^a-z0-9\-]+/gi, '_')}.pptx` });
    setStatus('Ready');
  }, [slides, title]);

  return (
    <div className="card" style={{ display: 'grid', gap: 16 }}>
      <div className="row">
        <div className="card" style={{ display: 'grid', gap: 12 }}>
          <label className="label">Topic</label>
          <textarea className="input textarea" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g., Introduction to Kubernetes for beginners" />

          <div className="row">
            <div>
              <label className="label">Audience</label>
              <input className="input" value={audience} onChange={(e) => setAudience(e.target.value)} placeholder="e.g., product managers" />
            </div>
            <div>
              <label className="label">Tone</label>
              <select value={tone} onChange={(e) => setTone(e.target.value as any)}>
                <option value="professional">Professional</option>
                <option value="casual">Casual</option>
                <option value="technical">Technical</option>
                <option value="inspirational">Inspirational</option>
              </select>
            </div>
          </div>

          <div className="row">
            <div>
              <label className="label">Slides: {slideCount}</label>
              <input type="range" min={3} max={20} value={slideCount} onChange={(e) => setSlideCount(Number(e.target.value))} />
            </div>
            <div style={{ display: 'flex', alignItems: 'end' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input type="checkbox" checked={includeNotes} onChange={(e) => setIncludeNotes(e.target.checked)} /> Include presenter notes
              </label>
            </div>
          </div>

          <div className="toolbar">
            <button className="button" onClick={generate} disabled={!canGenerate || loading}>
              {loading ? 'Generating...' : 'Generate Presentation'}
            </button>
            <button className="button secondary" onClick={exportPptx} disabled={slides.length === 0}>
              Export PPTX
            </button>
            <span className="status">{status}</span>
          </div>
        </div>

        <div>
          <div className="card" style={{ display: 'grid', gap: 8 }}>
            <div className="toolbar" style={{ justifyContent: 'space-between' }}>
              <div>
                <div className="label">Title</div>
                <div style={{ fontWeight: 700 }}>{title || '?'}</div>
              </div>
              {slides.length > 0 && <div className="badge">{slides.length} slides</div>}
            </div>
            <div className="grid">
              {slides.map((s, i) => (
                <SlidePreview key={i} slide={s} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
