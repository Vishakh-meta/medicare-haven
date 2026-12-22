// Real-time Biometric Helpers:
// 1. WebAuthn (Real OS Fingerprint / Windows Hello / Touch ID / Android Biometric)
// 2. Client-side Face Enrollment Signature (using MediaPipe 6-point facial landmarks)

const PASSKEY_STORAGE_KEY = 'medicare_haven_passkey_v1';
const FACE_STORAGE_KEY = 'medicare_haven_face_v1';

// Base64URL helpers for WebAuthn ArrayBuffers
function bufferToBase64Url(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBuffer(base64url) {
  const padding = '='.repeat((4 - (base64url.length % 4)) % 4);
  const base64 = (base64url + padding).replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

function randomBytes(length = 32) {
  const arr = new Uint8Array(length);
  crypto.getRandomValues(arr);
  return arr;
}

// ---------- WebAuthn (Fingerprint / Platform Biometric) ----------
export function isWebAuthnSupported() {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.PublicKeyCredential) &&
    Boolean(navigator.credentials?.create) &&
    Boolean(navigator.credentials?.get)
  );
}

export async function isPlatformAuthenticatorAvailable() {
  if (!isWebAuthnSupported()) return false;
  try {
    return await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch {
    return false;
  }
}

export function getStoredPasskey() {
  try {
    const raw = localStorage.getItem(PASSKEY_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearStoredPasskey() {
  try {
    localStorage.removeItem(PASSKEY_STORAGE_KEY);
  } catch {
    // ignore
  }
}

/**
 * Registers a REAL platform biometric credential (Windows Hello Fingerprint/PIN, Touch ID, etc.)
 */
export async function registerFingerprintPasskey({ email, name, role }) {
  if (!isWebAuthnSupported()) {
    throw new Error('WebAuthn biometric authentication is not supported in this browser.');
  }

  const userIdBytes = new TextEncoder().encode(email);

  const credential = await navigator.credentials.create({
    publicKey: {
      challenge: randomBytes(32),
      rp: {
        name: 'MediCare Haven',
        id: window.location.hostname,
      },
      user: {
        id: userIdBytes,
        name: email,
        displayName: `${name} (${role})`,
      },
      pubKeyCredParams: [
        { alg: -7, type: 'public-key' },   // ES256
        { alg: -257, type: 'public-key' }, // RS256
      ],
      authenticatorSelection: {
        authenticatorAttachment: 'platform',
        userVerification: 'required',
        residentKey: 'preferred',
      },
      timeout: 60000,
      attestation: 'none',
    },
  });

  if (!credential) {
    throw new Error('Biometric registration was cancelled.');
  }

  const record = {
    credentialId: bufferToBase64Url(credential.rawId),
    email,
    name,
    role,
    registeredAt: new Date().toISOString(),
  };

  localStorage.setItem(PASSKEY_STORAGE_KEY, JSON.stringify(record));
  return record;
}

/**
 * Triggers the REAL OS Fingerprint / Biometric prompt to verify the enrolled passkey.
 */
export async function authenticateFingerprintPasskey() {
  const stored = getStoredPasskey();
  if (!stored) {
    throw new Error('No fingerprint registered yet. Click "Register Fingerprint" first.');
  }
  if (!isWebAuthnSupported()) {
    throw new Error('WebAuthn is not supported in this browser.');
  }

  const assertion = await navigator.credentials.get({
    publicKey: {
      challenge: randomBytes(32),
      rpId: window.location.hostname,
      allowCredentials: [
        {
          id: base64UrlToBuffer(stored.credentialId),
          type: 'public-key',
          transports: ['internal'],
        },
      ],
      userVerification: 'required',
      timeout: 60000,
    },
  });

  if (!assertion) {
    throw new Error('Biometric verification was cancelled.');
  }

  return stored;
}

// ---------- Real-time Face Landmark Enrollment & Matching ----------
export function getEnrolledFace() {
  try {
    const raw = localStorage.getItem(FACE_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveEnrolledFace(record) {
  localStorage.setItem(FACE_STORAGE_KEY, JSON.stringify(record));
}

export function clearEnrolledFace() {
  try {
    localStorage.removeItem(FACE_STORAGE_KEY);
  } catch {
    // ignore
  }
}

function dist(a, b) {
  return Math.hypot((a.x || 0) - (b.x || 0), (a.y || 0) - (b.y || 0));
}

/**
 * Computes a scale- and position-invariant geometric vector from MediaPipe's 6 keypoints:
 * 0: rightEye, 1: leftEye, 2: noseTip, 3: mouthCenter, 4: rightEarTragion, 5: leftEarTragion
 */
export function computeFaceSignature(keypoints) {
  if (!keypoints || keypoints.length < 4) return null;
  const [rEye, lEye, nose, mouth, rEar, lEar] = keypoints;
  const eyeDist = dist(rEye, lEye);
  if (eyeDist < 0.001) return null;

  const eyeMid = { x: (rEye.x + lEye.x) / 2, y: (rEye.y + lEye.y) / 2 };
  const sig = [
    dist(eyeMid, nose) / eyeDist,
    dist(nose, mouth) / eyeDist,
    dist(eyeMid, mouth) / eyeDist,
    dist(rEye, nose) / eyeDist,
    dist(lEye, nose) / eyeDist,
    dist(rEye, mouth) / eyeDist,
    dist(lEye, mouth) / eyeDist,
  ];
  if (rEar && lEar) {
    sig.push(dist(rEar, lEar) / eyeDist);
    sig.push(dist(rEar, nose) / eyeDist);
    sig.push(dist(lEar, nose) / eyeDist);
  }
  return sig;
}

export function compareFaceSignatures(sigA, sigB) {
  if (!sigA || !sigB) return 0;
  const len = Math.min(sigA.length, sigB.length);
  if (!len) return 0;
  let totalDiff = 0;
  for (let i = 0; i < len; i++) {
    totalDiff += Math.abs(sigA[i] - sigB[i]);
  }
  const avgDiff = totalDiff / len;
  // Convert normalized ratio error into intuitive 0-100% similarity score
  const score = Math.max(0, Math.min(100, Math.round((1 - avgDiff / 0.45) * 100)));
  return score;
}
