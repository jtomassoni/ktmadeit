import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { BRAND } from "@/lib/brand";
import { resolvePublicImage } from "@/lib/images";

/**
 * CODE_GENERATED social images are composed here with Next.js ImageResponse.
 * Do not send these through an AI image model.
 *
 * Guidelines from the photography library:
 * - Default sharing image: typography and brand colors, 1200x630, keep important
 *   content in the central crop-safe area.
 * - Product square / portrait / story: compose from the product photograph,
 *   wordmark, and typography. Do not invent product details.
 * - If a product photo is missing, use a branded fallback with the product name.
 */
export const SOCIAL_SIZES = {
  og: { width: 1200, height: 630 },
  square: { width: 1080, height: 1080 },
  portrait: { width: 1080, height: 1350 },
  story: { width: 1080, height: 1920 },
} as const;

export type SocialFormat = keyof typeof SOCIAL_SIZES;

export function isSocialFormat(value: string): value is SocialFormat {
  return value in SOCIAL_SIZES;
}

async function fileToPngDataUri(filePath: string) {
  const input = await readFile(filePath);
  const png = await sharp(input).png().toBuffer();
  return `data:image/png;base64,${png.toString("base64")}`;
}

export async function loadSocialPhoto(imageUrl: string | null | undefined) {
  const resolved = resolvePublicImage(imageUrl);
  if (!resolved) return null;

  try {
    if (resolved.startsWith("http")) {
      const response = await fetch(resolved);
      if (!response.ok) return null;
      const png = await sharp(Buffer.from(await response.arrayBuffer())).png().toBuffer();
      return `data:image/png;base64,${png.toString("base64")}`;
    }

    return fileToPngDataUri(path.join(process.cwd(), "public", resolved.replace(/^\//, "")));
  } catch {
    return null;
  }
}

function BrandMark({ size = 28 }: { size?: number }) {
  return (
    <div
      style={{
        display: "flex",
        fontSize: size,
        color: BRAND.colors.forest,
        letterSpacing: -0.5,
      }}
    >
      {BRAND.name}
    </div>
  );
}

export function DefaultShareImage({ photo }: { photo?: string | null }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: BRAND.colors.cream,
        color: BRAND.colors.forest,
        padding: 72,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          width: photo ? "52%" : "100%",
          paddingRight: photo ? 36 : 0,
        }}
      >
        <BrandMark size={68} />
        <div style={{ display: "flex", fontSize: 32, marginTop: 18, color: BRAND.colors.espresso }}>
          {BRAND.tagline}
        </div>
        <div style={{ display: "flex", fontSize: 24, marginTop: 22, color: BRAND.colors.terracotta }}>
          {BRAND.location}
        </div>
      </div>
      {photo ? (
        // ImageResponse requires a plain img element.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photo}
          alt=""
          width={460}
          height={460}
          style={{ objectFit: "cover", borderRadius: 8 }}
        />
      ) : null}
    </div>
  );
}

export function ProductShareImage({
  format,
  name,
  photo,
}: {
  format: SocialFormat;
  name: string;
  photo?: string | null;
}) {
  const size = SOCIAL_SIZES[format];
  const isWide = format === "og";
  const photoHeight = isWide ? 630 : Math.round(size.height * (format === "story" ? 0.62 : 0.68));

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: isWide ? "row" : "column",
        background: BRAND.colors.cream,
        color: BRAND.colors.espresso,
      }}
    >
      <div
        style={{
          display: "flex",
          width: isWide ? 630 : size.width,
          height: photoHeight,
          background: BRAND.colors.sage,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {photo ? (
          // ImageResponse requires a plain img element.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photo}
            alt=""
            width={isWide ? 630 : size.width}
            height={photoHeight}
            style={{ objectFit: "cover" }}
          />
        ) : (
          <div
            style={{
              display: "flex",
              padding: 48,
              fontSize: 42,
              color: BRAND.colors.forest,
              textAlign: "center",
            }}
          >
            {name}
          </div>
        )}
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: isWide ? 56 : 48,
          width: isWide ? 570 : size.width,
          flex: 1,
        }}
      >
        <BrandMark size={isWide ? 28 : 32} />
        <div
          style={{
            display: "flex",
            marginTop: 18,
            fontSize: isWide ? 48 : 52,
            lineHeight: 1.15,
            color: BRAND.colors.forest,
          }}
        >
          {name}
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 18,
            fontSize: 24,
            color: BRAND.colors.terracotta,
          }}
        >
          {BRAND.location}
        </div>
      </div>
    </div>
  );
}

export function socialImageResponse(
  element: React.ReactElement,
  format: SocialFormat,
) {
  return new ImageResponse(element, SOCIAL_SIZES[format]);
}
