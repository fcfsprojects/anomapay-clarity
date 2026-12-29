import Link from "next/link";
import { AnomaPayClarity } from "@/components/AnomaPayClarity";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";

const description =
  "An interactive guide to AnomaPay: compare a public token transfer with a shielded payment, see what stays private, and learn the deposit and withdrawal edges.";

export const metadata = pageMetadata({
  title: "AnomaPay Clarity — interactive privacy simulator",
  description,
  path: "/anomapay",
});

export default function AnomaPayPage() {
  return (
    <>
      <Breadcrumbs items={[{ name: "AnomaPay Clarity", path: "/anomapay" }]} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "AnomaPay Clarity",
          description,
          url: absoluteUrl("/anomapay"),
        }}
      />
      <section className="hero">
        <p className="kicker">BNB Chain Privacy Hackathon · AnomaPay track</p>
        <h1>AnomaPay Clarity</h1>
        <p className="lead">
          Public chains show your balance, your payments and who you pay. AnomaPay lets people hold and send tokens
          inside a shielded pool, so a payment between AnomaPay users is not published for strangers to read. This page
          is a plain-English simulator of that difference. It does not connect a wallet and it does not move funds.
        </p>
        <div className="cta">
          <a className="btn primary" href="https://anomapay.app/" rel="noopener noreferrer" target="_blank">
            Open the AnomaPay app
          </a>
          <a
            className="btn"
            href="https://docs.anoma.net/anoma-pay-introduction"
            rel="noopener noreferrer"
            target="_blank"
          >
            Read the AnomaPay docs
          </a>
        </div>
      </section>
      <AnomaPayClarity />
      <section className="section">
        <h2>Sources and limits</h2>
        <p className="muted">
          The mint, transfer and burn steps follow the{" "}
          <a href="https://docs.anoma.net/transfers" rel="noopener noreferrer" target="_blank">
            AnomaPay transfer docs
          </a>
          . Shielded transfers between AnomaPay users hide the parties and the amount from the public, while the total
          pool balance stays public. Deposits and withdrawals are the public edges. This simulator is an educational
          model, not a proof verifier and not the AnomaPay app.{" "}
          <Link href="/disclaimer">Disclaimer</Link>.
        </p>
      </section>
    </>
  );
}
