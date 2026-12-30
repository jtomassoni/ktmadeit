import {
  DefaultShareImage,
  loadSocialPhoto,
  SOCIAL_SIZES,
  socialImageResponse,
} from "@/lib/social-image";

// CODE_GENERATED: default social sharing background.
// Compose with typography and brand colors. Keep important content in the
// central crop-safe area. Do not generate this with an AI image model.
export const alt = "Katie Did social sharing background";
export const size = SOCIAL_SIZES.og;
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const photo = await loadSocialPhoto("/images/homepage/home-counter-wide.webp");
  return socialImageResponse(<DefaultShareImage photo={photo} />, "og");
}
