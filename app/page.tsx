'use client'

import { useState } from 'react'

type BreakRow = {
  row_index: number
  page: number
  date: string
  narration: string
  expected_balance: number
  reported_balance: number
  discrepancy: number
}

type AuditedTransaction = {
  page: number
  date: string
  narration: string
  debit: number
  credit: number
  reported_balance: number
  expected_balance: number
  discrepancy: number
  tampered: boolean
}

type AuditReport = {
  verdict: 'VERIFIED AUTHENTIC' | 'REVIEW REQUIRED' | 'TAMPERED / REJECT'
  integrity_score: number
  metadata: {
    page_count: number
    creator: string
    producer: string
    creation_date: string
    mod_date: string
    metadata_tamper_flags: string[]
  }
  reconciliation: {
    total_rows_audited: number
    breaks_detected: number
    breaks: BreakRow[]
  }
  underwriting: {
    opening_balance: number
    closing_balance: number
    total_inflows: number
    total_outflows: number
    net_cashflow: number
    average_balance: number
    safe_repayment_capacity: number
  }
  forensics: {
    benford_chi_square: number
    wash_transfer_pairs: number
    round_credit_ratio_pct: number
  }
  transactions: AuditedTransaction[]
}

export default function LedgerProofPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [pdfPassword, setPdfPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [report, setReport] = useState<AuditReport | null>(null)

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'

  async function runSampleAudit(tampered: boolean) {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`${apiUrl}/audit-sample?tampered=${tampered}`, {
        method: 'POST',
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.detail || 'Sample audit failed.')
      setReport(json)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to connect to LedgerProof API.')
    } finally {
      setLoading(false)
    }
  }

  async function handleFileUpload(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedFile) return
    setLoading(true)
    setError(null)

    try {
         const formData = new FormData()
   formData.append('file', selectedFile)
   if (pdfPassword.trim()) {
     formData.append('password', pdfPassword.trim())
   }


      const res = await fetch(`${apiUrl}/audit-pdf`, {
        method: 'POST',
        body: formData,
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.detail || 'PDF audit failed.')
      setReport(json)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not parse uploaded PDF.')
    } finally {
      setLoading(false)
    }
  }

  const formatNaira = (val: number) =>
    `₦${val.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="max-w-7xl mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-4 border-b border-slate-900">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Ledger<span className="text-emerald-400">Proof</span>
          </h1>
                <div>
          
                   <p className="text-xs text-slate-400">
            Deterministic Kobo-Level Statement Reconciliation, Document Tamper Forensics &amp; Cash-Flow Audit for Finance, Procurement &amp; Credit Teams
          </p>

        </div>

        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => runSampleAudit(false)}
            disabled={loading}
            className="px-4 py-2 text-xs font-semibold bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-300 rounded-xl transition cursor-pointer"
          >
            ✅ Audit Authentic SME PDF
          </button>
          <button
            onClick={() => runSampleAudit(true)}
            disabled={loading}
            className="px-4 py-2 text-xs font-semibold bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/30 text-rose-300 rounded-xl transition cursor-pointer"
          >
            🚨 Audit Doctored SME PDF
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Sidebar: Upload Real Statement PDF & Download Test Samples */}
        <aside className="lg:col-span-4 space-y-5">
          <form
            onSubmit={handleFileUpload}
            className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-4"
          >
            <div>
              <h2 className="text-sm font-semibold text-slate-200">Upload Bank Statement PDF</h2>
              <p className="text-[11px] text-slate-400 mt-1">
                Processed in-memory with zero external LLM calls. Verifies every row&apos;s running
                balance equation: B(t) = B(t-1) + Credit - Debit.
              </p>
            </div>

            <input
              type="file"
              accept=".pdf"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              className="block w-full text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-600/20 file:text-indigo-300 hover:file:bg-indigo-600/30 cursor-pointer"
            />
         <div>
           <label className="block text-[11px] text-slate-400 mb-1">
             PDF Password <span className="text-slate-500">(Optional — e.g., Account No. or BVN)</span>
           </label>
           <input
             type="password"
             value={pdfPassword}
             onChange={(e) => setPdfPassword(e.target.value)}
             placeholder="Leave blank if unprotected"
             className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
           />
         </div>

            <button
              type="submit"
              disabled={!selectedFile || loading}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/40 text-white text-xs font-semibold rounded-xl transition cursor-pointer"
            >
              {loading ? 'Auditing Ledger Rows...' : '🔍 Run Deterministic Forensic Audit'}
            </button>

            <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
              <a
                href={`${apiUrl}/sample-pdf?tampered=false`}
                target="_blank"
                rel="noreferrer"
                className="text-slate-400 hover:text-emerald-300 underline"
              >
                Download Clean PDF
              </a>
              <a
                href={`${apiUrl}/sample-pdf?tampered=true`}
                target="_blank"
                rel="noreferrer"
                className="text-slate-400 hover:text-rose-300 underline"
              >
                Download Tampered PDF
              </a>
            </div>
          </form>

          {/* PDF Binary & Trailer Metadata Forensics */}
          {report && (
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-3 text-xs">
              <h3 className="text-sm font-semibold text-slate-200">PDF Trailer Metadata Inspection</h3>
              <div className="space-y-2 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-400">Creator Tool:</span>
                  <span className="text-slate-200 font-medium text-right">{report.metadata.creator}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">PDF Producer:</span>
                  <span className="text-slate-200 font-medium text-right">{report.metadata.producer}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Pages Audited:</span>
                  <span className="text-slate-200 font-medium">{report.metadata.page_count}</span>
                </div>
              </div>

              {report.metadata.metadata_tamper_flags.length > 0 ? (
                <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-[11px] space-y-1">
                  {report.metadata.metadata_tamper_flags.map((flag, i) => (
                    <p key={i}>⚠️ {flag}</p>
                  ))}
                </div>
              ) : (
                <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[11px]">
                  ✓ No post-issuance PDF editor signatures detected.
                </div>
              )}
            </div>
          )}
        </aside>
        {/* Right Panel: Forensic Verdict, Underwriting Metrics & Row-by-Row Audit */}
        <section className="lg:col-span-8 space-y-6">
          {error && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
              {error}
            </div>
          )}

          {!report && !error && (
            <div className="bg-slate-900/40 border border-dashed border-slate-800 rounded-xl p-12 text-center space-y-2">
              <p className="text-sm font-medium text-slate-300">
                Upload any selectable-text PDF bank statement or click a sample audit button above
              </p>
              <p className="text-xs text-slate-500">
                Detects altered running balances to the exact kobo, third-party PDF editors, and wash transfers.
              </p>
            </div>
          )}

          {report && (
            <>
              {/* Top Verdict Banner */}
              <div
                className={`rounded-xl p-5 border flex flex-wrap items-center justify-between gap-4 ${
                  report.verdict === 'VERIFIED AUTHENTIC'
                    ? 'bg-emerald-500/10 border-emerald-500/30'
                    : report.verdict === 'REVIEW REQUIRED'
                    ? 'bg-amber-500/10 border-amber-500/30'
                    : 'bg-rose-500/10 border-rose-500/30'
                }`}
              >
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-slate-400">
                    Forensic Integrity Verdict
                  </span>
                  <h2
                    className={`text-2xl font-extrabold mt-0.5 ${
                      report.verdict === 'VERIFIED AUTHENTIC'
                        ? 'text-emerald-400'
                        : report.verdict === 'REVIEW REQUIRED'
                        ? 'text-amber-300'
                        : 'text-rose-400'
                    }`}
                  >
                    {report.verdict}
                  </h2>
                </div>

                <div className="text-right">
                  <span className="text-[11px] text-slate-400 block">Integrity Score</span>
                  <span className="text-3xl font-black text-slate-100">
                    {report.integrity_score}
                    <span className="text-sm text-slate-400 font-normal">/100</span>
                  </span>
                </div>
              </div>

                           {/* Tamper Discrepancy Alert Box */}
              {report.reconciliation.breaks.length > 0 && (
                <div className="bg-rose-950/40 border border-rose-500/40 rounded-xl p-4 space-y-2 max-h-64 overflow-y-auto">
                  <h3 className="text-xs font-bold text-rose-300 uppercase">
                    🚨 Mathematical Ledger Conservation Breaks ({report.reconciliation.breaks_detected})
                  </h3>
                  {report.reconciliation.breaks.map((b, i) => (
                    <div key={i} className="text-xs text-rose-200 bg-slate-950/70 p-3 rounded-lg border border-rose-500/20">
                      <strong>Row #{b.row_index} (Page {b.page} • {b.date}):</strong> {b.narration} — Expected{' '}
                      <span className="text-emerald-300 font-semibold">{formatNaira(b.expected_balance)}</span>, but PDF
                      reports <span className="text-rose-400 font-semibold">{formatNaira(b.reported_balance)}</span>{' '}
                      (Unexplained variance: <strong>{formatNaira(b.discrepancy)}</strong>)
                    </div>
                  ))}
                </div>
              )}

              {/* Cash-Flow & Credit Underwriting KPIs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
                  <span className="text-[11px] text-slate-400">Total Verified Inflows</span>
                  <p className="text-base font-bold text-emerald-400 mt-1">
                    {formatNaira(report.underwriting.total_inflows)}
                  </p>
                  <span className="text-[10px] text-slate-500">
                    Outflows: {formatNaira(report.underwriting.total_outflows)}
                  </span>
                </div>

                                <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
                  <span className="text-[11px] text-slate-400">Monthly Debt / Expense Capacity</span>
                  <p className="text-base font-bold text-indigo-400 mt-1">
                    {formatNaira(report.underwriting.safe_repayment_capacity)}
                  </p>
                  <span className="text-[10px] text-slate-500">25% Net Cash-Flow Rule</span>
                </div>


                <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
                  <span className="text-[11px] text-slate-400">Benford χ² Statistic</span>
                  <p className="text-base font-bold text-slate-100 mt-1">
                    {report.forensics.benford_chi_square}
                  </p>
                  <span className="text-[10px] text-slate-500">
                    Wash Pairs: {report.forensics.wash_transfer_pairs}
                  </span>
                </div>

                <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
                  <span className="text-[11px] text-slate-400">Rows Reconciled</span>
                  <p className="text-base font-bold text-slate-100 mt-1">
                    {report.reconciliation.total_rows_audited} Entries
                  </p>
                  <span className="text-[10px] text-slate-500">
                    Breaks: {report.reconciliation.breaks_detected}
                  </span>
                </div>
              </div>

              {/* Row-by-Row Ledger Reconciliation Table */}
              <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-3">
                <h3 className="text-xs font-semibold text-slate-200 uppercase">
                  Row-by-Row Ledger Conservation Audit
                </h3>
                <div className="overflow-x-auto max-h-96">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 text-[11px]">
                        <th className="pb-2">Date</th>
                        <th className="pb-2">Narration</th>
                        <th className="pb-2 text-right">Debit</th>
                        <th className="pb-2 text-right">Credit</th>
                        <th className="pb-2 text-right">Reported Bal</th>
                        <th className="pb-2 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {report.transactions.map((t, idx) => (
                        <tr
                          key={idx}
                          className={t.tampered ? 'bg-rose-500/15 text-rose-200' : 'hover:bg-slate-800/30'}
                        >
                          <td className="py-2 whitespace-nowrap">{t.date}</td>
                          <td className="py-2 truncate max-w-[200px]">{t.narration}</td>
                          <td className="py-2 text-right text-slate-400">
                            {t.debit > 0 ? formatNaira(t.debit) : '-'}
                          </td>
                          <td className="py-2 text-right text-emerald-400">
                            {t.credit > 0 ? formatNaira(t.credit) : '-'}
                          </td>
                          <td className="py-2 text-right font-semibold">
                            {formatNaira(t.reported_balance)}
                          </td>
                          <td className="py-2 text-right">
                            {t.tampered ? (
                              <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[10px] font-bold">
                                BREAK ({formatNaira(t.discrepancy)})
                              </span>
                            ) : (
                              <span className="text-emerald-400 text-[10px]">✓ OK</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  )
}
