/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  FileText,
  GraduationCap,
  Info,
  Database,
  CheckCircle2,
  Calendar,
  Compass,
} from 'lucide-react';
import { INITIAL_ROUTES, TRANSPORT_MODES } from '../data/tagumRoutes';
import { TAGUM_LOCATIONS } from '../data/tagumLocations';
import { RouteRecord, TransportKey } from '../types';
import { getVerificationBadgeInfo } from '../utils/fareEngine';

interface AboutViewProps {
  customRoutes: RouteRecord[];
  onAddCustomRoute?: (route: RouteRecord) => void;
}

export const AboutView: React.FC<AboutViewProps> = ({ customRoutes, onAddCustomRoute }) => {
  const [activeSubTab, setActiveSubTab] = useState<'policy' | 'database' | 'rights'>('policy');
  const [dbFilter, setDbFilter] = useState<string>('all');
  const [showAddRouteModal, setShowAddRouteModal] = useState<boolean>(false);

  const allRoutes = [...customRoutes, ...INITIAL_ROUTES];

  const filteredRoutes = allRoutes.filter((r) => {
    if (dbFilter === 'all') return true;
    return r.transportation === dbFilter;
  });

  // New route form state
  const [newOriginId, setNewOriginId] = useState(TAGUM_LOCATIONS[0].id);
  const [newDestId, setNewDestId] = useState(TAGUM_LOCATIONS[1].id);
  const [newTransport, setNewTransport] = useState<TransportKey>('motorcycle');
  const [newRegFare, setNewRegFare] = useState('30');
  const [newStudentFare, setNewStudentFare] = useState('24');
  const [newSource, setNewSource] = useState('Sample Data');
  const [newTimeMin, setNewTimeMin] = useState('10');
  const [newTimeMax, setNewTimeMax] = useState('15');

  const handleCreateRoute = (e: React.FormEvent) => {
    e.preventDefault();
    const origLoc = TAGUM_LOCATIONS.find((l) => l.id === newOriginId);
    const destLoc = TAGUM_LOCATIONS.find((l) => l.id === newDestId);

    if (origLoc && destLoc && onAddCustomRoute) {
      const minT = parseInt(newTimeMin) || 10;
      const maxT = parseInt(newTimeMax) || 15;
      const newRec: RouteRecord = {
        routeId: `TAG-CUST-${Date.now().toString().slice(-4)}`,
        origin: origLoc.name,
        destination: destLoc.name,
        originId: origLoc.id,
        destinationId: destLoc.id,
        transportation: newTransport,
        regularFare: parseFloat(newRegFare) || 30,
        studentFare: parseFloat(newStudentFare) || 24,
        estimatedTimeMin: minT,
        estimatedTimeMax: maxT,
        estimatedTimeString: `${minT}–${maxT} min`,
        verified: false,
        source: newSource.trim() || 'Sample Data',
        lastVerified: new Date().toISOString().split('T')[0],
      };
      onAddCustomRoute(newRec);
      setShowAddRouteModal(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="bg-[#C97A91] text-white p-5 sm:p-6 rounded-3xl shadow-sm space-y-2">
        <div className="inline-flex items-center gap-1.5 bg-white/20 px-3 py-1 rounded-full text-xs font-semibold">
          <ShieldCheck className="w-4 h-4" />
          <span>Informational Guide Only</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
          About Tagum Fare Guide
        </h2>
        <p className="text-sm text-[#FCF8F9] max-w-xl leading-relaxed">
          Tagum Fare Guide helps passengers estimate transportation costs before traveling within Tagum City.
        </p>
      </div>

      {/* Sub-navigation tabs */}
      <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-[#E6D5DA]">
        <button
          type="button"
          onClick={() => setActiveSubTab('policy')}
          className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeSubTab === 'policy'
              ? 'bg-[#C97A91] text-white shadow-xs'
              : 'text-[#756A6F] hover:bg-[#F5E6EB]/50'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Purpose & Notice</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('rights')}
          className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeSubTab === 'rights'
              ? 'bg-[#C97A91] text-white shadow-xs'
              : 'text-[#756A6F] hover:bg-[#F5E6EB]/50'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>Student Rights (RA 11314)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('database')}
          className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeSubTab === 'database'
              ? 'bg-[#C97A91] text-white shadow-xs'
              : 'text-[#756A6F] hover:bg-[#F5E6EB]/50'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>Routes Database ({allRoutes.length})</span>
        </button>
      </div>

      {/* TAB 1: POLICY & LIMITATIONS */}
      {activeSubTab === 'policy' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          {/* Official Purpose */}
          <div className="bg-white p-5 sm:p-6 rounded-3xl border-2 border-[#E6D5DA] space-y-3">
            <h3 className="font-extrabold text-base sm:text-lg text-[#352B2F] flex items-center gap-2">
              <Info className="w-5 h-5 text-[#C97A91]" />
              Informational Purpose
            </h3>
            <div className="p-4 rounded-2xl bg-[#FCF8F9] border border-[#E6D5DA] text-xs sm:text-sm text-[#352B2F] leading-relaxed italic">
              &ldquo;This application is strictly an informational calculator designed to help passengers, especially students, estimate transportation costs within Tagum City, Davao del Norte.&rdquo;
            </div>
            <div className="p-3 bg-[#F5E6EB] border border-[#E6D5DA] rounded-xl text-xs text-[#A95F76] font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#C97A91] shrink-0" />
              <span>SAMPLE DATA — NOT OFFICIAL. Please verify current official fares.</span>
            </div>
          </div>

          {/* Strict Functional Limitations */}
          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-[#E6D5DA] space-y-3">
            <h3 className="font-extrabold text-base text-[#352B2F] flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-[#C97A91]" />
              Important Limitations
            </h3>
            <p className="text-xs text-[#756A6F]">
              This application is NOT an online transportation booking or payment application:
            </p>

            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#756A6F]">
              <li className="p-2.5 rounded-xl bg-[#FCF8F9] border border-[#E6D5DA] flex items-start gap-2">
                <span className="text-[#C97A91] font-bold shrink-0">✕</span>
                <span>NO online payment (no GCash, bank, or card integration)</span>
              </li>
              <li className="p-2.5 rounded-xl bg-[#FCF8F9] border border-[#E6D5DA] flex items-start gap-2">
                <span className="text-[#C97A91] font-bold shrink-0">✕</span>
                <span>NO driver accounts or rider accounts</span>
              </li>
              <li className="p-2.5 rounded-xl bg-[#FCF8F9] border border-[#E6D5DA] flex items-start gap-2">
                <span className="text-[#C97A91] font-bold shrink-0">✕</span>
                <span>NO driver matching, ride booking, or dispatch</span>
              </li>
              <li className="p-2.5 rounded-xl bg-[#FCF8F9] border border-[#E6D5DA] flex items-start gap-2">
                <span className="text-[#C97A91] font-bold shrink-0">✕</span>
                <span>NO driver tracking or in-app messaging</span>
              </li>
              <li className="p-2.5 rounded-xl bg-[#FCF8F9] border border-[#E6D5DA] flex items-start gap-2">
                <span className="text-[#C97A91] font-bold shrink-0">✕</span>
                <span>NO passenger or driver registration</span>
              </li>
              <li className="p-2.5 rounded-xl bg-[#FCF8F9] border border-[#E6D5DA] flex items-start gap-2">
                <span className="text-[#C97A91] font-bold shrink-0">✕</span>
                <span>NO in-app transactions or payment gateways</span>
              </li>
            </ul>

            <div className="pt-2 text-xs font-bold text-[#C97A91] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>The application is strictly an informational calculator.</span>
            </div>
          </div>

          {/* Geographical Restriction Notice */}
          <div className="bg-white p-5 rounded-3xl border border-[#E6D5DA] space-y-2">
            <h4 className="font-extrabold text-sm text-[#352B2F] flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#C97A91]" />
              Tagum City Boundaries Only
            </h4>
            <p className="text-xs text-[#756A6F] leading-relaxed">
              &ldquo;This application currently supports transportation within Tagum City only.&rdquo;
            </p>
          </div>
        </div>
      )}

      {/* TAB 2: STUDENT RIGHTS */}
      {activeSubTab === 'rights' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-[#E6D5DA] space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#F5E6EB] text-[#C97A91] flex items-center justify-center font-bold">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-base sm:text-lg text-[#352B2F]">
                  Republic Act No. 11314
                </h3>
                <p className="text-xs text-[#756A6F]">Student Fare Discount Act</p>
              </div>
            </div>

            <p className="text-xs text-[#756A6F] leading-relaxed">
              Under Republic Act 11314, Filipino students enrolled in elementary, secondary, technical-vocational, or higher education institutions are entitled to a <strong>twenty percent (20%) discount</strong> on domestic land transportation upon presenting a valid school ID or proof of enrollment.
            </p>

            <div className="bg-[#FCF8F9] p-4 rounded-2xl border border-[#E6D5DA] space-y-2 text-xs text-[#756A6F]">
              <p className="font-bold text-[#352B2F]">Key Provisions:</p>
              <ul className="list-disc pl-4 space-y-1">
                <li>Valid all year round, including weekends, semestral breaks, and holidays.</li>
                <li>Applies to public utility transportation across the Philippines.</li>
                <li>Does not apply to post-graduate or doctorate degrees.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ROUTES DATABASE */}
      {activeSubTab === 'database' && (
        <div className="bg-white p-4 sm:p-6 rounded-3xl border border-[#E6D5DA] space-y-4 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-extrabold text-base text-[#352B2F] flex items-center gap-2">
                <Database className="w-4 h-4 text-[#C97A91]" />
                Editable Routes Database (routes.json)
              </h3>
              <p className="text-xs text-[#756A6F]">
                Verified and sample routes connecting Tagum City destinations
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowAddRouteModal(true)}
              className="py-1.5 px-3 bg-[#C97A91] text-white text-xs font-bold rounded-xl hover:bg-[#A95F76] transition-colors self-start sm:self-auto cursor-pointer"
            >
              + Add Route
            </button>
          </div>

          {/* Mode Filters */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setDbFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                dbFilter === 'all'
                  ? 'bg-[#C97A91] text-white'
                  : 'bg-white text-[#756A6F] border border-[#E6D5DA] hover:bg-[#F5E6EB]'
              }`}
            >
              All Modes ({allRoutes.length})
            </button>
            {TRANSPORT_MODES.map((m) => (
              <button
                key={m.key}
                type="button"
                onClick={() => setDbFilter(m.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1 cursor-pointer ${
                  dbFilter === m.key
                    ? 'bg-[#C97A91] text-white'
                    : 'bg-white text-[#756A6F] border border-[#E6D5DA] hover:bg-[#F5E6EB]'
                }`}
              >
                <span>{m.icon}</span>
                <span>{m.label}</span>
              </button>
            ))}
          </div>

          {/* Routes list */}
          <div className="space-y-2.5 max-h-[60vh] overflow-y-auto pr-1">
            {filteredRoutes.map((route) => {
              const badge = getVerificationBadgeInfo(
                route.verified
                  ? 'verified'
                  : route.source?.toLowerCase().includes('survey')
                  ? 'survey'
                  : 'unverified'
              );

              return (
                <div
                  key={route.routeId}
                  className="p-3.5 rounded-2xl bg-[#FCF8F9] border border-[#E6D5DA] text-xs space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-bold text-[#756A6F] bg-white px-1.5 py-0.5 rounded border border-[#E6D5DA]">
                      {route.routeId}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded border ${badge.badgeClass}`}
                    >
                      {badge.icon} {badge.label}
                    </span>
                  </div>

                  <div className="font-bold text-[#352B2F] text-sm">
                    {route.origin} ➔ {route.destination}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[#756A6F] pt-1 border-t border-[#E6D5DA]">
                    <div>
                      <span className="text-[10px] text-[#756A6F] block">Mode:</span>
                      <strong className="text-[#A95F76] capitalize">
                        {route.transportation === 'motorcycle' ? '🏍️ Motorcycle' : '🛺 Tricycle'}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#756A6F] block">Regular Fare:</span>
                      <strong className="text-[#352B2F]">₱{route.regularFare}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#756A6F] block">Student Fare:</span>
                      <strong className="text-[#A95F76]">₱{route.studentFare}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#756A6F] block">Travel Time:</span>
                      <strong className="text-[#352B2F]">{route.estimatedTimeMin}–{route.estimatedTimeMax} min</strong>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#756A6F] pt-1 border-t border-[#E6D5DA]/60">
                    <span>Source: <em>{route.source}</em></span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-[#756A6F]" />
                      Verified: {route.lastVerified}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Add Route Modal Dialog */}
      {showAddRouteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-5 shadow-2xl border border-[#E6D5DA] space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-black text-[#352B2F]">
              Add Tagum City Route
            </h3>
            <p className="text-xs text-[#756A6F]">
              Data will be saved to your device&apos;s local database for immediate use.
            </p>

            <form onSubmit={handleCreateRoute} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#756A6F] mb-1">
                  Origin (Starting Point)
                </label>
                <select
                  value={newOriginId}
                  onChange={(e) => setNewOriginId(e.target.value)}
                  className="w-full p-2.5 bg-[#FCF8F9] border border-[#E6D5DA] text-[#352B2F] rounded-xl text-xs"
                >
                  {TAGUM_LOCATIONS.map((l) => (
                    <option key={l.id} value={l.id}>{l.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#756A6F] mb-1">
                  Destination
                </label>
                <select
                  value={newDestId}
                  onChange={(e) => setNewDestId(e.target.value)}
                  className="w-full p-2.5 bg-[#FCF8F9] border border-[#E6D5DA] text-[#352B2F] rounded-xl text-xs"
                >
                  {TAGUM_LOCATIONS.map((l) => (
                    <option key={l.id} value={l.id}>{l.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#756A6F] mb-1">
                  Transportation Mode
                </label>
                <select
                  value={newTransport}
                  onChange={(e) => setNewTransport(e.target.value as TransportKey)}
                  className="w-full p-2.5 bg-[#FCF8F9] border border-[#E6D5DA] text-[#352B2F] rounded-xl text-xs font-bold"
                >
                  <option value="motorcycle">🏍️ Motorcycle</option>
                  <option value="tricycle">🛺 Tricycle</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-[#756A6F] mb-1">
                    Regular Fare (₱)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={newRegFare}
                    onChange={(e) => setNewRegFare(e.target.value)}
                    className="w-full p-2.5 bg-[#FCF8F9] border border-[#E6D5DA] text-[#352B2F] rounded-xl text-xs font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#756A6F] mb-1">
                    Student Fare (₱)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={newStudentFare}
                    onChange={(e) => setNewStudentFare(e.target.value)}
                    className="w-full p-2.5 bg-[#FCF8F9] border border-[#E6D5DA] text-[#A95F76] rounded-xl text-xs font-bold"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-[#756A6F] mb-1">
                    Min Time (min)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={newTimeMin}
                    onChange={(e) => setNewTimeMin(e.target.value)}
                    className="w-full p-2.5 bg-[#FCF8F9] border border-[#E6D5DA] text-[#352B2F] rounded-xl text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#756A6F] mb-1">
                    Max Time (min)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={newTimeMax}
                    onChange={(e) => setNewTimeMax(e.target.value)}
                    className="w-full p-2.5 bg-[#FCF8F9] border border-[#E6D5DA] text-[#352B2F] rounded-xl text-xs"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#756A6F] mb-1">
                  Verification Source
                </label>
                <input
                  type="text"
                  value={newSource}
                  onChange={(e) => setNewSource(e.target.value)}
                  placeholder="e.g. Field Survey / Commuter Matrix"
                  className="w-full p-2.5 bg-[#FCF8F9] border border-[#E6D5DA] text-[#352B2F] rounded-xl text-xs"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddRouteModal(false)}
                  className="px-4 py-2 text-xs font-bold text-[#756A6F] hover:bg-[#F5E6EB] rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-[#C97A91] text-white hover:bg-[#A95F76] rounded-xl cursor-pointer"
                >
                  Add to Database
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
