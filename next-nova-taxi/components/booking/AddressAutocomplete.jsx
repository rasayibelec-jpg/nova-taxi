"use client";

import { useEffect, useRef, useState } from "react";

const PHOTON_URL = "https://photon.komoot.io/api/";

function formatLabel(p) {
  const street = [p.street, p.housenumber].filter(Boolean).join(" ");
  const city = p.city || p.town || p.village || p.county;
  const place = [p.postcode, city].filter(Boolean).join(" ");
  const parts = [p.name && p.name !== street && p.name !== city ? p.name : null, street, place, p.country];
  return [...new Set(parts.filter(Boolean))].join(", ");
}

export default function AddressAutocomplete({ value, onChange, placeholder, testId }) {
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const typed = useRef(false);
  const inputRef = useRef(null);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  useEffect(() => {
    const q = (value || "").trim();
    if (!typed.current || q.length < 3) {
      setSuggestions([]);
      return;
    }
    const ac = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const url = `${PHOTON_URL}?q=${encodeURIComponent(q)}&limit=6&lang=de&lat=47.05&lon=8.5`;
        const data = await fetch(url, { signal: ac.signal }).then((r) => r.json());
        const labels = (data?.features || []).map((f) => formatLabel(f.properties || {})).filter(Boolean);
        setSuggestions([...new Set(labels)]);
      } catch (e) {
        if (e?.name !== "AbortError") setSuggestions([]);
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      ac.abort();
    };
  }, [value]);

  const select = (label) => {
    typed.current = false;
    onChange(label);
    setOpen(false);
  };

  return (
    <div className="relative">
      <textarea
        ref={inputRef}
        rows={1}
        value={value}
        onChange={(e) => {
          typed.current = true;
          onChange(e.target.value.replace(/\n/g, " "));
          setOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            setOpen(false);
          }
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder={placeholder}
        data-testid={testId}
        className="block w-full resize-none overflow-hidden whitespace-pre-wrap break-words rounded-lg border border-gray-300 bg-white px-4 py-3 text-base leading-snug text-black placeholder:text-gray-500 focus:border-nova-gold focus:outline-none focus:ring-2 focus:ring-nova-gold/30"
        style={{ color: "#000000", backgroundColor: "#FFFFFF" }}
        autoComplete="off"
      />
      {open && suggestions.length > 0 && (
        <ul data-testid={`${testId}-suggestions`} className="absolute z-50 mt-1 w-full rounded-lg border border-gray-200 bg-white shadow-lg max-h-60 overflow-auto">
          {suggestions.map((s, i) => (
            <li
              key={s}
              data-testid={`${testId}-suggestion-${i}`}
              onMouseDown={(e) => {
                e.preventDefault();
                select(s);
              }}
              className="px-3 py-2 text-sm text-black hover:bg-gray-100 cursor-pointer"
            >
              {s}
            </li>
          ))}
          <li className="px-3 py-1 text-[10px] text-gray-400 border-t border-gray-100">
            © OpenStreetMap contributors
          </li>
        </ul>
      )}
    </div>
  );
}
