import { SimplePage } from "@/components/storefront/simple-page";
import { PhotoFallback } from "@/components/storefront/photo-fallback";
import { resolveMeetKatiePhoto } from "@/lib/images";
import { getBusinessSettings } from "@/lib/settings";

export const metadata = { title: "Our Story" };

export default async function AboutPage() {
  const settings = await getBusinessSettings();
  const katiePhoto = resolveMeetKatiePhoto(settings.homepage.meetKatiePhotoUrl);

  return (
    <SimplePage title="Our Story">
      {katiePhoto ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={katiePhoto}
          alt="Placeholder portrait"
          className="aspect-[4/5] w-full max-w-md object-cover"
        />
      ) : (
        <PhotoFallback label="Katie Did" ratio="portrait" className="max-w-md" />
      )}
      <p>Who made those cookies?</p>
      <p>Katie did.</p>
      <p>
        That&apos;s the whole story behind the name. The wooden spatulas take a
        little more explaining.
      </p>
      <p>
        Katie bakes the cookies and makes the wooden kitchen goods. The shop is
        small, local, and still getting started in Denver.
      </p>
    </SimplePage>
  );
}
