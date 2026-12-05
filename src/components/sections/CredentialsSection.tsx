'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowUpRight, Eye } from 'lucide-react';
import {
  VERIFIED_CREDENTIALS,
  EDUCATION_RECORDS,
  type VerifiedCredential,
} from '@/data/portfolio';
import { sounds } from '@/lib/sound';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { MacGeniePreview, type MacGeniePointerTarget } from './MacGeniePreview';

const VerifiedCertificationsBlock: React.FC = () => {
  const [hoveredCred, setHoveredCred] = useState<VerifiedCredential | null>(null);
  const [selectedCred, setSelectedCred] = useState<VerifiedCredential | null>(null);
  const pointerTargetRef = useRef<MacGeniePointerTarget | null>(null);
  const rowRefs = useRef<Array<HTMLDivElement | null>>([]);
  const selectedCredRef = useRef<VerifiedCredential | null>(null);
  const lastPointerRef = useRef<{ x: number; y: number; active: boolean; isTouch: boolean }>({
    x: 0,
    y: 0,
    active: false,
    isTouch: false,
  });

  selectedCredRef.current = selectedCred;

  const activateHover = useCallback(
    (cred: VerifiedCredential, rowEl: HTMLDivElement, clientX: number, clientY: number) => {
      if (selectedCredRef.current || window.innerWidth < 768) return;
      const rect = rowEl.getBoundingClientRect();
      const rowY = (rect.top + rect.bottom) / 2;
      pointerTargetRef.current = { x: clientX, y: clientY, rowY };
      setHoveredCred((prev) => {
        if (prev?.id !== cred.id) {
          sounds.playPrismSnap();
          return cred;
        }
        return prev;
      });
    },
    []
  );

  const syncHoverAtPointer = useCallback(() => {
    const ptr = lastPointerRef.current;
    if (!ptr.active || ptr.isTouch || selectedCredRef.current || window.innerWidth < 768) {
      return;
    }
    for (let i = 0; i < VERIFIED_CREDENTIALS.length; i++) {
      const rowEl = rowRefs.current[i];
      if (!rowEl) continue;
      const r = rowEl.getBoundingClientRect();
      if (ptr.x >= r.left && ptr.x <= r.right && ptr.y >= r.top && ptr.y <= r.bottom) {
        activateHover(VERIFIED_CREDENTIALS[i], rowEl, ptr.x, ptr.y);
        return;
      }
    }
    setHoveredCred((prev) => (prev ? null : prev));
    pointerTargetRef.current = null;
  }, [activateHover]);

  useEffect(() => {
    const onGlobalPointer = (e: PointerEvent) => {
      const isTouch = e.pointerType === 'touch';
      lastPointerRef.current = {
        x: e.clientX,
        y: e.clientY,
        active: !isTouch,
        isTouch,
      };
    };

    window.addEventListener('pointermove', onGlobalPointer, { passive: true });
    window.addEventListener('pointerdown', onGlobalPointer, { passive: true });
    window.addEventListener('scroll', syncHoverAtPointer, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onGlobalPointer);
      window.removeEventListener('pointerdown', onGlobalPointer);
      window.removeEventListener('scroll', syncHoverAtPointer);
    };
  }, [syncHoverAtPointer]);

  useEffect(() => {
    if (!selectedCred) {
      syncHoverAtPointer();
    }
  }, [selectedCred, syncHoverAtPointer]);

  return (
    <>
      <div className="grid grid-cols-1 gap-6 sm:gap-8 border-t border-alabaster/[0.09] py-8 sm:py-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-subtle">
            Verified Certifications
          </h3>
          <p className="mt-2 max-w-xs text-xs font-light leading-relaxed text-ink-subtle">
            Select any credential to inspect verification on Coursera or LinkedIn.
          </p>
        </div>

        <div
          onPointerLeave={() => {
            setHoveredCred(null);
            pointerTargetRef.current = null;
          }}
          className="group/creds divide-y divide-alabaster/[0.09] border-y border-alabaster/[0.09] lg:col-span-8 relative"
        >
          {VERIFIED_CREDENTIALS.map((cred, idx) => (
            <div
              key={cred.id}
              ref={(el) => {
                rowRefs.current[idx] = el;
              }}
              onClick={() => {
                sounds.playLensMount();
                setHoveredCred(null);
                pointerTargetRef.current = null;
                setSelectedCred(cred);
              }}
              onPointerEnter={(e) => {
                if (e.pointerType === 'touch') return;
                lastPointerRef.current = {
                  x: e.clientX,
                  y: e.clientY,
                  active: true,
                  isTouch: false,
                };
                activateHover(cred, e.currentTarget, e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (e.pointerType === 'touch') return;
                lastPointerRef.current = {
                  x: e.clientX,
                  y: e.clientY,
                  active: true,
                  isTouch: false,
                };
                activateHover(cred, e.currentTarget, e.clientX, e.clientY);
              }}
              className="group flex flex-col justify-between gap-4 py-6 sm:py-7 transition-opacity duration-200 ease-out will-change-[opacity] [@media(any-hover:hover)]:group-hover/creds:opacity-40 [@media(any-hover:hover)]:hover:!opacity-100 sm:flex-row sm:items-center relative cursor-pointer"
            >
              <div className="flex-1 pr-2">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-sand sm:text-ink-subtle">
                  {cred.issuer}
                </p>
                <h4 className="mt-1 text-lg sm:text-xl font-light tracking-[-0.02em] text-alabaster transition-transform duration-200 ease-out will-change-transform [@media(any-hover:hover)]:group-hover:translate-x-1.5">
                  {cred.title}
                </h4>
                <p className="mt-1 text-xs font-light text-ink-subtle line-clamp-2 sm:line-clamp-none">
                  {cred.skills}
                </p>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-6 font-mono text-xs text-ink-muted shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-alabaster/[0.06]">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    sounds.playLensMount();
                    setHoveredCred(null);
                    pointerTargetRef.current = null;
                    setSelectedCred(cred);
                  }}
                  className="flex items-center gap-1.5 rounded-full border border-sand/35 bg-sand/10 px-3 py-1 text-[11px] text-sand hover:border-sand hover:bg-sand/20 transition-colors duration-150"
                >
                  <Eye className="h-3 w-3" />
                  <span>Inspect</span>
                </button>

                <div className="text-left sm:text-right">
                  <span className="block text-sand-light">{cred.credentialId}</span>
                  <span className="text-[11px] text-ink-subtle">{cred.date}</span>
                </div>

                <a
                  href={cred.verifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="VERIFY"
                  onClick={(e) => {
                    e.stopPropagation();
                    sounds.playLeicaShutter();
                  }}
                  className="p-1 hover:text-alabaster focus:outline-none"
                  aria-label={`Verify ${cred.title} on ${cred.issuer}`}
                  title="Verify on official issuer"
                >
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-subtle transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-alabaster" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Authentic macOS Genie Effect (Portaled, Ref-driven pointer tracking) */}
      <MacGeniePreview
        imageSrc={hoveredCred ? hoveredCred.image : null}
        pointerRef={pointerTargetRef}
      />

      {/* Complete macOS-Styled Certificate Pop-up Inspection Modal (Mobile & Desktop) */}
      <Dialog
        open={!!selectedCred}
        onOpenChange={(open) => {
          if (!open) {
            sounds.playLensUnmount();
            setSelectedCred(null);
          }
        }}
      >
        <DialogContent className="max-w-xl bg-void/96 border-alabaster/[0.14] p-4 sm:p-6 shadow-2xl backdrop-blur-md">
          {selectedCred && (
            <div className="space-y-3.5 sm:space-y-4">
              {/* Header */}
              <div className="pr-10">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-sand font-medium">
                  {selectedCred.issuer} · Verified Credential
                </span>
                <DialogTitle className="mt-1 text-lg sm:text-2xl font-light tracking-[-0.02em] text-alabaster">
                  {selectedCred.title}
                </DialogTitle>
                <DialogDescription className="mt-1 font-mono text-xs text-ink-subtle">
                  ID: <span className="text-sand-light">{selectedCred.credentialId}</span> · Issued {selectedCred.date}
                </DialogDescription>
              </div>

              {/* macOS QuickLook Certificate Window Frame (unoptimized uses preloaded browser cache for instant display) */}
              <div className="overflow-hidden rounded-lg border border-alabaster/[0.12] bg-black/60 shadow-inner">
                <div className="flex items-center justify-between border-b border-alabaster/[0.08] bg-obsidian/90 px-3 py-1.5">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F56]/85" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E]/85" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#27C93F]/85" />
                  </div>
                  <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink-subtle">
                    {selectedCred.credentialId}
                  </span>
                  <span className="w-9" aria-hidden="true" />
                </div>
                <div className="relative aspect-[4/3] w-full">
                  <Image
                    src={selectedCred.image}
                    alt={selectedCred.title}
                    fill
                    unoptimized
                    className="object-contain"
                    priority
                  />
                </div>
              </div>

              {/* Verified Competencies */}
              <div className="rounded-md border border-alabaster/[0.08] bg-alabaster/[0.02] p-3 text-xs font-light text-ink-muted">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-subtle block mb-1">
                  Validated Competencies
                </span>
                {selectedCred.skills}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t border-alabaster/[0.08]">
                <a
                  href={selectedCred.verifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => sounds.playLeicaShutter()}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-sand px-4 py-2.5 font-mono text-xs font-medium uppercase tracking-[0.14em] text-obsidian transition-opacity hover:opacity-90"
                >
                  <span>Verify on Official Issuer</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>

                <button
                  type="button"
                  onClick={() => {
                    sounds.playLensUnmount();
                    setSelectedCred(null);
                  }}
                  className="inline-flex items-center justify-center rounded-md border border-alabaster/[0.14] px-4 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-ink-secondary hover:text-alabaster hover:border-alabaster/40"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export const CredentialsSection: React.FC = () => {
  return (
    <section
      id="credentials"
      className="mx-auto max-w-[1360px] border-t border-alabaster/[0.08] px-4 sm:px-6 py-14 sm:py-28 lg:py-36 lg:px-12"
    >
      {/* Header */}
      <div className="grid grid-cols-1 gap-5 sm:gap-8 pb-8 sm:pb-14 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-subtle">
            07 — Credentials &amp; Pedigree
          </span>
        </div>
        <div className="lg:col-span-8">
          <h2 className="text-3xl font-light tracking-[-0.03em] text-alabaster sm:text-5xl">
            Verified certifications &amp;{' '}
            <span className="font-serif italic font-normal text-sand-light">
              academic pedigree.
            </span>
          </h2>
        </div>
      </div>

      {/* Cryptographically Verifiable Certificates */}
      <VerifiedCertificationsBlock />

      {/* Academic Foundation */}
      <div className="grid grid-cols-1 gap-6 sm:gap-8 border-t border-alabaster/[0.09] pt-8 sm:pt-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-subtle">
            Academic Pedigree
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:gap-10 md:grid-cols-3 lg:col-span-8">
          {EDUCATION_RECORDS.map((edu, idx) => (
            <motion.div
              key={edu.degree}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.55, delay: idx * 0.06 }}
              className="space-y-3"
            >
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-sand">
                {edu.score}
              </span>
              <h4 className="text-base font-normal leading-snug text-alabaster">
                {edu.degree}
              </h4>
              <p className="font-mono text-[11px] text-ink-muted">{edu.institution}</p>
              <p className="text-xs font-light leading-relaxed text-ink-subtle">
                {edu.detail}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
