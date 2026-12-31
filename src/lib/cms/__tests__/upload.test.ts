// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  finalizeUpload,
  parseStorageUrl,
  removeMedia,
  resolveMedia,
  sniffType,
  validateUpload,
} from "../upload";

beforeEach(() => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "http://x";
});

const JPEG = [0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0];
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0];
const WEBP = [0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50];
const MP4 = [0, 0, 0, 0x18, 0x66, 0x74, 0x79, 0x70, 0, 0, 0, 0];
const WEBM = [0x1a, 0x45, 0xdf, 0xa3, 0, 0, 0, 0, 0, 0, 0, 0];

const file = (bytes: number[], name = "f", type = "", pad = 0) => {
  const data = new Uint8Array(bytes.length + pad);
  data.set(bytes);
  return new File([data], name, { type });
};

describe("sniffType", () => {
  it("recognises every allowed format by its first bytes", () => {
    expect(sniffType(new Uint8Array(JPEG))).toBe("image/jpeg");
    expect(sniffType(new Uint8Array(PNG))).toBe("image/png");
    expect(sniffType(new Uint8Array(WEBP))).toBe("image/webp");
    expect(sniffType(new Uint8Array(MP4))).toBe("video/mp4");
    expect(sniffType(new Uint8Array(WEBM))).toBe("video/webm");
  });

  it("rejects anything else", () => {
    expect(sniffType(new TextEncoder().encode("<svg onload=alert(1)>"))).toBe(
      null,
    );
    expect(sniffType(new Uint8Array(12))).toBe(null);
  });
});

describe("validateUpload", () => {
  it("accepts a real image and uses the sniffed type", async () => {
    expect(
      await validateUpload(file(PNG, "a.png", "image/jpeg"), "image"),
    ).toEqual({ ok: true, contentType: "image/png" });
  });

  it("rejects an empty file", async () => {
    const r = await validateUpload(new File([], "a.png"), "image");
    expect(r).toMatchObject({ ok: false, error: "The file is empty." });
  });

  it("rejects a file over the size limit", async () => {
    const big = file(JPEG, "a.jpg", "image/jpeg", 5 * 1024 * 1024);
    const r = await validateUpload(big, "image");
    expect(r).toMatchObject({ ok: false });
    expect(r.ok === false && r.error).toMatch(/too large/);
  });

  it("allows a video larger than the image limit but not over 50 MB", async () => {
    const ok = file(MP4, "a.mp4", "video/mp4", 6 * 1024 * 1024);
    expect((await validateUpload(ok, "video")).ok).toBe(true);
    const tooBig = file(MP4, "a.mp4", "video/mp4", 50 * 1024 * 1024);
    expect((await validateUpload(tooBig, "video")).ok).toBe(false);
  });

  it("rejects a disguised file whose bytes do not match its claimed type", async () => {
    const script = new File(["<script>alert(1)</script>"], "a.jpg", {
      type: "image/jpeg",
    });
    const r = await validateUpload(script, "image");
    expect(r.ok === false && r.error).toMatch(/Wrong file type/);
  });

  it("rejects a video sent as an image and an image sent as a video", async () => {
    expect(
      (await validateUpload(file(MP4, "a.mp4", "video/mp4"), "image")).ok,
    ).toBe(false);
    expect(
      (await validateUpload(file(JPEG, "a.jpg", "image/jpeg"), "video")).ok,
    ).toBe(false);
  });
});

describe("parseStorageUrl", () => {
  it("reads bucket and path from our own storage URLs only", () => {
    expect(
      parseStorageUrl("http://x/storage/v1/object/public/images/doctors/a.jpg"),
    ).toEqual({ bucket: "images", path: "doctors/a.jpg" });
    expect(parseStorageUrl("https://cdn.example.com/a.jpg")).toBeNull();
    expect(
      parseStorageUrl(
        "https://attacker.example/storage/v1/object/public/images/doctors/a.jpg",
      ),
    ).toBeNull();
    expect(
      parseStorageUrl(
        "http://x/storage/v1/object/public/images/doctors/%E0%A4%A.jpg",
      ),
    ).toBeNull();
    expect(parseStorageUrl(null)).toBeNull();
  });
});

function fakeSupabase() {
  const upload = vi.fn().mockResolvedValue({ error: null });
  const remove = vi.fn().mockResolvedValue({ error: null });
  const from = vi.fn(() => ({
    upload,
    remove,
    getPublicUrl: (p: string) => ({
      data: { publicUrl: `http://x/storage/v1/object/public/images/${p}` },
    }),
  }));
  return { client: { storage: { from } } as never, upload, remove, from };
}

describe("resolveMedia", () => {
  const cur = "http://x/storage/v1/object/public/images/old.jpg";

  it("uploads a chosen file and marks the old one stale", async () => {
    const { client, upload } = fakeSupabase();
    const fd = new FormData();
    fd.set("photo", file(JPEG, "a.jpg", "image/jpeg"));
    const r = await resolveMedia(client, fd, "photo", "image", "doctors", cur);
    expect(upload).toHaveBeenCalledOnce();
    expect(r).toMatchObject({ ok: true, stale: cur });
    expect(r.ok && r.url).toMatch(/images\/doctors\/.+\.jpg$/);
  });

  it("rejects a bad file without uploading", async () => {
    const { client, upload } = fakeSupabase();
    const fd = new FormData();
    fd.set("photo", new File(["nope"], "a.jpg", { type: "image/jpeg" }));
    const r = await resolveMedia(client, fd, "photo", "image", "doctors", cur);
    expect(r.ok).toBe(false);
    expect(upload).not.toHaveBeenCalled();
  });

  it("takes an https link and rejects other schemes", async () => {
    const { client } = fakeSupabase();
    const good = new FormData();
    good.set("video", new File([], ""));
    good.set("videoUrl", "https://vimeo.com/1");
    expect(
      await resolveMedia(client, good, "video", "video", "hero", null),
    ).toEqual({ ok: true, url: "https://vimeo.com/1", stale: null });

    const bad = new FormData();
    bad.set("videoUrl", "javascript:alert(1)");
    expect(
      (await resolveMedia(client, bad, "video", "video", "hero", null)).ok,
    ).toBe(false);
  });

  it("ignores a link when links are not allowed", async () => {
    const { client } = fakeSupabase();
    const fd = new FormData();
    fd.set("photoUrl", "https://evil.example/a.jpg");
    expect(
      await resolveMedia(client, fd, "photo", "image", "doctors", cur, {
        allowLink: false,
      }),
    ).toEqual({ ok: true, url: cur, stale: null });
  });

  it("removes or keeps the current value", async () => {
    const { client } = fakeSupabase();
    const remove = new FormData();
    remove.set("photoRemove", "on");
    expect(
      await resolveMedia(client, remove, "photo", "image", "doctors", cur),
    ).toEqual({ ok: true, url: null, stale: cur });
    expect(
      await resolveMedia(client, new FormData(), "photo", "image", "d", cur),
    ).toEqual({ ok: true, url: cur, stale: null });
  });
});

describe("removeMedia", () => {
  it("deletes only files in our buckets", async () => {
    const { client, remove } = fakeSupabase();
    await removeMedia(client, [
      "http://x/storage/v1/object/public/images/a/1.jpg",
      "https://cdn.example.com/2.jpg",
      null,
    ]);
    expect(remove).toHaveBeenCalledWith(["a/1.jpg"]);
  });
});

describe("finalizeUpload", () => {
  const user = "11111111-1111-4111-8111-111111111111";
  const path = `${user}/video/22222222-2222-4222-8222-222222222222`;
  const staged = (size = 50 * 1024 * 1024, contentType = "video/mp4") => {
    const copy = vi.fn().mockResolvedValue({ error: null });
    const info = vi
      .fn()
      .mockResolvedValue({ data: { size, contentType }, error: null });
    const createSignedUrl = vi
      .fn()
      .mockResolvedValue({
        data: { signedUrl: "https://storage.example/staged" },
        error: null,
      });
    const client = {
      auth: {
        getUser: vi
          .fn()
          .mockResolvedValue({ data: { user: { id: user } }, error: null }),
      },
      storage: {
        from: (bucket: string) => ({
          copy,
          info,
          createSignedUrl,
          getPublicUrl: (p: string) => ({
            data: {
              publicUrl: `http://x/storage/v1/object/public/${bucket}/${p}`,
            },
          }),
        }),
      },
    } as never;
    return { client, copy, info };
  };

  it("copies a 50 MiB staged video after fetching only its signature", async () => {
    const { client, copy } = staged();
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(new Uint8Array(MP4), { status: 206 }));
    vi.stubGlobal("fetch", fetchMock);
    try {
      const result = await finalizeUpload(client, path, "video", "hero");
      expect(result).toMatchObject({ ok: true, stage: path });
      expect(result.ok && result.url).toMatch(/videos\/hero\/.+\.mp4$/);
      expect(fetchMock).toHaveBeenCalledWith(
        "https://storage.example/staged",
        expect.objectContaining({ headers: { Range: "bytes=0-15" } }),
      );
      expect(copy).toHaveBeenCalledWith(
        path,
        expect.stringMatching(/hero\/.+\.mp4$/),
        { destinationBucket: "videos" },
      );
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("rejects forged paths and wrong kinds before looking at storage", async () => {
    const { client, info, copy } = staged();
    expect(
      (
        await finalizeUpload(
          client,
          path.replace(user, "another-user"),
          "video",
          "hero",
        )
      ).ok,
    ).toBe(false);
    expect((await finalizeUpload(client, path, "image", "hero")).ok).toBe(
      false,
    );
    expect(
      (
        await finalizeUpload(
          client,
          `https://example.com/${path}`,
          "video",
          "hero",
        )
      ).ok,
    ).toBe(false);
    expect(info).not.toHaveBeenCalled();
    expect(copy).not.toHaveBeenCalled();
  });

  it("does not publish a staged object above the limit or with the wrong signature", async () => {
    const oversized = staged(50 * 1024 * 1024 + 1);
    expect(
      (await finalizeUpload(oversized.client, path, "video", "hero")).ok,
    ).toBe(false);
    expect(oversized.copy).not.toHaveBeenCalled();
    const disguised = staged();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("this is not a video")),
    );
    try {
      expect(
        (await finalizeUpload(disguised.client, path, "video", "hero")).ok,
      ).toBe(false);
      expect(disguised.copy).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
