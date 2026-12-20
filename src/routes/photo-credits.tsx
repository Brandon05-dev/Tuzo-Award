import { createFileRoute } from "@tanstack/react-router";

import { PageHero, Section } from "@/features/tuzo/components";
import { places } from "@/features/tuzo/places";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/photo-credits")({
  head: () => seo("Photo credits | Tuzo Awards", "Credits for the country photographs."),
  component: function PhotoCredits() {
    return (
      <>
        <PageHero title="Photo credits">
          The country photographs come from Wikimedia Commons. They are cropped and resized here.
        </PageHero>
        <Section>
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {places.map((photo) => (
              <li key={photo.code} className="panel overflow-hidden">
                <img
                  src={photo.src}
                  alt=""
                  width={1600}
                  height={900}
                  loading="lazy"
                  className="aspect-video w-full object-cover"
                />
                <div className="p-3 text-sm">
                  <p className="font-semibold">
                    {photo.place}, {photo.country}
                  </p>
                  <p className="mt-1">
                    <a
                      href={photo.source}
                      target="_blank"
                      rel="noreferrer"
                      className="underline underline-offset-2"
                    >
                      {photo.artist}
                    </a>
                    ,{" "}
                    <a
                      href={photo.licenseUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="underline underline-offset-2"
                    >
                      {photo.license}
                    </a>
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Section>
      </>
    );
  },
});
