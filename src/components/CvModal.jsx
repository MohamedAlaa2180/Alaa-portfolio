import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Download, ExternalLink, FileText, Minus, Plus, X } from 'lucide-react';
import { personalInfo } from '../data';
import { useLang } from '../i18n';
import { btnSoundProps, externalLinkSoundProps } from '../uiSounds';
import Modal from './ui/Modal';

const ZOOMS = [50, 75, 100, 125, 150, 200];

// Phones and tablets mostly cannot show a PDF inside an iframe.
const canEmbedPdf = () =>
  typeof navigator !== 'undefined' &&
  (navigator.pdfViewerEnabled ?? !/Android|iPhone|iPad|iPod/i.test(navigator.userAgent));

const CvModal = ({ open, onClose }) => {
  const { t } = useLang();
  const [zoomIndex, setZoomIndex] = useState(2);
  const [embed, setEmbed] = useState(true);
  const zoom = ZOOMS[zoomIndex];

  useEffect(() => setEmbed(canEmbedPdf()), []);

  return (
    <Modal
      open={open}
      onClose={onClose}
      label={t('cvTitle')}
      className="flex h-[min(92vh,60rem)] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-white dark:bg-dark-light shadow-2xl"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-white/10 px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/15 text-primary">
            <FileText size={18} />
          </span>
          <h2 className="font-display text-lg font-bold">{t('cvTitle')}</h2>
        </div>
        <div className="flex items-center gap-1">
          {embed && (
            <div className="me-2 flex items-center gap-1 rounded-xl border border-slate-200 dark:border-white/10 p-1">
              <button
                type="button"
                className="icon-btn h-8 w-8"
                onClick={() => setZoomIndex((i) => Math.max(0, i - 1))}
                disabled={zoomIndex === 0}
                aria-label={t('cvZoomOut')}
                {...btnSoundProps()}
              >
                <Minus size={16} />
              </button>
              <span className="w-12 text-center text-sm tabular-nums">{zoom}%</span>
              <button
                type="button"
                className="icon-btn h-8 w-8"
                onClick={() => setZoomIndex((i) => Math.min(ZOOMS.length - 1, i + 1))}
                disabled={zoomIndex === ZOOMS.length - 1}
                aria-label={t('cvZoomIn')}
                {...btnSoundProps()}
              >
                <Plus size={16} />
              </button>
            </div>
          )}
          <a
            href={personalInfo.resume}
            target="_blank"
            rel="noopener noreferrer"
            className="icon-btn"
            aria-label={t('cvOpen')}
            {...externalLinkSoundProps()}
          >
            <ExternalLink size={18} />
          </a>
          <a href={personalInfo.resume} download="Mohamed_Alaa_Resume.pdf" className="btn-primary px-4 py-2 text-sm" {...btnSoundProps()}>
            <Download size={16} />
            <span className="hidden sm:inline">{t('cvDownload')}</span>
          </a>
          <button type="button" onClick={onClose} className="icon-btn" aria-label={t('close')} {...btnSoundProps()}>
            <X size={20} />
          </button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <div className="min-h-0 flex-1 overflow-auto bg-slate-200 dark:bg-slate-900">
          {embed ? (
            <iframe
              key={zoom}
              title={t('cvTitle')}
              src={`${personalInfo.resume}#zoom=${zoom}&toolbar=0&navpanes=0`}
              className="h-full w-full"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
              <FileText size={56} className="text-primary" />
              <p className="max-w-sm text-slate-600 dark:text-slate-300">{t('cvMobileHint')}</p>
              <a href={personalInfo.resume} target="_blank" rel="noopener noreferrer" className="btn-ghost" {...externalLinkSoundProps()}>
                <ExternalLink size={18} />
                {t('cvOpen')}
              </a>
            </div>
          )}
        </div>
        <aside className="hidden md:flex w-60 shrink-0 flex-col items-center justify-center gap-4 border-s border-slate-200 dark:border-white/10 p-6 text-center">
          <div className="rounded-2xl bg-white p-3 shadow-lg">
            <QRCodeSVG value={personalInfo.resumePublicUrl} size={168} level="M" fgColor="#070b14" />
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400">{t('cvScan')}</p>
        </aside>
      </div>
    </Modal>
  );
};

export default CvModal;
