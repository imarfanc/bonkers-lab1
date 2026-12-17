import { Button } from 'antd'
import { PrinterOutlined, RedoOutlined } from '@ant-design/icons'
import { fmtNumber, formatDuration, type Application } from './bureau'

export interface CertStats {
  waitedMs: number
  totalMs: number
  stampsUsed: number
  rejections: number
  formReturns: number
}

function Seal() {
  const points = 24
  const outer = 58
  const inner = 50
  const path = Array.from({ length: points * 2 }, (_, i) => {
    const r = i % 2 === 0 ? outer : inner
    const a = (i / (points * 2)) * Math.PI * 2
    return `${(60 + r * Math.cos(a)).toFixed(1)},${(60 + r * Math.sin(a)).toFixed(1)}`
  }).join(' ')
  return (
    <svg className="fb-seal" viewBox="0 0 120 150" aria-hidden>
      <path d="M38 96 L28 146 L44 136 L52 150 L58 100 Z" fill="#7f1d1d" />
      <path d="M82 96 L92 146 L76 136 L68 150 L62 100 Z" fill="#991b1b" />
      <polygon points={path} fill="#b91c1c" />
      <circle cx="60" cy="60" r="42" fill="none" stroke="#fecaca" strokeWidth="1.5" strokeDasharray="2 3" />
      <circle cx="60" cy="60" r="34" fill="#991b1b" />
      <path id="fb-seal-arc" d="M 26 60 A 34 34 0 0 1 94 60" fill="none" />
      <text className="fb-seal-text">
        <textPath href="#fb-seal-arc" startOffset="50%" textAnchor="middle">OFFICIALLY OFFICIAL</textPath>
      </text>
      <text x="60" y="70" textAnchor="middle" className="fb-seal-big">27-B</text>
    </svg>
  )
}

export default function Certificate({ app, queueNumber, certNo, stats, onRestart }: { app: Application; queueNumber: number; certNo: string; stats: CertStats; onRestart: () => void }) {
  const signature = app.signature ? app.signature.slice(app.signature.indexOf('|') + 1) : ''
  const today = new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })
  const rows: [string, string][] = [
    ['Time spent waiting', formatDuration(stats.waitedMs)],
    ['Time spent in total', formatDuration(stats.totalMs)],
    ['Stamps applied', String(stats.stampsUsed)],
    ['Rejections received', String(stats.rejections)],
    ['Pages returned with notes', String(stats.formReturns)],
    ['Copies made', '3 (three) (triplicate)'],
  ]
  return (
    <div className="fb-cert-wrap">
      <div className="fb-cert" id="fb-certificate">
        <div className="fb-cert-border">
          <div className="fb-cert-inner">
            <div className="fb-cert-crest" aria-hidden>🗂️</div>
            <div className="fb-cert-ministry">MINISTRY OF UNNECESSARY PAPERWORK</div>
            <div className="fb-cert-dept">Bureau of Forms · Sub-Bureau of Sub-Forms · Window 4 (of 3)</div>
            <h1 className="fb-cert-title">Certificate of Permission<br />to Apply for a Stamp</h1>
            <p className="fb-cert-text">This is to certify that</p>
            <div className="fb-cert-name">{app.name}</div>
            <p className="fb-cert-text">
              formerly <b>{app.previousName}</b>, of height {app.heightStaples} staples, having waited as number {fmtNumber(queueNumber)} and having completed Form 27-B in
              triplicate, is hereby <b>permitted to apply for a stamp</b>.
            </p>
            <p className="fb-cert-small">
              The stamp itself may be applied for on Form 27-C, available from Window 4 (of 3) on the second Wednesday of any Thursday. This certificate is valid until it is
              needed.
            </p>
            <table className="fb-cert-table">
              <tbody>
                {rows.map(([k, v]) => (
                  <tr key={k}>
                    <th>{k}</th>
                    <td>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="fb-cert-foot">
              <div className="fb-cert-sig">
                {signature ? <img src={signature} alt="Applicant's signature" /> : <span className="fb-small">(signature withheld)</span>}
                <div className="fb-cert-sigline">Signature of applicant</div>
              </div>
              <Seal />
              <div className="fb-cert-sig">
                <svg viewBox="0 0 160 50" className="fb-clerk-sig" aria-hidden>
                  <path d="M6 34 C 20 6, 30 46, 44 22 S 62 10, 70 30 S 92 44, 98 18 C 104 4, 112 40, 124 26 S 146 20, 154 30" fill="none" stroke="#1e3a8a" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <div className="fb-cert-sigline">G. Pemberton-Inkwell, Senior Rejector</div>
              </div>
            </div>
            <div className="fb-cert-meta">
              <span>Certificate No. {certNo}</span>
              <span>Issued {today}</span>
            </div>
          </div>
        </div>
      </div>
      <div className="fb-cert-actions">
        <Button icon={<PrinterOutlined />} size="large" onClick={() => window.print()}>
          Print (in triplicate)
        </Button>
        <Button type="primary" icon={<RedoOutlined />} size="large" onClick={onRestart}>
          Apply for the stamp (Form 27-C)
        </Button>
      </div>
    </div>
  )
}
