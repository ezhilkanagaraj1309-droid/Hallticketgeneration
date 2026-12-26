import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Loader2,
  PlusCircle,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  Wand2
} from 'lucide-react';
import {
  addSingleSeat,
  deleteSeatById,
  fetchAllSeats,
  generateSeatsRange,
  uploadSeatsCsv
} from '../api/seatApi';

const SAMPLE_CSV_CONTENT = [
  'registerNumber,subjectCode,examDate,hallNumber,floor,seatNumber',
  '721423205001,CS3401,2026-12-20,LH-201,2nd Floor,A-01',
  '721423205002,CS3401,2026-12-20,LH-201,2nd Floor,A-02',
  '721423205003,CS3401,2026-12-20,LH-201,2nd Floor,A-03',
  '721423205004,CS3402,2026-12-22,LH-305,3rd Floor,B-12'
].join('\n');

const INITIAL_RANGE_FORM = {
  startRegNo: '',
  endRegNo: '',
  subjectCode: '',
  examDate: '',
  hallNumber: '',
  floor: '',
  seatPrefix: 'A-',
  startSeatNumber: '1'
};

const INITIAL_SINGLE_FORM = {
  registerNumber: '',
  subjectCode: '',
  examDate: '',
  hallNumber: '',
  floor: '',
  seatNumber: ''
};

export default function AdminPanel() {
  const [seats, setSeats] = useState([]);
  const [loadingTable, setLoadingTable] = useState(true);
  const [tableSearch, setTableSearch] = useState('');

  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadingCsv, setUploadingCsv] = useState(false);
  const fileInputRef = useRef(null);

  const [rangeForm, setRangeForm] = useState(INITIAL_RANGE_FORM);
  const [generatingRange, setGeneratingRange] = useState(false);

  const [singleForm, setSingleForm] = useState(INITIAL_SINGLE_FORM);
  const [addingSingle, setAddingSingle] = useState(false);

  const [deletingId, setDeletingId] = useState(null);
  const [statusMessage, setStatusMessage] = useState(null); // { type: 'success' | 'error', text: string }

  useEffect(() => {
    loadSeats();
  }, []);

  async function loadSeats() {
    setLoadingTable(true);
    try {
      const data = await fetchAllSeats();
      setSeats(Array.isArray(data) ? data : []);
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err.message || 'Failed to load exam seats from backend.'
      });
    } finally {
      setLoadingTable(false);
    }
  }

  function handleDownloadSampleCsv() {
    const blob = new Blob([SAMPLE_CSV_CONTENT], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sample_seats.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  async function handleCsvUpload(event) {
    event.preventDefault();
    if (!selectedFile) {
      setStatusMessage({ type: 'error', text: 'Please select a CSV file first.' });
      return;
    }

    setUploadingCsv(true);
    setStatusMessage(null);
    try {
      const res = await uploadSeatsCsv(selectedFile);
      setStatusMessage({
        type: 'success',
        text: res.message || `Uploaded ${res.uploadedCount} exam seat record(s).`
      });
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      await loadSeats();
    } catch (err) {
      setStatusMessage({ type: 'error', text: err.message || 'CSV upload failed.' });
    } finally {
      setUploadingCsv(false);
    }
  }

  async function handleGenerateRange(event) {
    event.preventDefault();
    setGeneratingRange(true);
    setStatusMessage(null);

    try {
      const payload = {
        ...rangeForm,
        startSeatNumber: rangeForm.startSeatNumber
          ? parseInt(rangeForm.startSeatNumber, 10)
          : 1
      };
      const created = await generateSeatsRange(payload);
      setStatusMessage({
        type: 'success',
        text: `Generated ${created.length} exam seat record(s) for hall ${rangeForm.hallNumber}.`
      });
      setRangeForm(INITIAL_RANGE_FORM);
      await loadSeats();
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err.message || 'Failed to generate seat range.'
      });
    } finally {
      setGeneratingRange(false);
    }
  }

  async function handleAddSingle(event) {
    event.preventDefault();
    setAddingSingle(true);
    setStatusMessage(null);

    try {
      const created = await addSingleSeat(singleForm);
      setStatusMessage({
        type: 'success',
        text: `Added seat ${created.seatNumber} for register number ${created.registerNumber}.`
      });
      setSingleForm(INITIAL_SINGLE_FORM);
      await loadSeats();
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err.message || 'Failed to add seat record.'
      });
    } finally {
      setAddingSingle(false);
    }
  }

  async function handleDelete(id) {
    setDeletingId(id);
    setStatusMessage(null);
    try {
      await deleteSeatById(id);
      setSeats((prev) => prev.filter((item) => item.id !== id));
      setStatusMessage({ type: 'success', text: 'Seat record deleted.' });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err.message || 'Failed to delete seat record.'
      });
    } finally {
      setDeletingId(null);
    }
  }

  const filteredSeats = useMemo(() => {
    const query = tableSearch.trim().toLowerCase();
    if (!query) return seats;
    return seats.filter((seat) =>
      [
        seat.registerNumber,
        seat.subjectCode,
        seat.examDate,
        seat.hallNumber,
        seat.floor,
        seat.seatNumber
      ]
        .filter(Boolean)
        .some((val) => val.toLowerCase().includes(query))
    );
  }, [seats, tableSearch]);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Admin Seating Panel</h2>
          <p className="text-sm text-slate-600">
            Upload seating sheets in bulk, auto-allot register number ranges, or manage individual seats.
          </p>
        </div>
        <button
          type="button"
          onClick={loadSeats}
          disabled={loadingTable}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${loadingTable ? 'animate-spin' : ''}`} />
          Refresh Data
        </button>
      </div>

      {/* Status Feedback Banner */}
      {statusMessage && (
        <div
          className={`flex items-start gap-3 rounded-xl border p-4 text-sm shadow-sm ${
            statusMessage.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-800'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          )}
          <span className="font-medium">{statusMessage.text}</span>
        </div>
      )}

      {/* Top Grid: Bulk CSV Upload + Single Entry Form */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Bulk CSV Upload */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <FileSpreadsheet className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-900">Bulk CSV Upload</h3>
                <p className="text-xs text-slate-500">
                  Columns: registerNumber, subjectCode, examDate, hallNumber, floor, seatNumber
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleDownloadSampleCsv}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              <Download className="h-3.5 w-3.5" />
              Download Sample CSV
            </button>
          </div>

          <form onSubmit={handleCsvUpload} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Select CSV File
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                className="mt-1.5 block w-full cursor-pointer rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 text-sm text-slate-600 file:mr-4 file:cursor-pointer file:rounded-lg file:border-0 file:bg-indigo-600 file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-indigo-700"
              />
            </div>
            <button
              type="submit"
              disabled={uploadingCsv}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-70"
            >
              {uploadingCsv ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  Upload CSV
                </>
              )}
            </button>
          </form>
        </section>

        {/* Single Entry Form */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <PlusCircle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-900">Single Seat Entry</h3>
              <p className="text-xs text-slate-500">
                Manually add or fix an individual student&apos;s exam seat.
              </p>
            </div>
          </div>

          <form onSubmit={handleAddSingle} className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              required
              placeholder="Register Number (e.g. 721423205001)"
              value={singleForm.registerNumber}
              onChange={(e) => setSingleForm({ ...singleForm, registerNumber: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
            />
            <input
              type="text"
              required
              placeholder="Subject Code (e.g. CS3401)"
              value={singleForm.subjectCode}
              onChange={(e) => setSingleForm({ ...singleForm, subjectCode: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
            />
            <input
              type="date"
              required
              aria-label="Exam Date"
              value={singleForm.examDate}
              onChange={(e) => setSingleForm({ ...singleForm, examDate: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
            />
            <input
              type="text"
              required
              placeholder="Hall Number (e.g. LH-201)"
              value={singleForm.hallNumber}
              onChange={(e) => setSingleForm({ ...singleForm, hallNumber: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
            />
            <input
              type="text"
              required
              placeholder="Floor (e.g. 2nd Floor)"
              value={singleForm.floor}
              onChange={(e) => setSingleForm({ ...singleForm, floor: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
            />
            <input
              type="text"
              required
              placeholder="Seat Number (e.g. A-12)"
              value={singleForm.seatNumber}
              onChange={(e) => setSingleForm({ ...singleForm, seatNumber: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
            />
            <button
              type="submit"
              disabled={addingSingle}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-70 sm:col-span-2"
            >
              {addingSingle ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <PlusCircle className="h-4 w-4" />
                  Add Seat Record
                </>
              )}
            </button>
          </form>
        </section>
      </div>

      {/* Generate by Range */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
            <Wand2 className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Generate Seating by Range</h3>
            <p className="text-xs text-slate-500">
              Allot a continuous range of register numbers (e.g. 721423205001 to 721423205030) to a single hall automatically.
            </p>
          </div>
        </div>

        <form onSubmit={handleGenerateRange} className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Start Register No.</label>
            <input
              type="text"
              required
              placeholder="721423205001"
              value={rangeForm.startRegNo}
              onChange={(e) => setRangeForm({ ...rangeForm, startRegNo: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">End Register No.</label>
            <input
              type="text"
              required
              placeholder="721423205030"
              value={rangeForm.endRegNo}
              onChange={(e) => setRangeForm({ ...rangeForm, endRegNo: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Subject Code</label>
            <input
              type="text"
              required
              placeholder="CS3401"
              value={rangeForm.subjectCode}
              onChange={(e) => setRangeForm({ ...rangeForm, subjectCode: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Exam Date</label>
            <input
              type="date"
              required
              value={rangeForm.examDate}
              onChange={(e) => setRangeForm({ ...rangeForm, examDate: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Hall Number</label>
            <input
              type="text"
              required
              placeholder="LH-201"
              value={rangeForm.hallNumber}
              onChange={(e) => setRangeForm({ ...rangeForm, hallNumber: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Floor</label>
            <input
              type="text"
              required
              placeholder="2nd Floor"
              value={rangeForm.floor}
              onChange={(e) => setRangeForm({ ...rangeForm, floor: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Seat Prefix</label>
            <input
              type="text"
              placeholder="A-"
              value={rangeForm.seatPrefix}
              onChange={(e) => setRangeForm({ ...rangeForm, seatPrefix: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Starting Seat No.</label>
            <input
              type="number"
              min="0"
              required
              placeholder="1"
              value={rangeForm.startSeatNumber}
              onChange={(e) => setRangeForm({ ...rangeForm, startSeatNumber: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-4">
            <button
              type="submit"
              disabled={generatingRange}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:opacity-70 sm:w-auto"
            >
              {generatingRange ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating Seats...
                </>
              ) : (
                <>
                  <Wand2 className="h-4 w-4" />
                  Generate &amp; Save Range
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {/* All Records Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">
              All Exam Seat Records{' '}
              <span className="ml-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                {filteredSeats.length}
              </span>
            </h3>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={tableSearch}
              onChange={(e) => setTableSearch(e.target.value)}
              placeholder="Search register no, hall, subject..."
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Register No.</th>
                <th className="px-4 py-3">Subject Code</th>
                <th className="px-4 py-3">Exam Date</th>
                <th className="px-4 py-3">Hall No.</th>
                <th className="px-4 py-3">Floor</th>
                <th className="px-4 py-3">Seat No.</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {loadingTable ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin text-indigo-600" />
                    <p className="mt-2 text-xs">Loading seat records...</p>
                  </td>
                </tr>
              ) : filteredSeats.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-sm text-slate-500">
                    {seats.length === 0
                      ? 'No exam seat records found yet. Upload a CSV, generate a range, or add a single entry above.'
                      : 'No records match your search filter.'}
                  </td>
                </tr>
              ) : (
                filteredSeats.map((seat) => (
                  <tr key={seat.id} className="hover:bg-slate-50/80">
                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-900">
                      {seat.registerNumber}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                      {seat.subjectCode}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                      {seat.examDate}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-medium text-indigo-700">
                      {seat.hallNumber}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                      {seat.floor}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className="inline-flex rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                        {seat.seatNumber}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(seat.id)}
                        disabled={deletingId === seat.id}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                      >
                        {deletingId === seat.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
