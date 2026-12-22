import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Camera,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  Trash2,
  UserCheck,
  ShieldCheck,
} from 'lucide-react';
import { FilesetResolver, FaceDetector } from '@mediapipe/tasks-vision';
import Modal from '../ui/Modal';
import Badge from '../ui/Badge';
import { ACCOUNTS } from '../../data/seedData';
import {
  getEnrolledFace,
  saveEnrolledFace,
  clearEnrolledFace,
  computeFaceSignature,
  compareFaceSignatures,
} from '../../utils/biometrics';

const ACCOUNT_OPTIONS = Object.entries(ACCOUNTS).map(([email, info]) => ({
  email,
  name: info.name,
  role: info.role,
}));

const MATCH_THRESHOLD = 72; // Geometric landmark similarity threshold %
const HOLD_FRAMES_REQUIRED = 26; // ~0.9s steady hold for reliable detection

export default function FaceDetectionModal({
  isOpen,
  onClose,
  onAuthenticated,
  initialAccountEmail = 'ananya@medicarehaven.in',
}) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const detectorRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const holdCountRef = useRef(0);
  const latestDetectionRef = useRef(null);
  const doneRef = useRef(false);

  const [mode, setMode] = useState('verify'); // 'verify' | 'enroll'
  const [selectedEmail, setSelectedEmail] = useState(initialAccountEmail);
  const modeRef = useRef(mode);
  const selectedEmailRef = useRef(selectedEmail);
  const onAuthRef = useRef(onAuthenticated);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);
  useEffect(() => {
    selectedEmailRef.current = selectedEmail;
  }, [selectedEmail]);
  useEffect(() => {
    onAuthRef.current = onAuthenticated;
    onCloseRef.current = onClose;
  }, [onAuthenticated, onClose]);

  const [enrolled, setEnrolled] = useState(() => getEnrolledFace());
  const [engineState, setEngineState] = useState('loading'); // loading | ready | error
  const [errorMsg, setErrorMsg] = useState('');
  const [faceCount, setFaceCount] = useState(0);
  const [confidence, setConfidence] = useState(0);
  const [matchScore, setMatchScore] = useState(null);
  const [progress, setProgress] = useState(0);
  const [statusLabel, setStatusLabel] = useState('Initialising real-time AI face detector…');
  const [verifiedSuccess, setVerifiedSuccess] = useState(false);

  const stopCameraAndLoop = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const drawOverlay = useCallback((ctx, width, height, detections, enrolledData, activeMode) => {
    ctx.clearRect(0, 0, width, height);
    if (!detections.length) return;

    detections.forEach((det) => {
      const bb = det.boundingBox;
      if (!bb) return;

      // Mirror X coordinate because video is flipped horizontally like a mirror
      const x = width - bb.originX - bb.width;
      const y = bb.originY;
      const w = bb.width;
      const h = bb.height;
      const conf = Math.round((det.categories?.[0]?.score || 0) * 100);

      let boxColor = '#0e9594';
      let labelText = `Face ${conf}%`;

      if (activeMode === 'verify' && enrolledData && det.keypoints?.length >= 4) {
        const sig = computeFaceSignature(det.keypoints);
        const sim = compareFaceSignatures(sig, enrolledData.signature);
        if (sim >= MATCH_THRESHOLD) {
          boxColor = '#2e9e62';
          labelText = `Match ${sim}% · ${enrolledData.name.split(' ')[0]}`;
        } else {
          boxColor = '#d98c14';
          labelText = `Checking… ${sim}%`;
        }
      } else if (activeMode === 'enroll') {
        boxColor = '#1d6fb8';
        labelText = `Ready to enroll · ${conf}%`;
      } else {
        boxColor = '#2e9e62';
        labelText = `Face detected · ${conf}%`;
      }

      // Soft translucent bounding fill
      ctx.save();
      ctx.strokeStyle = boxColor;
      ctx.lineWidth = 2.5;
      ctx.fillStyle = `${boxColor}1A`;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 14);
      ctx.fill();
      ctx.stroke();

      // Corner bracket highlights
      const corner = Math.min(22, w * 0.22);
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      // Top-left
      ctx.beginPath();
      ctx.moveTo(x, y + corner);
      ctx.lineTo(x, y);
      ctx.lineTo(x + corner, y);
      // Top-right
      ctx.moveTo(x + w - corner, y);
      ctx.lineTo(x + w, y);
      ctx.lineTo(x + w, y + corner);
      // Bottom-left
      ctx.moveTo(x, y + h - corner);
      ctx.lineTo(x, y + h);
      ctx.lineTo(x + corner, y + h);
      // Bottom-right
      ctx.moveTo(x + w - corner, y + h);
      ctx.lineTo(x + w, y + h);
      ctx.lineTo(x + w, y + h - corner);
      ctx.stroke();

      // 6 facial landmarks (mirrored X)
      if (det.keypoints) {
        det.keypoints.forEach((kp) => {
          const kx = width - kp.x * width;
          const ky = kp.y * height;
          ctx.beginPath();
          ctx.arc(kx, ky, 4, 0, Math.PI * 2);
          ctx.fillStyle = '#ffffff';
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = boxColor;
          ctx.stroke();
        });
      }

      // Floating label pill above box
      ctx.font = '600 13px Inter, sans-serif';
      const padX = 10;
      const textW = ctx.measureText(labelText).width;
      const pillW = textW + padX * 2;
      const pillH = 26;
      const pillX = Math.max(8, Math.min(width - pillW - 8, x));
      const pillY = Math.max(8, y - pillH - 8);
      ctx.fillStyle = boxColor;
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, pillW, pillH, 999);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillText(labelText, pillX + padX, pillY + 17.5);
      ctx.restore();
    });
  }, []);

  const handleCaptureEnroll = useCallback(() => {
    const det = latestDetectionRef.current;
    const video = videoRef.current;
    if (!det || !det.keypoints || !video) return;

    const sig = computeFaceSignature(det.keypoints);
    if (!sig) return;

    // Small reference thumbnail (stored strictly in localStorage)
    const snap = document.createElement('canvas');
    snap.width = 160;
    snap.height = 120;
    const sctx = snap.getContext('2d');
    sctx.translate(snap.width, 0);
    sctx.scale(-1, 1);
    sctx.drawImage(video, 0, 0, snap.width, snap.height);
    const thumbnail = snap.toDataURL('image/jpeg', 0.75);

    const acc = ACCOUNTS[selectedEmail] || ACCOUNTS['ananya@medicarehaven.in'];
    const record = {
      email: selectedEmail,
      name: acc.name,
      role: acc.role,
      signature: sig,
      thumbnail,
      enrolledAt: new Date().toISOString(),
    };
    saveEnrolledFace(record);
    setEnrolled(record);
    setMode('verify');
    holdCountRef.current = 0;
    setProgress(0);
    setStatusLabel(`Face enrolled for ${acc.name}! Switching to real-time verification…`);
  }, [selectedEmail]);

  useEffect(() => {
    if (!isOpen) {
      stopCameraAndLoop();
      return;
    }

    let cancelled = false;
    doneRef.current = false;
    holdCountRef.current = 0;
    setVerifiedSuccess(false);
    setProgress(0);
    setErrorMsg('');
    setEngineState('loading');
    setEnrolled(getEnrolledFace());
    setStatusLabel('Loading MediaPipe AI model & starting webcam…');

    async function init() {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error('Webcam access is not available in this browser.');
        }

        // 1. Start webcam
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;

        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        await video.play();

        // 2. Load MediaPipe FaceDetector (local WASM & model bundled in /public/mediapipe/)
        const vision = await FilesetResolver.forVisionTasks('/mediapipe/wasm');
        if (cancelled) return;

        const detector = await FaceDetector.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: '/mediapipe/blaze_face_short_range.tflite',
            delegate: 'CPU',
          },
          runningMode: 'VIDEO',
          minDetectionConfidence: 0.6,
        });
        if (cancelled) {
          detector.close();
          return;
        }
        detectorRef.current = detector;
        setEngineState('ready');
        setStatusLabel('Camera ready — look straight into the webcam');

        let lastVideoTime = -1;

        const loop = () => {
          if (cancelled || doneRef.current) return;
          const v = videoRef.current;
          const c = canvasRef.current;
          if (!v || !c || !detectorRef.current) return;

          if (v.readyState >= 2 && v.currentTime !== lastVideoTime) {
            lastVideoTime = v.currentTime;
            if (c.width !== v.videoWidth || c.height !== v.videoHeight) {
              c.width = v.videoWidth;
              c.height = v.videoHeight;
            }
            const result = detectorRef.current.detectForVideo(v, performance.now());
            const detections = result?.detections || [];
            const activeEnrolled = getEnrolledFace();
            const ctx = c.getContext('2d');

            const activeMode = modeRef.current;
            drawOverlay(ctx, c.width, c.height, detections, activeEnrolled, activeMode);
            setFaceCount(detections.length);

            if (detections.length === 1) {
              const det = detections[0];
              latestDetectionRef.current = det;
              const conf = Math.round((det.categories?.[0]?.score || 0) * 100);
              setConfidence(conf);

              if (activeMode === 'verify') {
                if (activeEnrolled && det.keypoints?.length >= 4) {
                  const sig = computeFaceSignature(det.keypoints);
                  const sim = compareFaceSignatures(sig, activeEnrolled.signature);
                  setMatchScore(sim);

                  if (sim >= MATCH_THRESHOLD) {
                    holdCountRef.current += 1;
                    setStatusLabel(`Face matched (${sim}%) — hold steady to sign in…`);
                  } else {
                    holdCountRef.current = Math.max(0, holdCountRef.current - 1);
                    setStatusLabel(`Face detected (${sim}% match) — align with your enrolled face`);
                  }
                } else {
                  setMatchScore(null);
                  holdCountRef.current += 1;
                  setStatusLabel(`Live face verified (${conf}%) — hold steady…`);
                }

                const pct = Math.min(
                  100,
                  Math.round((holdCountRef.current / HOLD_FRAMES_REQUIRED) * 100)
                );
                setProgress(pct);

                if (holdCountRef.current >= HOLD_FRAMES_REQUIRED && !doneRef.current) {
                  doneRef.current = true;
                  setVerifiedSuccess(true);
                  setStatusLabel('Verified! Signing you in…');
                  const targetEmail =
                    activeEnrolled?.email || selectedEmailRef.current || 'ananya@medicarehaven.in';
                  setTimeout(() => {
                    stopCameraAndLoop();
                    onAuthRef.current?.(targetEmail, 'face');
                    onCloseRef.current?.();
                  }, 650);
                  return;
                }
              } else {
                setMatchScore(null);
                setStatusLabel('Face aligned — click "Capture & Enroll Face" below');
              }
            } else if (detections.length > 1) {
              latestDetectionRef.current = null;
              holdCountRef.current = 0;
              setProgress(0);
              setStatusLabel('Multiple faces detected — please ensure only one person is visible');
            } else {
              latestDetectionRef.current = null;
              holdCountRef.current = Math.max(0, holdCountRef.current - 2);
              setProgress(
                Math.min(100, Math.round((holdCountRef.current / HOLD_FRAMES_REQUIRED) * 100))
              );
              setConfidence(0);
              setMatchScore(null);
              setStatusLabel('No face detected — center your face in front of the camera');
            }
          }

          rafRef.current = requestAnimationFrame(loop);
        };

        rafRef.current = requestAnimationFrame(loop);
      } catch (err) {
        if (cancelled) return;
        setEngineState('error');
        const msg =
          err?.name === 'NotAllowedError'
            ? 'Camera permission was denied. Please allow webcam access in your browser address bar and retry.'
            : err?.name === 'NotFoundError'
            ? 'No webcam detected on this device.'
            : err?.message || 'Could not start real-time face detection.';
        setErrorMsg(msg);
      }
    }

    init();

    return () => {
      cancelled = true;
      stopCameraAndLoop();
      if (detectorRef.current) {
        try {
          detectorRef.current.close();
        } catch {
          // ignore
        }
        detectorRef.current = null;
      }
    };
  }, [isOpen, drawOverlay, stopCameraAndLoop]);

  const handleClose = () => {
    stopCameraAndLoop();
    onClose?.();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Real-Time Face Detection & Verification"
      subtitle="Powered by MediaPipe AI directly in your browser — camera feed never leaves your device."
      size="lg"
    >
      <div className="space-y-4">
        {/* Mode Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-xl bg-[#eef5f5] p-1 border border-[#dce8e7]">
            <button
              type="button"
              onClick={() => {
                holdCountRef.current = 0;
                setProgress(0);
                setMode('verify');
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                mode === 'verify'
                  ? 'bg-white text-[#0b7877] shadow-xs'
                  : 'text-[#526c76] hover:text-[#17323b]'
              }`}
            >
              Verify &amp; Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                holdCountRef.current = 0;
                setProgress(0);
                setMode('enroll');
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                mode === 'enroll'
                  ? 'bg-white text-[#1d6fb8] shadow-xs'
                  : 'text-[#526c76] hover:text-[#17323b]'
              }`}
            >
              {enrolled ? 'Re-enroll My Face' : 'Enroll My Face'}
            </button>
          </div>

          <div className="flex items-center gap-2">
            {faceCount === 1 && (
              <Badge variant="green" dot>
                {confidence}% confidence
              </Badge>
            )}
            {matchScore !== null && (
              <Badge variant={matchScore >= MATCH_THRESHOLD ? 'green' : 'amber'}>
                Match {matchScore}%
              </Badge>
            )}
          </div>
        </div>

        {/* Account Selector when enrolling or when no face is enrolled */}
        {(mode === 'enroll' || !enrolled) && (
          <div className="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-[#f4f9f9] border border-[#dce8e7]">
            <label htmlFor="face-account" className="text-xs font-semibold text-[#35505a]">
              {mode === 'enroll' ? 'Link enrolled face to:' : 'Sign in as:'}
            </label>
            <select
              id="face-account"
              value={selectedEmail}
              onChange={(e) => setSelectedEmail(e.target.value)}
              className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg border border-[#cfdfdf] bg-white text-xs font-semibold text-[#17323b] outline-none"
            >
              {ACCOUNT_OPTIONS.map((opt) => (
                <option key={opt.email} value={opt.email}>
                  {opt.name} — {opt.role} ({opt.email})
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Live Camera Viewport */}
        <div className="relative w-full aspect-[4/3] max-h-[380px] bg-[#0f2930] rounded-2xl overflow-hidden border-2 border-[#dce8e7] flex items-center justify-center">
          <video
            ref={videoRef}
            playsInline
            muted
            className="w-full h-full object-cover scale-x-[-1]"
          />
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />

          {engineState === 'loading' && (
            <div className="absolute inset-0 bg-[#0f2930]/85 text-white flex flex-col items-center justify-center gap-3 p-6 text-center">
              <Loader2 className="w-8 h-8 animate-spin text-[#4dd2d1]" />
              <p className="text-sm font-semibold">{statusLabel}</p>
            </div>
          )}

          {engineState === 'error' && (
            <div className="absolute inset-0 bg-[#17323b] text-white flex flex-col items-center justify-center gap-3 p-6 text-center">
              <AlertCircle className="w-10 h-10 text-[#f1948a]" />
              <p className="text-sm font-semibold max-w-sm">{errorMsg}</p>
              <button
                type="button"
                onClick={() => {
                  setMode('verify');
                  setEngineState('loading');
                  onClose?.();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Close &amp; Try Again
              </button>
            </div>
          )}

          {verifiedSuccess && (
            <div className="absolute inset-0 bg-[#1b5e3c]/80 backdrop-blur-[2px] text-white flex flex-col items-center justify-center gap-2 animate-fade-in">
              <CheckCircle2 className="w-14 h-14 text-[#a9f0c8]" />
              <p className="font-display font-bold text-xl">Identity Verified!</p>
              <p className="text-xs text-green-100">Opening dashboard…</p>
            </div>
          )}

          {/* Top-left live indicator */}
          {engineState === 'ready' && !verifiedSuccess && (
            <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur text-white text-[11px] font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#2e9e62] animate-pulse" />
              LIVE AI
            </div>
          )}
        </div>

        {/* Verification Progress & Status */}
        {engineState === 'ready' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#17323b] inline-flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-[#0e9594]" />
                {statusLabel}
              </span>
              {mode === 'verify' && (
                <span className="font-bold text-[#0e9594]">{progress}%</span>
              )}
            </div>
            {mode === 'verify' && (
              <div className="h-2 rounded-full bg-[#e6efef] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-100"
                  style={{
                    width: `${progress}%`,
                    background: 'linear-gradient(90deg, #0e9594 0%, #2e9e62 100%)',
                  }}
                />
              </div>
            )}
          </div>
        )}

        {/* Enrolled face status strip */}
        {enrolled && (
          <div className="flex items-center gap-3 p-3 rounded-xl bg-[#e3f4ea]/70 border border-[#bfe5cf]">
            {enrolled.thumbnail && (
              <img
                src={enrolled.thumbnail}
                alt={`Enrolled face of ${enrolled.name}`}
                className="w-12 h-9 rounded-lg object-cover border border-white shadow-xs shrink-0"
              />
            )}
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-[#17323b] flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#2e9e62]" />
                Enrolled: {enrolled.name} ({enrolled.role})
              </div>
              <p className="text-[11px] text-[#425e68]">
                Landmark signature stored locally in your browser.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                clearEnrolledFace();
                setEnrolled(null);
                setMatchScore(null);
                holdCountRef.current = 0;
                setProgress(0);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#f5d0ca] text-[#c0392b] hover:bg-[#fde9e6] text-[11px] font-semibold cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              Remove
            </button>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#ebf2f1]">
          <span className="text-[11px] text-[#6b828c]">
            MediaPipe BlazeFace 6-point landmark detection · Local processing only
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-[#425e68] bg-[#f0f6f6] hover:bg-[#e2ecec] cursor-pointer"
            >
              Cancel
            </button>
            {mode === 'enroll' && (
              <button
                type="button"
                disabled={engineState !== 'ready' || faceCount !== 1}
                onClick={handleCaptureEnroll}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-[#1d6fb8] hover:bg-[#155894] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                <UserCheck className="w-4 h-4" />
                Capture &amp; Enroll Face
              </button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
