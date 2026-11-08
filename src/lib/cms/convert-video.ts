// Runs in the browser, in the dashboard, before a hero video is uploaded.
// It re-records the video onto a 1920x1080 landscape frame: the picture is centred and the
// space around it is filled with a blurred copy of itself. A vertical or small clip then fills
// the hero cleanly instead of being cropped and stretched by the page. This changes the shape
// and the encoding; it cannot add detail that the original does not have.

export const HERO_VIDEO = {
  width: 1920,
  height: 1080,
  fps: 30,
  /** Below this width a clip looks soft on a full-width hero, so it is converted. */
  minWidth: 1280,
  maxBitrate: 8_000_000,
  minBitrate: 2_000_000,
  /** Hero clips are short loops; longer ones would not fit the upload size limit at a good quality. */
  maxSeconds: 120,
} as const;

// H.264 level 4.0 covers 1080p30. Chrome 126+ and Safari record MP4; older Chrome records WebM.
const MIME_CANDIDATES = [
  "video/mp4;codecs=avc1.640028",
  "video/mp4;codecs=avc1.4d0028",
  "video/mp4",
  "video/webm;codecs=vp9",
  "video/webm;codecs=vp8",
  "video/webm",
];

type Info = { width: number; height: number; size: number };

/** Clips that are already wide, big enough and small enough are uploaded untouched. */
export function needsConversion(info: Info, maxBytes: number) {
  return (
    info.height >= info.width ||
    info.width < HERO_VIDEO.minWidth ||
    info.size > maxBytes
  );
}

/** Bits per second that keep the result inside the size limit, or null when the clip is too long. */
export function pickBitrate(seconds: number, maxBytes: number) {
  if (seconds > HERO_VIDEO.maxSeconds) return null;
  const fitsLimit = Math.floor((maxBytes * 0.85 * 8) / Math.max(seconds, 1));
  return Math.max(
    HERO_VIDEO.minBitrate,
    Math.min(HERO_VIDEO.maxBitrate, fitsLimit),
  );
}

/** Where the picture sits on the output frame: fully visible, centred. */
export function fitContain(
  source: { width: number; height: number },
  frame: { width: number; height: number },
) {
  const scale = Math.min(
    frame.width / source.width,
    frame.height / source.height,
  );
  const width = source.width * scale;
  const height = source.height * scale;
  return {
    x: (frame.width - width) / 2,
    y: (frame.height - height) / 2,
    width,
    height,
  };
}

function waitFor(video: HTMLVideoElement, ok: string) {
  return new Promise<void>((resolve, reject) => {
    video.addEventListener(ok, () => resolve(), { once: true });
    video.addEventListener(
      "error",
      () => reject(new Error("This video could not be read by the browser.")),
      { once: true },
    );
  });
}

export type Converted = { file: File; converted: boolean };

/**
 * Returns the file to upload. A clip that is already fine comes back as it is.
 * Throws a readable Error when the browser cannot convert it.
 * Playback runs in real time, so a 20 second clip takes about 20 seconds.
 */
export async function prepareHeroVideo(
  file: File,
  maxBytes: number,
  onProgress: (fraction: number) => void,
): Promise<Converted> {
  const url = URL.createObjectURL(file);
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";
  video.src = url;

  try {
    await waitFor(video, "loadeddata");
    const { videoWidth: width, videoHeight: height, duration } = video;
    if (!width || !height || !Number.isFinite(duration)) {
      throw new Error("This video could not be read by the browser.");
    }
    if (!needsConversion({ width, height, size: file.size }, maxBytes)) {
      return { file, converted: false };
    }

    const bitrate = pickBitrate(duration, maxBytes);
    if (bitrate === null) {
      throw new Error(
        `This video is longer than ${HERO_VIDEO.maxSeconds} seconds. Use a shorter clip.`,
      );
    }
    if (
      typeof MediaRecorder === "undefined" ||
      typeof HTMLCanvasElement.prototype.captureStream !== "function"
    ) {
      throw new Error("This browser cannot convert video. Use Chrome or Edge.");
    }
    const mimeType = MIME_CANDIDATES.find((t) =>
      MediaRecorder.isTypeSupported(t),
    );
    if (!mimeType) {
      throw new Error("This browser cannot convert video. Use Chrome or Edge.");
    }

    const frame = { width: HERO_VIDEO.width, height: HERO_VIDEO.height };
    const canvas = document.createElement("canvas");
    canvas.width = frame.width;
    canvas.height = frame.height;
    const ctx = canvas.getContext("2d", { alpha: false });
    // A tiny copy scaled back up is a cheap blur for the background.
    const tiny = document.createElement("canvas");
    tiny.width = 64;
    tiny.height = 36;
    const tinyCtx = tiny.getContext("2d");
    if (!ctx || !tinyCtx) throw new Error("This browser cannot convert video.");
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    const fit = fitContain({ width, height }, frame);
    const cover = Math.max(tiny.width / width, tiny.height / height);
    const draw = () => {
      const coverW = width * cover;
      const coverH = height * cover;
      tinyCtx.drawImage(
        video,
        (tiny.width - coverW) / 2,
        (tiny.height - coverH) / 2,
        coverW,
        coverH,
      );
      ctx.drawImage(tiny, 0, 0, frame.width, frame.height);
      ctx.drawImage(video, fit.x, fit.y, fit.width, fit.height);
      onProgress(Math.min(video.currentTime / duration, 1));
    };
    draw();

    const recorder = new MediaRecorder(canvas.captureStream(HERO_VIDEO.fps), {
      mimeType,
      videoBitsPerSecond: bitrate,
    });
    const chunks: Blob[] = [];
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };

    const recorded = new Promise<Blob>((resolve, reject) => {
      const guard = setTimeout(
        () =>
          reject(new Error("Converting took too long. Try a shorter clip.")),
        (duration + 20) * 1000,
      );
      recorder.onstop = () => {
        clearTimeout(guard);
        resolve(new Blob(chunks, { type: mimeType.split(";")[0] }));
      };
      recorder.onerror = () => {
        clearTimeout(guard);
        reject(new Error("Converting the video failed."));
      };
      video.onerror = () => {
        clearTimeout(guard);
        reject(new Error("Converting the video failed."));
      };
    });

    let running = true;
    const tick = () => {
      if (!running) return;
      draw();
      if ("requestVideoFrameCallback" in video) {
        video.requestVideoFrameCallback(tick);
      } else {
        requestAnimationFrame(tick);
      }
    };
    video.onended = () => {
      draw();
      // Gives the encoder a moment to take the last frame before the recording closes.
      setTimeout(() => {
        running = false;
        if (recorder.state !== "inactive") recorder.stop();
      }, 200);
    };

    recorder.start(1000);
    await video.play();
    tick();

    const blob = await recorded;
    const extension = blob.type === "video/mp4" ? "mp4" : "webm";
    const base = file.name.replace(/\.[^.]+$/, "") || "video";
    onProgress(1);
    return {
      file: new File([blob], `${base}-hero.${extension}`, { type: blob.type }),
      converted: true,
    };
  } finally {
    video.onended = null;
    video.onerror = null;
    video.removeAttribute("src");
    video.load();
    URL.revokeObjectURL(url);
  }
}
