import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X, FileText, Image as ImageIcon, Upload, Play, Pause, Square, Loader2, Volume2, RotateCcw } from 'lucide-react';
import { Language } from '../types';
import { recordActivity } from '../lib/firebaseAuth';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

type VoiceGender = 'female' | 'male';
type Accent = 'north' | 'south' | 'auto';
interface Props { isOpen: boolean; onClose: () => void; lang: Language; }

export const AIReaderModal: React.FC<Props> = ({ isOpen, onClose, lang }) => {
  const [text, setText] = useState('');
  const [fileName, setFileName] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [gender, setGender] = useState<VoiceGender>('female');
  const [accent, setAccent] = useState<Accent>('auto');
  const [ocrLanguage, setOcrLanguage] = useState('vie+eng');
  const [rate, setRate] = useState(1);
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const isEn = lang === 'en';
  const estimatedMinutes = useMemo(() => Math.max(1, Math.ceil(text.trim().split(/\s+/).filter(Boolean).length / 150)), [text]);

  useEffect(() => {
    if (!isOpen || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const load = () => setVoices(window.speechSynthesis.getVoices());
    load(); window.speechSynthesis.addEventListener?.('voiceschanged', load);
    return () => window.speechSynthesis.removeEventListener?.('voiceschanged', load);
  }, [isOpen]);

  useEffect(() => () => { if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel(); }, []);

  if (!isOpen) return null;

  const extractFile = async (file: File) => {
    void recordActivity('reader_process', { fileType: file.type || 'unknown', sizeBytes: file.size });
    setBusy(true); setError(''); setStatus(isEn ? 'Reading file…' : 'Đang đọc tệp…'); setText(''); setProgress(0); setFileName(file.name);
    try {
      let extracted = '';
      if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
        const pdfjs: any = await import('pdfjs-dist');
        pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
        const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
        const pages: string[] = [];
        let pdfOcrWorker: any = null;
        try {
          for (let pageNo = 1; pageNo <= pdf.numPages; pageNo++) {
            setStatus(isEn ? `Extracting PDF page ${pageNo}/${pdf.numPages}…` : `Đang trích xuất trang PDF ${pageNo}/${pdf.numPages}…`);
            const page = await pdf.getPage(pageNo); const content = await page.getTextContent();
            let pageText = content.items.map((item: any) => item.str || '').join(' ').trim();
            // Scanned/image-only PDF pages have no text layer: render the page and OCR it.
            if (!pageText) {
              if (!pdfOcrWorker) {
                setStatus(isEn ? 'Scanned PDF detected; starting Vietnamese/English OCR…' : 'Phát hiện PDF scan; bắt đầu OCR tiếng Việt/tiếng Anh…');
                const Tesseract: any = await import('tesseract.js');
                pdfOcrWorker = await Tesseract.createWorker(ocrLanguage);
              }
              const viewport = page.getViewport({ scale: 1.6 });
              const canvas = document.createElement('canvas');
              canvas.width = Math.ceil(viewport.width); canvas.height = Math.ceil(viewport.height);
              const context = canvas.getContext('2d');
              if (!context) throw new Error('Không thể tạo vùng xử lý ảnh cho trang PDF.');
              await page.render({ canvas, canvasContext: context, viewport }).promise;
              const ocrResult = await pdfOcrWorker.recognize(canvas);
              pageText = (ocrResult.data.text || '').trim();
            }
            pages.push(pageText);
          }
        } finally {
          if (pdfOcrWorker) await pdfOcrWorker.terminate();
        }
        extracted = pages.join('\n\n');
        if (!extracted.trim()) throw new Error(isEn ? 'No readable text was found in this PDF.' : 'Không tìm thấy văn bản có thể đọc trong PDF này.');
      } else if (file.type.startsWith('image/')) {
        setStatus(isEn ? 'Recognizing image text (OCR)…' : 'Đang nhận dạng chữ trong ảnh (OCR)…');
        const Tesseract: any = await import('tesseract.js');
        const worker = await Tesseract.createWorker(ocrLanguage);
        try { const result = await worker.recognize(file); extracted = result.data.text || ''; }
        finally { await worker.terminate(); }
      } else {
        throw new Error(isEn ? 'Supported formats: PDF, PNG, JPG and JPEG.' : 'Định dạng hỗ trợ: PDF, PNG, JPG và JPEG.');
      }
      if (!extracted.trim()) throw new Error(isEn ? 'No readable text was found.' : 'Không tìm thấy nội dung văn bản có thể đọc.');
      setText(extracted.trim()); setStatus(isEn ? 'Text extraction complete.' : 'Đã trích xuất nội dung thành công.');
    } catch (err: any) {
      setError(err?.message || (isEn ? 'Could not read this file.' : 'Không thể đọc tệp này.'));
      setStatus('');
    } finally { setBusy(false); }
  };

  const chooseVoice = () => {
    const viVoices = voices.filter(v => v.lang.toLowerCase().startsWith('vi'));
    const pool = viVoices.length ? viVoices : voices;
    const genderPattern = gender === 'female' ? /female|woman|girl|hoai|linh|mai|an/i : /male|man|boy|nam|minh|hung|long/i;
    const genderMatches = pool.filter(v => genderPattern.test(v.name));
    const regionPattern = accent === 'north' ? /north|northern|hanoi|ha noi|vi-vn/i : /south|southern|saigon|ho chi minh/i;
    const regional = accent === 'auto' ? pool : pool.filter(v => regionPattern.test(v.name));
    return (genderMatches.find(v => regional.includes(v)) || regional.find(v => genderPattern.test(v.name)) || genderMatches[0] || regional[0] || pool[0]);
  };

  const play = () => {
    if (!text.trim() || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const hasVietnamese = /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i.test(text);
    utterance.lang = hasVietnamese ? 'vi-VN' : 'en-US';
    const voice = chooseVoice(); if (voice) utterance.voice = voice;
    utterance.rate = rate; utterance.pitch = gender === 'female' ? 1.12 : 0.88;
    utterance.onstart = () => { setSpeaking(true); setPaused(false); setProgress(0); };
    utterance.onboundary = (event: SpeechSynthesisEvent) => { if (event.charIndex >= 0) setProgress(Math.min(100, Math.round(event.charIndex / Math.max(1, text.length) * 100))); };
    utterance.onend = () => { setSpeaking(false); setPaused(false); setProgress(100); };
    utterance.onerror = () => { setSpeaking(false); setPaused(false); setError(isEn ? 'Speech playback failed in this browser.' : 'Trình duyệt không thể phát giọng đọc.'); };
    utteranceRef.current = utterance; window.speechSynthesis.speak(utterance);
  };
  const stop = () => { window.speechSynthesis.cancel(); setSpeaking(false); setPaused(false); setProgress(0); };
  const pauseResume = () => { if (window.speechSynthesis.paused) { window.speechSynthesis.resume(); setPaused(false); } else { window.speechSynthesis.pause(); setPaused(true); } };

  return <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/65 p-3 sm:p-5" role="dialog" aria-modal="true" aria-labelledby="reader-title">
    <section className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
      <header className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-7">
        <div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-100 text-violet-700"><Volume2/></span><div><h2 id="reader-title" className="text-xl font-black text-slate-900">AI Reader</h2><p className="text-xs text-slate-500">{isEn?'PDF & image OCR · Natural voice reading':'Đọc PDF và ảnh bằng OCR · Đọc văn bản thành giọng nói'}</p></div></div>
        <button onClick={()=>{stop();onClose();}} className="rounded-full p-2 text-slate-500 hover:bg-slate-100" aria-label="Close"><X/></button>
      </header>
      <div className="grid min-h-0 flex-1 gap-5 overflow-y-auto p-5 lg:grid-cols-[300px_1fr] lg:p-7">
        <aside className="space-y-4">
          <label className="flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed border-violet-200 bg-violet-50/70 p-6 text-center hover:bg-violet-50">
            {busy?<Loader2 className="mb-3 animate-spin text-violet-700" size={28}/>:<Upload className="mb-3 text-violet-700" size={28}/>}
            <span className="font-bold text-slate-800">{isEn?'Upload document':'Tải tài liệu lên'}</span>
            <span className="mt-1 text-xs text-slate-500">PDF · PNG · JPG · JPEG</span>
            <input type="file" accept="application/pdf,image/png,image/jpeg" className="sr-only" disabled={busy} onChange={e=>{const f=e.target.files?.[0];if(f)void extractFile(f);e.currentTarget.value='';}}/>
          </label>
          {fileName && <p className="flex items-center gap-2 break-all text-xs text-slate-600"><FileText size={15}/>{fileName}</p>}
          {status && <p className="rounded-xl bg-blue-50 p-3 text-sm text-blue-800">{status}</p>}
          {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <div className="rounded-2xl border border-slate-200 p-4">
            <h3 className="mb-3 font-bold text-slate-800">{isEn?'OCR language':'Ngôn ngữ OCR'}</h3>
            <select value={ocrLanguage} onChange={e=>setOcrLanguage(e.target.value)} className="mb-4 w-full rounded-lg border border-slate-200 bg-white p-2.5 text-sm"><option value="vie+eng">Tiếng Việt + English</option><option value="eng">English</option><option value="jpn">日本語 (Japanese)</option><option value="chi_sim">简体中文 (Chinese)</option><option value="chi_tra">繁體中文 (Traditional Chinese)</option><option value="kor">한국어 (Korean)</option><option value="fra+deu">Français + Deutsch</option></select>
            <h3 className="mb-3 font-bold text-slate-800">{isEn?'Voice settings':'Cài đặt giọng đọc'}</h3>
            <label className="mb-3 block text-xs font-semibold text-slate-600">{isEn?'Voice':'Giọng đọc'}
              <select value={gender} onChange={e=>setGender(e.target.value as VoiceGender)} className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2.5 text-sm"><option value="female">{isEn?'Female':'Nữ'}</option><option value="male">{isEn?'Male':'Nam'}</option></select>
            </label>
            <label className="mb-3 block text-xs font-semibold text-slate-600">{isEn?'Vietnamese accent preference':'Vùng giọng tiếng Việt'}
              <select value={accent} onChange={e=>setAccent(e.target.value as Accent)} className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2.5 text-sm"><option value="auto">{isEn?'Automatic':'Tự động'}</option><option value="north">{isEn?'Northern / Hanoi':'Miền Bắc / Hà Nội'}</option><option value="south">{isEn?'Southern / Saigon':'Miền Nam / Sài Gòn'}</option></select>
            </label>
            <label className="block text-xs font-semibold text-slate-600">{isEn?'Reading speed':'Tốc độ đọc'} · {rate.toFixed(1)}x<input type="range" min="0.7" max="1.3" step="0.1" value={rate} onChange={e=>setRate(Number(e.target.value))} className="mt-2 w-full"/></label>
            <p className="mt-3 text-[11px] leading-relaxed text-slate-500">{isEn?'Available voices and regional accents depend on the operating system and browser.':'Giọng nam/nữ và vùng miền phụ thuộc giọng đọc được cài trên thiết bị và trình duyệt; lựa chọn chỉ là ưu tiên, không bảo đảm có đủ giọng.'}</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500"><ImageIcon size={15} className="mb-1"/>{isEn?'OCR language data is selected above and may be downloaded on first use.':'Chọn ngôn ngữ OCR phía trên; dữ liệu ngôn ngữ có thể được tải ở lần sử dụng đầu tiên.'}</div>
        </aside>
        <div className="flex min-h-[350px] flex-col rounded-2xl border border-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3"><div><p className="font-bold text-slate-800">{isEn?'Extracted text':'Nội dung văn bản'}</p><p className="text-xs text-slate-500">{text.trim()?`${text.trim().split(/\s+/).filter(Boolean).length.toLocaleString()} ${isEn?'words':'từ'} · ~${estimatedMinutes} ${isEn?'min':'phút'}`:(isEn?'Upload a PDF or image to begin':'Tải PDF hoặc ảnh để bắt đầu')}</p></div><button onClick={()=>{setText('');setFileName('');setStatus('');setError('');stop();}} className="text-xs font-bold text-slate-500 hover:text-red-600"><RotateCcw size={14} className="mr-1 inline"/>{isEn?'Clear':'Xóa'}</button></div>
          <textarea value={text} onChange={e=>setText(e.target.value)} placeholder={isEn?'Extracted document text will appear here. You can also paste text directly…':'Văn bản trích xuất sẽ hiển thị tại đây. Bạn cũng có thể dán nội dung trực tiếp…'} className="min-h-[280px] flex-1 resize-y p-4 text-sm leading-7 text-slate-700 outline-none"/>
          <div className="border-t border-slate-100 p-4">
            <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-violet-600 transition-all" style={{width:`${progress}%`}}/></div>
            <div className="flex flex-wrap items-center gap-2"><button disabled={!text.trim()||busy} onClick={play} className="inline-flex items-center gap-2 rounded-xl bg-violet-700 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-40"><Play size={16}/>{isEn?'Read aloud':'Đọc văn bản'}</button><button disabled={!speaking} onClick={pauseResume} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-bold text-slate-700 disabled:opacity-40">{paused?<Play size={15}/>:<Pause size={15}/ >}{paused?(isEn?'Resume':'Tiếp tục'):(isEn?'Pause':'Tạm dừng')}</button><button disabled={!speaking} onClick={stop} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-bold text-slate-700 disabled:opacity-40"><Square size={14}/>{isEn?'Stop':'Dừng'}</button><span className="ml-auto text-xs text-slate-400">{speaking?(paused?(isEn?'Paused':'Đang tạm dừng'):(isEn?'Reading…':'Đang đọc…')):(isEn?'Ready':'Sẵn sàng')}</span></div>
          </div>
        </div>
      </div>
    </section>
  </div>;
};
