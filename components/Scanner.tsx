import React, { useEffect, useRef, useState, useCallback } from 'react';
import jsQR from 'jsqr';
import { Camera, X, RefreshCcw } from 'lucide-react';

interface ScannerProps {
  onScan: (data: string) => void;
  onClose: () => void;
}

export const Scanner: React.FC<ScannerProps> = ({ onScan, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState<string>('');
  const [scanning, setScanning] = useState(true);

  const scanFrame = useCallback(() => {
    if (!scanning || !videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    if (video.readyState === video.HAVE_ENOUGH_DATA && ctx) {
      canvas.height = video.videoHeight;
      canvas.width = video.videoWidth;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: "dontInvert",
      });

      if (code) {
        setScanning(false);
        // Play beep sound
        const audio = new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg');
        audio.play().catch(() => {}); 
        onScan(code.data);
        return; 
      }
    }

    if (scanning) {
      requestAnimationFrame(scanFrame);
    }
  }, [scanning, onScan]);

  useEffect(() => {
    let stream: MediaStream | null = null;

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: "environment" } 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          // Required for iOS to play inline
          videoRef.current.setAttribute("playsinline", "true"); 
          videoRef.current.play();
          requestAnimationFrame(scanFrame);
        }
      } catch (err) {
        console.error("Camera access error:", err);
        setError("Nije moguće pristupiti kameri. Proverite dozvole.");
      }
    };

    startCamera();

    return () => {
      setScanning(false);
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [scanFrame]);

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-95 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md relative">
        <div className="absolute top-0 right-0 p-4 z-10">
          <button onClick={onClose} className="p-2 bg-gray-800 rounded-full text-white hover:bg-gray-700">
            <X size={24} />
          </button>
        </div>

        <div className="bg-gray-900 rounded-2xl overflow-hidden shadow-2xl border border-gray-700 relative aspect-[3/4]">
          {error ? (
            <div className="flex flex-col items-center justify-center h-full p-6 text-center text-red-400">
              <Camera size={48} className="mb-4" />
              <p>{error}</p>
              <button 
                onClick={onClose}
                className="mt-6 px-4 py-2 bg-gray-800 rounded hover:bg-gray-700 text-white"
              >
                Zatvori
              </button>
            </div>
          ) : (
            <>
               <video 
                ref={videoRef} 
                className="absolute inset-0 w-full h-full object-cover" 
                playsInline
              />
              <canvas ref={canvasRef} className="hidden" />
              
              {/* Scan Overlay */}
              <div className="absolute inset-0 border-2 border-brand-500 opacity-50 pointer-events-none">
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 border-2 border-white rounded-lg box-content shadow-[0_0_0_9999px_rgba(0,0,0,0.5)]">
                    <div className="absolute top-0 left-0 w-4 h-4 border-t-4 border-l-4 border-brand-500 -mt-1 -ml-1"></div>
                    <div className="absolute top-0 right-0 w-4 h-4 border-t-4 border-r-4 border-brand-500 -mt-1 -mr-1"></div>
                    <div className="absolute bottom-0 left-0 w-4 h-4 border-b-4 border-l-4 border-brand-500 -mb-1 -ml-1"></div>
                    <div className="absolute bottom-0 right-0 w-4 h-4 border-b-4 border-r-4 border-brand-500 -mb-1 -mr-1"></div>
                </div>
              </div>
              
              <div className="absolute bottom-8 left-0 right-0 text-center">
                <p className="text-white text-lg font-semibold bg-black bg-opacity-50 inline-block px-4 py-2 rounded-full">
                  Skenirajte QR kod gosta
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};