import legal from "../content/legal.json";
import { PageHero, Prose, type Block } from "../components";

export function LegalPage({ slug }: { slug: keyof typeof legal }) {
  const page = legal[slug];
  return (
    <>
      <PageHero title={page.title}>{page.intro}</PageHero>
      <div className="shell py-14 sm:py-20">
        <Prose blocks={page.blocks as Block[]} />
      </div>
    </>
  );
}
