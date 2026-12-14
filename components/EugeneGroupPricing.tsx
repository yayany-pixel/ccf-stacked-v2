import { otherGroups, potteryGroups, usd } from "@/lib/adultGroupPricing";

const potteryProjects: Readonly<Record<string, string>> = {
  "Beginner Wheel Throwing": "beginner-wheel",
  "General Handbuilding": "handbuilding",
  "Ceramic Mug & Bowl": "mug-and-bowl",
};
const otherProjects: Readonly<Record<string, string>> = {
  Terrarium: "terrarium",
  "Wine Glass Painting": "wine-glass-painting",
  Watercolor: "paper-pigment",
};
const examples = [
  ...potteryGroups.filter(item => Object.hasOwn(potteryProjects, item.name)).map(item => ({
    ...item, slug: potteryProjects[item.name], finish: item.finishing ?? 20,
  })),
  ...otherGroups.filter(item => Object.hasOwn(otherProjects, item.name)).map(item => ({
    ...item, slug: otherProjects[item.name], finish: null,
  })),
];

export default function EugeneGroupPricing() {
  return (
    <section id="prices" aria-labelledby="eugene-price-examples" className="mt-10 scroll-mt-28">
      <h2 id="eugene-price-examples" className="font-serif text-3xl text-primary">Sample prices for 10 or 20 adults</h2>
      <p className="mt-3 max-w-3xl text-primary/80">The examples include instruction, standard materials, and studio cleanup. Pottery totals show the workshop price before optional kiln finishing. A Eugene quote confirms the final price and available space.</p>
      <div className="mt-5 overflow-x-auto rounded-2xl border border-border bg-surface-secondary">
        <table className="w-full min-w-[34rem] text-left">
          <caption className="sr-only">Example Eugene group totals in US dollars</caption>
          <thead className="border-b border-border text-sm">
            <tr><th scope="col" className="p-4">Project</th><th scope="col" className="p-4">10 adults</th><th scope="col" className="p-4">20 adults</th></tr>
          </thead>
          <tbody className="divide-y divide-border">
            {examples.map(project => (
              <tr key={project.name}>
                <th scope="row" className="p-4">
                  <a className="underline underline-offset-4" href={`/eugene/${project.slug}`}>{project.name}</a>
                  {project.note && <p className="mt-1 text-sm font-normal text-primary/75">{project.note}</p>}
                </th>
                {([10, 20] as const).map(guests => {
                  const rate = guests === 10 ? project.ten : project.twenty;
                  return (
                    <td key={guests} className="p-4">
                      <strong>{usd(rate * guests)}</strong>
                      <span className="block text-sm text-primary/75">{usd(rate)} per person</span>
                      {project.finish !== null && <span className="mt-2 block text-sm">{usd((rate + project.finish) * guests)} fired and glazed</span>}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 max-w-3xl text-primary/80">Pottery finishing totals include the workshop and standard kiln finishing for one piece per guest. The Mug &amp; Bowl package covers both pieces. See <a className="underline underline-offset-4" href="/eugene/visit">Eugene pottery pickup information</a>.</p>
      <p className="mt-3 max-w-3xl text-primary/80">Organizing a children’s party? See <a className="underline underline-offset-4" href="/eugene/kids-birthday-parties">Eugene kids pottery birthdays</a> for the separate packages.</p>
    </section>
  );
}
