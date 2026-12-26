import React, { useState } from 'react';
import {
  AlertCircle,
  Armchair,
  BookOpen,
  Building2,
  Calendar,
  Layers,
  Loader2,
  Search,
  Sparkles
} from 'lucide-react';
import { findSeatsByRegisterNumber } from '../api/seatApi';

export default function StudentFinder() {
  const [registerNumber, setRegisterNumber] = useState('');
  const [seats, setSeats] = useState([]);
  const [searchedRegNo, setSearchedRegNo] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSearch(event) {
    event.preventDefault();
    const trimmed = registerNumber.trim();
    if (!trimmed) {
      setError('Please enter your Register Number to search.');
      setHasSearched(false);
      setSeats([]);
      return;
    }

    setLoading(true);
    setError('');
    setHasSearched(false);

    try {
      const results = await findSeatsByRegisterNumber(trimmed);
      setSeats(Array.isArray(results) ? results : []);
      setSearchedRegNo(trimmed);
      setHasSearched(true);
    } catch (err) {
      setError(
        err.message ||
          'Unable to connect to the server. Make sure the Spring Boot backend is running on port 8080.'
      );
      setSeats([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
      {/* Hero & Search Bar */}
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-indigo-700 ring-1 ring-indigo-200">
          Student Quick Lookup
        </span>
        <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Find Your Exam Hall &amp; Seat
        </h2>
        <p className="mt-2 text-sm text-slate-600 sm:text-base">
          Enter your college register number below to view your assigned exam hall, floor, and seat number.
        </p>

        <form
          onSubmit={handleSearch}
          className="mx-auto mt-6 flex max-w-xl flex-col gap-3 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={registerNumber}
              onChange={(e) => setRegisterNumber(e.target.value)}
              placeholder="Enter Register Number"
              aria-label="Enter Register Number"
              className="w-full rounded-xl border border-slate-300 bg-white py-3.5 pl-11 pr-4 text-base font-medium text-slate-900 shadow-sm outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-base font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Searching...
              </>
            ) : (
              <>
                <Search className="h-5 w-5" />
                Find My Seat
              </>
            )}
          </button>
        </form>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
          <p className="mt-3 text-sm font-medium text-slate-600">
            Looking up your exam hall and seat assignment...
          </p>
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-800 shadow-sm">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div className="text-sm">
            <p className="font-semibold">Could not retrieve seat details</p>
            <p className="mt-0.5 text-rose-700">{error}</p>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && hasSearched && seats.length === 0 && (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-slate-900">
            No Exam Seat Found
          </h3>
          <p className="mt-1.5 text-sm text-slate-600">
            We couldn&apos;t find any seating record for register number{' '}
            <span className="font-semibold text-slate-900">{searchedRegNo}</span>.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Please verify your register number or contact the Examination Cell / Admin desk.
          </p>
        </div>
      )}

      {/* Search Results */}
      {!loading && !error && hasSearched && seats.length > 0 && (
        <div className="mt-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
              Seating Details for{' '}
              <span className="text-indigo-700">{searchedRegNo}</span>
            </h3>
            <span className="rounded-full bg-slate-200/80 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
              {seats.length} {seats.length === 1 ? 'Exam' : 'Exams'}
            </span>
          </div>

          <div className="space-y-4">
            {seats.map((seat) => (
              <div
                key={seat.id ?? `${seat.registerNumber}-${seat.subjectCode}-${seat.examDate}`}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="border-b border-slate-100 bg-slate-900 px-5 py-3.5 text-white">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-indigo-300" />
                      <span className="text-xs font-medium uppercase tracking-wider text-slate-300">
                        Subject Code
                      </span>
                      <span className="text-base font-bold tracking-wide text-white">
                        {seat.subjectCode}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-sm font-medium text-slate-200">
                      <Calendar className="h-4 w-4 text-indigo-300" />
                      <span>{seat.examDate}</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 divide-y divide-slate-100 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                  <div className="flex items-center gap-3 p-5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                      <Building2 className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Hall No.
                      </p>
                      <p className="mt-0.5 text-xl font-bold text-slate-900">
                        {seat.hallNumber}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                      <Layers className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Floor
                      </p>
                      <p className="mt-0.5 text-xl font-bold text-slate-900">
                        {seat.floor}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 bg-emerald-50/50 p-5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                      <Armchair className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                        Seat No.
                      </p>
                      <p className="mt-0.5 text-2xl font-extrabold text-emerald-800">
                        {seat.seatNumber}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Fixed Encouragement Banner Immediately Below Search Results */}
          <div className="mt-6 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 p-6 text-center text-white shadow-md">
            <div className="inline-flex items-center justify-center gap-2">
              <Sparkles className="h-5 w-5 text-emerald-100" />
              <h3 className="text-xl font-extrabold tracking-wide sm:text-2xl">
                ALL THE BEST!
              </h3>
              <Sparkles className="h-5 w-5 text-emerald-100" />
            </div>
            <p className="mt-1.5 text-sm font-medium text-emerald-50 sm:text-base">
              Stay calm, trust your preparation, and give it your best shot!
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
