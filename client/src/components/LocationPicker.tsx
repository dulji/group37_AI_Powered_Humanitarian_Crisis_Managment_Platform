import React, { useState } from "react";
import {
  MapPin,
  Search,
  Navigation,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { geocodingService } from "../api/geocodingService";
import { useLanguage } from "../context/LanguageContext";

interface LocationPickerProps {
  address: string;
  onAddressChange: (address: string) => void;
  latitude: number;
  longitude: number;
  onCoordinatesChange: (latitude: number, longitude: number) => void;
  label?: string;
  placeholder?: string;
  required?: boolean;
}

export const LocationPicker: React.FC<LocationPickerProps> = ({
  address,
  onAddressChange,
  latitude,
  longitude,
  onCoordinatesChange,
  label,
  placeholder,
  required = false,
}) => {
  const { t } = useLanguage();
  const [lookingUp, setLookingUp] = useState(false);
  const [locatingGps, setLocatingGps] = useState(false);
  const [showManual, setShowManual] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleLookup = async () => {
    const trimmed = address.trim();
    if (!trimmed) {
      setErrorMessage(t("locEnterAddressFirst"));
      return;
    }

    setLookingUp(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const result = await geocodingService.geocode(trimmed);
      onCoordinatesChange(result.latitude, result.longitude);
      setStatusMessage(
        `${t("locResolvedBadge")} (${result.provider}): ${result.latitude.toFixed(4)}, ${result.longitude.toFixed(4)}`
      );
    } catch {
      setErrorMessage(t("locNotFound"));
      setShowManual(true);
    } finally {
      setLookingUp(false);
    }
  };

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setErrorMessage(t("locGpsUnsupported"));
      setShowManual(true);
      return;
    }

    setLocatingGps(true);
    setErrorMessage(null);
    setStatusMessage(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(5));
        const lon = Number(pos.coords.longitude.toFixed(5));
        onCoordinatesChange(lat, lon);
        if (!address.trim()) {
          onAddressChange(`GPS (${lat.toFixed(4)}, ${lon.toFixed(4)})`);
        }
        setStatusMessage(`${t("locResolvedBadge")} (GPS): ${lat.toFixed(4)}, ${lon.toFixed(4)}`);
        setLocatingGps(false);
      },
      () => {
        setErrorMessage(t("locGpsDenied"));
        setShowManual(true);
        setLocatingGps(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <div className="space-y-2.5">
      <div>
        <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
          {label || t("locAddressLabel")} {required ? "*" : ""}
        </label>
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <MapPin className="h-4 w-4 text-accent absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              required={required}
              placeholder={placeholder || t("locAddressPlaceholder")}
              value={address}
              onChange={(e) => {
                onAddressChange(e.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && address.trim()) {
                  e.preventDefault();
                  void handleLookup();
                }
              }}
              className="w-full h-10 bg-surface border border-line-strong rounded-lg pl-9 pr-3 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
            />
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => void handleLookup()}
              disabled={lookingUp || !address.trim()}
              className="h-10 px-3 bg-accent hover:bg-accent-hover text-on-accent text-xs font-semibold rounded-lg shadow-xs flex items-center gap-1.5 transition disabled:opacity-50 cursor-pointer"
            >
              {lookingUp ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Search className="h-3.5 w-3.5" />
              )}
              <span>{lookingUp ? t("locFindingBtn") : t("locFindBtn")}</span>
            </button>

            <button
              type="button"
              onClick={handleUseGps}
              disabled={locatingGps}
              title={t("locUseGpsBtn")}
              className="h-10 px-2.5 bg-surface border border-line-strong hover:bg-surface-subtle text-fg text-xs font-semibold rounded-lg flex items-center gap-1 transition disabled:opacity-50 cursor-pointer"
            >
              {locatingGps ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-accent" />
              ) : (
                <Navigation className="h-3.5 w-3.5 text-accent" />
              )}
              <span className="hidden sm:inline">{t("locUseGpsBtn")}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Status / Coordinates Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        {statusMessage ? (
          <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-mono text-[11px] font-semibold">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            <span>{statusMessage}</span>
          </span>
        ) : (
          <span className="font-mono text-[11px] text-muted">
            GPS: {latitude.toFixed(4)}, {longitude.toFixed(4)}
          </span>
        )}

        <button
          type="button"
          onClick={() => setShowManual((v) => !v)}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted hover:text-fg transition cursor-pointer"
        >
          <span>{t("locManualToggle")}</span>
          {showManual ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
      </div>

      {errorMessage && (
        <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 text-xs flex items-start gap-2">
          <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Collapsible Manual Lat/Lon Fallback */}
      {showManual && (
        <div className="grid grid-cols-2 gap-3 p-3 bg-surface-subtle/60 border border-line rounded-lg">
          <div>
            <label className="block text-[11px] font-bold text-muted uppercase tracking-wider mb-1">
              {t("labelLatitude")}
            </label>
            <input
              type="number"
              step="any"
              value={latitude}
              onChange={(e) => onCoordinatesChange(parseFloat(e.target.value) || 0, longitude)}
              className="w-full h-9 bg-surface border border-line-strong rounded-lg px-2.5 text-xs text-fg font-mono focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-muted uppercase tracking-wider mb-1">
              {t("labelLongitude")}
            </label>
            <input
              type="number"
              step="any"
              value={longitude}
              onChange={(e) => onCoordinatesChange(latitude, parseFloat(e.target.value) || 0)}
              className="w-full h-9 bg-surface border border-line-strong rounded-lg px-2.5 text-xs text-fg font-mono focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
            />
          </div>
        </div>
      )}
    </div>
  );
};
