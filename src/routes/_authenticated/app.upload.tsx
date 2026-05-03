import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Upload, FileJson, CheckCircle2 } from "lucide-react";
import { PageHeader, PageShell } from "@/components/page-shell";
import { ingestInvoice } from "@/lib/api";

export const Route = createFileRoute("/_authenticated/app/upload")({
  component: UploadPage,
});

const SAMPLE = `{
  "items": [
    { "product_id": "PASTE-PRODUCT-UUID", "quantity": 2 }
  ]
}`;

function UploadPage() {
  const [text, setText] = useState(SAMPLE);
  const [busy, setBusy] = useState(false);
  const [lastId, setLastId] = useState<string | null>(null);

  const submit = async () => {
    setBusy(true);
    try {
      const json = JSON.parse(text);
      if (!Array.isArray(json.items)) throw new Error("Expected { items: [...] }");
      const id = await ingestInvoice(json);
      setLastId(id);
      toast.success("Invoice ingested · stock updated");
    } catch (e: any) { toast.error(e.message); }
    finally { setBusy(false); }
  };

  const onFile = async (f: File) => {
    const t = await f.text();
    setText(t);
  };

  return (
    <PageShell>
      <PageHeader title="Upload invoice" subtitle="POST a structured invoice JSON. Same atomic path as a sale." />

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <motion.label
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="block p-8 rounded-2xl border-2 border-dashed border-border bg-card text-center cursor-pointer hover:border-accent transition mb-4"
          >
            <input type="file" accept="application/json" className="hidden" onChange={(e) => e.target.files && onFile(e.target.files[0])} />
            <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
            <div className="font-medium">Drop a .json file or click</div>
            <div className="text-xs text-muted-foreground mt-1">Will replace editor below</div>
          </motion.label>

          <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-card">
            <div className="flex items-center gap-2 px-4 py-2 bg-muted text-xs text-muted-foreground border-b border-border">
              <FileJson className="h-3.5 w-3.5" /> invoice.json
            </div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              spellCheck={false}
              className="w-full h-80 p-4 font-mono text-sm bg-card outline-none resize-none"
            />
          </div>

          <button
            onClick={submit}
            disabled={busy}
            className="mt-4 px-6 py-3 rounded-xl bg-foreground text-background font-semibold hover:opacity-90 transition disabled:opacity-50"
          >
            {busy ? "Processing..." : "Ingest invoice"}
          </button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 rounded-2xl bg-gradient-card border border-border shadow-card h-fit"
        >
          <div className="text-sm font-semibold mb-3">Format</div>
          <pre className="text-xs bg-muted p-3 rounded-lg overflow-auto">{`{
  "items": [
    {
      "product_id": "uuid",
      "quantity": 2
    }
  ]
}`}</pre>
          <div className="text-xs text-muted-foreground mt-3 leading-relaxed">
            Backend creates an invoice, deducts stock, and writes a SALE transaction per line — atomically.
            Throws if any product is missing or stock is insufficient.
          </div>
          {lastId && (
            <div className="mt-4 p-3 rounded-lg bg-success/10 text-success-foreground text-xs flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-success" />
              Last invoice: <code className="font-mono">{lastId.slice(0, 8)}…</code>
            </div>
          )}
        </motion.div>
      </div>
    </PageShell>
  );
}
