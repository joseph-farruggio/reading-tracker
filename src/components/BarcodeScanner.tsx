'use client';

import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

interface BarcodeScannerProps {
  onScan: (code: string) => void;
  onError?: (error: string) => void;
  scanning: boolean;
}

export function BarcodeScanner({ onScan, onError, scanning }: BarcodeScannerProps) {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [initialized, setInitialized] = useState(false);
  const [hasCamera, setHasCamera] = useState(true);

  useEffect(() => {
    if (!scanning || !containerRef.current) return;

    const scannerId = 'barcode-scanner';
    
    const initScanner = async () => {
      try {
        const devices = await Html5Qrcode.getCameras();
        if (devices.length === 0) {
          setHasCamera(false);
          onError?.('No camera found');
          return;
        }

        const scanner = new Html5Qrcode(scannerId);
        scannerRef.current = scanner;

        await scanner.start(
          { facingMode: 'environment' },
          {
            fps: 10,
            qrbox: { width: 280, height: 150 },
            aspectRatio: 1.777,
          },
          (decodedText) => {
            if (/^97[89]\d{10}$/.test(decodedText) || /^\d{10}$/.test(decodedText)) {
              onScan(decodedText);
            }
          },
          () => {}
        );

        setInitialized(true);
      } catch (err) {
        console.error('Scanner init error:', err);
        setHasCamera(false);
        onError?.('Camera access denied');
      }
    };

    initScanner();

    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {});
        scannerRef.current = null;
      }
      setInitialized(false);
    };
  }, [scanning, onScan, onError]);

  if (!hasCamera) {
    return (
      <div className="aspect-[4/3] bg-ink/5 dark:bg-white/5 rounded-2xl flex items-center justify-center">
        <div className="text-center px-6">
          <svg className="w-12 h-12 mx-auto text-muted/40 mb-3" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM18.75 10.5h.008v.008h-.008V10.5Z" />
          </svg>
          <p className="text-muted text-sm">Camera not available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <div 
        ref={containerRef}
        id="barcode-scanner"
        className="aspect-[4/3] bg-ink rounded-2xl overflow-hidden"
      />
      
      {/* Scanning overlay */}
      {initialized && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          <div className="relative w-72 h-36">
            {/* Corner brackets */}
            <div className="absolute top-0 left-0 w-6 h-6 border-l-2 border-t-2 border-sage rounded-tl" />
            <div className="absolute top-0 right-0 w-6 h-6 border-r-2 border-t-2 border-sage rounded-tr" />
            <div className="absolute bottom-0 left-0 w-6 h-6 border-l-2 border-b-2 border-sage rounded-bl" />
            <div className="absolute bottom-0 right-0 w-6 h-6 border-r-2 border-b-2 border-sage rounded-br" />
            
            {/* Scanning line animation */}
            <div 
              className="absolute left-4 right-4 h-0.5 bg-gradient-to-r from-transparent via-sage to-transparent"
              style={{
                animation: 'scan-line 2s ease-in-out infinite',
              }}
            />
          </div>
        </div>
      )}
      
      <style jsx>{`
        @keyframes scan-line {
          0%, 100% { top: 20%; opacity: 0; }
          10% { opacity: 1; }
          50% { top: 80%; opacity: 1; }
          60% { opacity: 0; }
        }
      `}</style>
    </div>
  );
}
