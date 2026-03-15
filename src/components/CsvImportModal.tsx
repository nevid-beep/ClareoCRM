'use client';

import { useState, useRef } from 'react';
import Papa from 'papaparse';

interface CsvImportModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CsvImportModal({ open, onClose, onSuccess }: CsvImportModalProps) {
  const [rows, setRows] = useState<Record<string, string>[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<{ imported: number; skipped: number } | null>(null);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setResult(null);
    setError('');

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const data = results.data as Record<string, string>[];
        if (data.length === 0) {
          setError('CSV-filen \u00E4r tom');
          return;
        }
        setHeaders(Object.keys(data[0]));
        setRows(data);
      },
      error: () => {
        setError('Kunde inte l\u00E4sa CSV-filen');
      },
    });
  }

  async function handleImport() {
    setImporting(true);
    setError('');

    try {
      const res = await fetch('/api/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rows }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Import misslyckades');
        return;
      }

      setResult(data);
      onSuccess();
    } catch {
      setError('N\u00E4tverksfel vid import');
    } finally {
      setImporting(false);
    }
  }

  function handleClose() {
    setRows([]);
    setHeaders([]);
    setResult(null);
    setError('');
    if (fileRef.current) fileRef.current.value = '';
    onClose();
  }

  const previewRows = rows.slice(0, 5);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="w-full max-w-3xl rounded-lg border border-sage/20 bg-oat-white p-6 shadow-lg">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-heading text-lg font-semibold text-graphite">Importera CSV</h2>
          <button onClick={handleClose} className="text-graphite-muted hover:text-graphite">
            {'\u2715'}
          </button>
        </div>

        {result ? (
          <div className="space-y-4">
            <div className="rounded-md bg-sage-50 p-4 text-sage-deep">
              <p className="font-medium">{result.imported} leads importerade</p>
              {result.skipped > 0 && (
                <p className="text-sm">{result.skipped} rader hoppades {'\u00F6'}ver (duplikat org.nr)</p>
              )}
            </div>
            <button
              onClick={handleClose}
              className="rounded-md bg-sage-deep px-4 py-2 text-sm font-medium text-white hover:bg-sage-deep/90"
            >
              St{'\u00E4'}ng
            </button>
          </div>
        ) : (
          <>
            <input
              ref={fileRef}
              type="file"
              accept=".csv"
              onChange={handleFile}
              className="mb-4 block w-full text-sm text-graphite-muted file:mr-4 file:rounded-md file:border-0 file:bg-sage-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-sage-deep hover:file:bg-sage-50/80"
            />

            {error && (
              <div className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</div>
            )}

            {previewRows.length > 0 && (
              <>
                <p className="mb-2 text-sm text-graphite-muted">
                  F{'\u00F6'}rhandsvisning ({Math.min(5, rows.length)} av {rows.length} rader)
                </p>
                <div className="mb-4 overflow-x-auto rounded-md border border-sage/20">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-oat-light">
                      <tr>
                        {headers.map((h) => (
                          <th key={h} className="whitespace-nowrap px-3 py-2 font-medium text-graphite-light">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {previewRows.map((row, i) => (
                        <tr key={i} className="border-t border-sage/10">
                          {headers.map((h) => (
                            <td key={h} className="whitespace-nowrap px-3 py-2 text-graphite">
                              {row[h] || '\u2014'}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={handleImport}
                    disabled={importing}
                    className="rounded-md bg-sage-deep px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-sage-deep/90 disabled:opacity-50"
                  >
                    {importing ? 'Importerar...' : `Importera ${rows.length} leads`}
                  </button>
                  <button
                    onClick={handleClose}
                    className="rounded-md border border-sage/20 px-4 py-2 text-sm font-medium text-graphite-light hover:bg-oat-light"
                  >
                    Avbryt
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
