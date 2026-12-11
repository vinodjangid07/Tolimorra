"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { FaceDetector } from "@mediapipe/tasks-vision";
import type { PresenceStatus } from "@/types/study";

export const AWAY_DEBOUNCE_MS = 15_000;
const DETECTION_INTERVAL_MS = 1_000;

export type CameraStatus = "off" | "initializing" | "active" | "error";
export type ModelStatus = "idle" | "loading" | "ready" | "error";

interface UsePresenceDetectorOptions {
  isDetecting: boolean;
  currentPresenceStatus: PresenceStatus;
  onPresenceChange: (status: PresenceStatus) => void;
}

function formatMediaError(err: unknown): string {
  if (typeof window !== "undefined" && !window.isSecureContext) {
    return "Camera access requires a secure context (HTTPS or localhost).";
  }

  if (err instanceof DOMException) {
    switch (err.name) {
      case "NotAllowedError":
      case "PermissionDeniedError":
        return "Camera permission was denied. Allow camera access in your browser's address bar and click Retry.";
      case "NotFoundError":
      case "DevicesNotFoundError":
        return "No webcam was found on this device. Connect a camera or study with Camera Off.";
      case "NotReadableError":
      case "TrackStartError":
        return "Your camera is already in use by another app or browser tab. Close it and click Retry.";
      case "OverconstrainedError":
        return "Your camera does not support the requested video constraints.";
      case "AbortError":
        return "Camera initialization was interrupted. Please click Retry.";
      case "SecurityError":
        return "Camera access is blocked by browser security policy.";
      default:
        return `Camera error (${err.name}): ${err.message || "Unable to access webcam."}`;
    }
  }

  if (err instanceof Error) {
    return err.message;
  }

  return "Could not access the camera. Please check your browser permissions.";
}

export function usePresenceDetector({
  isDetecting,
  currentPresenceStatus,
  onPresenceChange,
}: UsePresenceDetectorOptions) {
  const [cameraStatus, setCameraStatus] = useState<CameraStatus>("off");
  const [modelStatus, setModelStatus] = useState<ModelStatus>("idle");
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [modelError, setModelError] = useState<string | null>(null);
  const [faceDetected, setFaceDetected] = useState<boolean>(false);
  const [awayGraceSecondsLeft, setAwayGraceSecondsLeft] = useState<
    number | null
  >(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const detectorRef = useRef<FaceDetector | null>(null);
  const detectorPromiseRef = useRef<Promise<FaceDetector | null> | null>(null);
  const requestIdRef = useRef<number>(0);
  const lastFaceSeenAtRef = useRef<number>(0);
  const currentPresenceRef = useRef<PresenceStatus>(currentPresenceStatus);
  const onPresenceChangeRef = useRef(onPresenceChange);

  useEffect(() => {
    onPresenceChangeRef.current = onPresenceChange;
  }, [onPresenceChange]);

  useEffect(() => {
    currentPresenceRef.current = currentPresenceStatus;
  }, [currentPresenceStatus]);

  const ensureDetector = useCallback(async (): Promise<FaceDetector | null> => {
    if (detectorRef.current) return detectorRef.current;
    if (detectorPromiseRef.current) return detectorPromiseRef.current;

    setModelStatus("loading");
    setModelError(null);

    const initPromise = (async () => {
      try {
        const { FilesetResolver, FaceDetector: MPFaceDetector } = await import(
          "@mediapipe/tasks-vision"
        );
        const vision = await FilesetResolver.forVisionTasks("/mediapipe/wasm");

        let detector: FaceDetector;
        try {
          detector = await MPFaceDetector.createFromOptions(vision, {
            baseOptions: {
              modelAssetPath:
                "/mediapipe/models/blaze_face_short_range.tflite",
              delegate: "GPU",
            },
            runningMode: "VIDEO",
            minDetectionConfidence: 0.5,
          });
        } catch {
          // CPU fallback when WebGL is unavailable
          detector = await MPFaceDetector.createFromOptions(vision, {
            baseOptions: {
              modelAssetPath:
                "/mediapipe/models/blaze_face_short_range.tflite",
              delegate: "CPU",
            },
            runningMode: "VIDEO",
            minDetectionConfidence: 0.5,
          });
        }

        detectorRef.current = detector;
        setModelStatus("ready");
        return detector;
      } catch (err) {
        const msg =
          err instanceof Error
            ? `Face detection model failed to load: ${err.message}`
            : "Face detection model failed to load.";
        console.error("[Tolimorra] MediaPipe initialization error:", err);
        setModelStatus("error");
        setModelError(msg);
        return null;
      } finally {
        detectorPromiseRef.current = null;
      }
    })();

    detectorPromiseRef.current = initPromise;
    return initPromise;
  }, []);

  const stopCamera = useCallback(() => {
    requestIdRef.current += 1;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraStatus("off");
    setFaceDetected(false);
    setAwayGraceSecondsLeft(null);
  }, []);

  const clearErrors = useCallback(() => {
    setCameraError(null);
    setModelError(null);
    setCameraStatus((prev) => (prev === "error" ? "off" : prev));
  }, []);

  const startCamera = useCallback(async (): Promise<boolean> => {
    if (streamRef.current) {
      setCameraStatus("active");
      return true;
    }

    if (typeof window !== "undefined" && !window.isSecureContext) {
      setCameraStatus("error");
      setCameraError(
        "Camera access requires a secure context (HTTPS or localhost)."
      );
      return false;
    }

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      setCameraStatus("error");
      setCameraError(
        "Camera API (navigator.mediaDevices.getUserMedia) is unavailable in this browser."
      );
      return false;
    }

    const myRequestId = ++requestIdRef.current;
    setCameraError(null);
    setCameraStatus("initializing");

    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user",
            width: { ideal: 320 },
            height: { ideal: 240 },
          },
          audio: false,
        });
      } catch (constraintErr) {
        if (
          constraintErr instanceof DOMException &&
          constraintErr.name === "OverconstrainedError"
        ) {
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
        } else {
          throw constraintErr;
        }
      }

      // Discard stream if camera was stopped while awaiting permission
      if (myRequestId !== requestIdRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return false;
      }

      streamRef.current = stream;

      const [videoTrack] = stream.getVideoTracks();
      if (videoTrack) {
        videoTrack.onended = () => {
          setCameraError("Camera stream ended unexpectedly.");
          stopCamera();
        };
      }

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => undefined);
      }

      lastFaceSeenAtRef.current = Date.now();
      setCameraStatus("active");

      void ensureDetector();
      return true;
    } catch (err) {
      if (myRequestId !== requestIdRef.current) {
        return false;
      }
      console.error("[Tolimorra] getUserMedia error:", err);
      setCameraStatus("error");
      setCameraError(formatMediaError(err));
      return false;
    }
  }, [ensureDetector, stopCamera]);

  useEffect(() => {
    if (cameraStatus === "active" && videoRef.current && streamRef.current) {
      if (videoRef.current.srcObject !== streamRef.current) {
        videoRef.current.srcObject = streamRef.current;
        void videoRef.current.play().catch(() => undefined);
      }
    }
  }, [cameraStatus]);

  useEffect(() => {
    if (cameraStatus !== "active") {
      return;
    }

    lastFaceSeenAtRef.current = Date.now();

    const intervalId = window.setInterval(() => {
      const video = videoRef.current;
      const detector = detectorRef.current;
      if (!video || !detector) return;
      if (
        video.readyState < 2 ||
        video.videoWidth === 0 ||
        video.videoHeight === 0
      ) {
        return;
      }

      try {
        const result = detector.detectForVideo(video, performance.now());
        const detected = result.detections.length > 0;
        const now = Date.now();

        setFaceDetected(detected);

        if (!isDetecting) {
          setAwayGraceSecondsLeft(null);
          return;
        }

        if (detected) {
          lastFaceSeenAtRef.current = now;
          setAwayGraceSecondsLeft(null);
          if (currentPresenceRef.current !== "present") {
            onPresenceChangeRef.current("present");
          }
        } else {
          const elapsedSinceFace = now - lastFaceSeenAtRef.current;
          if (elapsedSinceFace >= AWAY_DEBOUNCE_MS) {
            setAwayGraceSecondsLeft(0);
            if (currentPresenceRef.current !== "away") {
              onPresenceChangeRef.current("away");
            }
          } else {
            const remainingSec = Math.ceil(
              (AWAY_DEBOUNCE_MS - elapsedSinceFace) / 1000
            );
            setAwayGraceSecondsLeft(remainingSec);
          }
        }
      } catch (err) {
        console.error("[Tolimorra] Face detection frame error:", err);
      }
    }, DETECTION_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [cameraStatus, isDetecting]);

  useEffect(() => {
    return () => {
      requestIdRef.current += 1;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
      if (detectorRef.current) {
        detectorRef.current.close();
        detectorRef.current = null;
      }
    };
  }, []);

  return {
    videoRef,
    cameraStatus,
    modelStatus,
    cameraError,
    modelError,
    faceDetected,
    awayGraceSecondsLeft,
    startCamera,
    stopCamera,
    clearErrors,
  };
}
