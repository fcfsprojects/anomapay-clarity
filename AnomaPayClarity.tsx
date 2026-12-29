"use client";

import { useMemo, useState } from "react";

type ScenarioId = "invoice" | "payroll" | "donation";
type StepId = "public" | "mint" | "transfer" | "burn";

const scenarios: Record<
  ScenarioId,
  { label: string; sender: string; receiver: string; amount: string; token: string; note: string }
> = {
  invoice: {
    label: "Freelancer invoice",
    sender: "0xA11ce…client",
    receiver: "0xB0b…designer",
    amount: "1,250",
    token: "USDC",
    note: "A client pays a designer. On a public chain, anyone who knows either address can see the fee.",
  },
  payroll: {
    label: "Monthly payroll",
    sender: "0xC0mpany…treasury",
    receiver: "0xEMp1oyee…wallet",
    amount: "3,400",
    token: "USDT",
    note: "A team pays one salary. Public payroll lets outsiders compare salaries and map who works where.",
  },
  donation: {
    label: "Donation",
    sender: "0xD0nor…wallet",
    receiver: "0xCAu5e…treasury",
    amount: "80",
    token: "USDC",
    note: "A donor supports a cause. A public donation ties the donor's whole wallet history to that cause.",
  },
};

const steps: { id: StepId; label: string; plain: string }[] = [
  {
    id: "public",
    label: "Public ERC-20 transfer",
    plain: "A normal token transfer. The explorer shows the sender, the receiver, the token and the amount.",
  },
  {
    id: "mint",
    label: "Mint — shield a deposit",
    plain:
      "The sender deposits tokens from an EVM wallet into the AnomaPay shielded pool. The deposit itself is a public on-chain action: the depositing address, token and amount can be seen entering the pool. What becomes private is who owns the new shielded resource afterwards.",
  },
  {
    id: "transfer",
    label: "Transfer — shielded to shielded",
    plain:
      "The sender pays another AnomaPay user inside the pool. The amount and the parties are visible to the people involved, not to a public explorer. The pool's total balance stays public.",
  },
  {
    id: "burn",
    label: "Burn — withdraw to an EVM wallet",
    plain:
      "The receiver withdraws from the pool back to a normal wallet. The withdrawal lands on a public address, so the destination and amount of that exit can be observed. Timing and matching amounts can link an exit to an earlier deposit.",
  },
];

const matrix = [
  {
    item: "Sender of a shielded transfer",
    publicChain: "Visible",
    shielded: "Hidden from the public",
    who: "Sender and receiver",
  },
  {
    item: "Receiver of a shielded transfer",
    publicChain: "Visible",
    shielded: "Hidden from the public",
    who: "Sender and receiver",
  },
  {
    item: "Amount of a shielded transfer",
    publicChain: "Visible",
    shielded: "Hidden from the public",
    who: "Sender and receiver",
  },
  {
    item: "Deposit into the pool (mint)",
    publicChain: "Visible",
    shielded: "Deposit address, token and amount are public",
    who: "Anyone watching the chain",
  },
  {
    item: "Withdrawal from the pool (burn)",
    publicChain: "Visible",
    shielded: "Exit address and amount are public",
    who: "Anyone watching the chain",
  },
  {
    item: "Total balance of the shielded pool",
    publicChain: "—",
    shielded: "Public",
    who: "Anyone",
  },
  {
    item: "That a transfer was valid",
    publicChain: "Checked by the chain",
    shielded: "Checked by a cryptographic proof",
    who: "The protocol verifies it without publishing the payment details",
  },
];

const guide = [
  {
    title: "Start from the real app",
    body: "AnomaPay V1 is a web app at anomapay.app. It supports Ethereum, BNB Smart Chain, Arbitrum, Monad and Stable, and tokens including USDC and USDT. This page does not connect a wallet and does not move funds.",
  },
  {
    title: "Shield, then pay",
    body: "Deposit (mint) moves tokens into the shielded pool. A payment to another AnomaPay user is a shielded transfer. Withdraw (burn) brings tokens back to an EVM wallet.",
  },
  {
    title: "Use the receiver's Pay Address",
    body: "A shielded send is addressed to the receiver's AnomaPay Pay Address, not by pasting a public wallet address into a normal transfer. Check the Pay Address before you send.",
  },
  {
    title: "Watch the edges",
    body: "Privacy is strongest between shielded users. The deposit and the withdrawal are the public edges. Depositing and withdrawing the same unusual amount within minutes can let an observer match them.",
  },
  {
    title: "Do not fund gas from a linked wallet if that link matters",
    body: "AnomaPay can pay gas in the token being used, which avoids a separate gas top-up. If you still send gas from a public wallet you use elsewhere, that funding transfer is public and can connect the two.",
  },
  {
    title: "Share details only on purpose",
    body: "The people in a payment can see it. If you later need to show a payment to an accountant or a counterparty, do that deliberately. Do not assume a public explorer is the only place a record can leak: screenshots, invoices and reused addresses also leak.",
  },
];

function ObserverCard({
  title,
  tone,
  rows,
}: {
  title: string;
  tone: "public" | "private";
  rows: { label: string; value: string; hidden?: boolean }[];
}) {
  return (
    <div className={tone === "private" ? "ap-card ap-private" : "ap-card ap-public"}>
      <h3>{title}</h3>
      <dl>
        {rows.map((row) => (
          <div key={row.label} className="ap-row">
            <dt>{row.label}</dt>
            <dd className={row.hidden ? "ap-hidden" : undefined}>{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function AnomaPayClarity() {
  const [scenarioId, setScenarioId] = useState<ScenarioId>("invoice");
  const [stepId, setStepId] = useState<StepId>("public");
  const [guideIndex, setGuideIndex] = useState(0);
  const scenario = scenarios[scenarioId];
  const step = steps.find((item) => item.id === stepId)!;

  const views = useMemo(() => {
    const base = [
      { label: "From", value: scenario.sender },
      { label: "To", value: scenario.receiver },
      { label: "Amount", value: scenario.amount + " " + scenario.token },
    ];
    if (stepId === "public") {
      return {
        explorer: base.map((row) => ({ ...row })),
        insider: base.map((row) => ({ ...row })),
        explorerTitle: "What a block explorer shows",
        insiderTitle: "What the two parties know",
      };
    }
    if (stepId === "mint") {
      return {
        explorerTitle: "What a block explorer shows",
        insiderTitle: "What the depositor knows",
        explorer: [
          { label: "Depositing wallet", value: scenario.sender },
          { label: "Action", value: "Deposit into the shielded pool" },
          { label: "Amount", value: scenario.amount + " " + scenario.token },
          { label: "Later owner inside the pool", value: "Not shown as a named owner", hidden: true },
        ],
        insider: [
          { label: "Deposited from", value: scenario.sender },
          { label: "Shielded amount", value: scenario.amount + " " + scenario.token },
          { label: "New private resource", value: "Held by the depositor" },
        ],
      };
    }
    if (stepId === "transfer") {
      return {
        explorerTitle: "What a block explorer shows",
        insiderTitle: "What the sender and receiver know",
        explorer: [
          { label: "Sender", value: "Hidden", hidden: true },
          { label: "Receiver", value: "Hidden", hidden: true },
          { label: "Amount", value: "Hidden", hidden: true },
          { label: "Pool total", value: "The pool's total balance stays public" },
          { label: "Validity", value: "A proof shows the transfer is valid" },
        ],
        insider: base.map((row) => ({ ...row })),
      };
    }
    return {
      explorerTitle: "What a block explorer shows",
      insiderTitle: "What the receiver knows",
      explorer: [
        { label: "Action", value: "Withdrawal from the shielded pool" },
        { label: "Destination wallet", value: scenario.receiver },
        { label: "Amount", value: scenario.amount + " " + scenario.token },
        { label: "Which shielded sender paid it", value: "Not named on the withdrawal", hidden: true },
      ],
      insider: [
        { label: "Withdrawn to", value: scenario.receiver },
        { label: "Amount", value: scenario.amount + " " + scenario.token },
        { label: "Paid by", value: scenario.sender },
      ],
    };
  }, [scenario, stepId]);

  return (
    <div className="ap">
      <section className="section" aria-labelledby="sim-title">
        <h2 id="sim-title">1. Public payment vs AnomaPay</h2>
        <p className="muted">
          Pick a payment, then walk the four steps. The left card is what a stranger with a block explorer can read. The
          right card is what the people in the payment know.
        </p>
        <div className="ap-choices" role="group" aria-label="Payment scenario">
          {(Object.keys(scenarios) as ScenarioId[]).map((id) => (
            <button
              key={id}
              type="button"
              className={id === scenarioId ? "btn primary" : "btn"}
              aria-pressed={id === scenarioId}
              onClick={() => setScenarioId(id)}
            >
              {scenarios[id].label}
            </button>
          ))}
        </div>
        <p className="small muted">{scenario.note}</p>
        <div className="ap-choices" role="group" aria-label="Payment step">
          {steps.map((item, index) => (
            <button
              key={item.id}
              type="button"
              className={item.id === stepId ? "btn primary" : "btn"}
              aria-pressed={item.id === stepId}
              onClick={() => setStepId(item.id)}
            >
              {index + 1}. {item.label}
            </button>
          ))}
        </div>
        <p>{step.plain}</p>
        <div className="ap-compare">
          <ObserverCard title={views.explorerTitle} tone="public" rows={views.explorer} />
          <ObserverCard title={views.insiderTitle} tone="private" rows={views.insider} />
        </div>
      </section>

      <section className="section" aria-labelledby="matrix-title">
        <h2 id="matrix-title">2. What is private, and what stays verifiable</h2>
        <p className="muted">
          Privacy is not the same as “nothing is recorded.” AnomaPay hides who owns value inside the pool, while the
          protocol still checks that each transfer is valid.
        </p>
        <div className="ap-table-wrap">
          <table className="ap-table">
            <thead>
              <tr>
                <th>Detail</th>
                <th>Public transfer</th>
                <th>AnomaPay</th>
                <th>Who can see it</th>
              </tr>
            </thead>
            <tbody>
              {matrix.map((row) => (
                <tr key={row.item}>
                  <td>{row.item}</td>
                  <td>{row.publicChain}</td>
                  <td>{row.shielded}</td>
                  <td>{row.who}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section" aria-labelledby="guide-title">
        <h2 id="guide-title">3. A short onboarding walkthrough</h2>
        <p className="muted">Six steps, about a minute. Nothing here asks for a wallet.</p>
        <div className="ap-guide">
          <p className="kicker">
            Step {guideIndex + 1} of {guide.length}
          </p>
          <h3>{guide[guideIndex].title}</h3>
          <p>{guide[guideIndex].body}</p>
          <div className="ap-choices">
            <button
              type="button"
              className="btn"
              onClick={() => setGuideIndex((n) => Math.max(0, n - 1))}
              disabled={guideIndex === 0}
            >
              Back
            </button>
            <button
              type="button"
              className="btn primary"
              onClick={() => setGuideIndex((n) => Math.min(guide.length - 1, n + 1))}
              disabled={guideIndex === guide.length - 1}
            >
              Next
            </button>
          </div>
          <ol className="ap-dots" aria-label="Walkthrough progress">
            {guide.map((item, index) => (
              <li key={item.title}>
                <button
                  type="button"
                  className={index === guideIndex ? "ap-dot on" : "ap-dot"}
                  aria-label={item.title}
                  aria-current={index === guideIndex ? "step" : undefined}
                  onClick={() => setGuideIndex(index)}
                />
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
