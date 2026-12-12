"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Bookmark, Search } from "lucide-react";
import schools from "@/data/ipeds-directory.json";
import { useApp } from "@/components/providers";
import { Button } from "@/components/ui/button";
import s from "./directory.module.css";

const fields = [
  ["computing", "Computing"],
  ["engineering", "Engineering"],
  ["data", "Data science & analytics"],
] as const;
const states = [...new Set(schools.map((r) => r.state))].sort();
const pageSize = 20;
const normalize = (text: string) =>
  text.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();

export default function Directory({ initialQuery }: { initialQuery: string }) {
  const { state, ready, blocked, update } = useApp();
  const saved = state.directoryBookmarks ?? [];
  const [query, setQuery] = useState(initialQuery);
  const [region, setRegion] = useState("");
  const [subject, setSubject] = useState("");
  const [onlySaved, setOnlySaved] = useState(false);
  const [limit, setLimit] = useState(pageSize);
  const tokens = normalize(query).trim().split(/\s+/);
  const found = schools.filter(
    (r) =>
      (!region || region === r.state) &&
      (!onlySaved || saved.includes(r.id)) &&
      (!subject || fields.some(([key]) => key === subject && r[key] > 0)) &&
      tokens.every((word) =>
        normalize([r.name, r.city, r.state, r.website].join(" ")).includes(
          word,
        ),
      ),
  );
  function bookmark(id: number) {
    update((current) => {
      const ids = current.directoryBookmarks ?? [];
      return {
        ...current,
        directoryBookmarks: ids.includes(id)
          ? ids.filter((n) => n !== id)
          : [...ids, id],
      };
    });
  }
  return (
    <div className={"page-container explore-page " + s.wrap}>
      <Link className={s.back} href="/explore">
        <ArrowLeft size={15} /> Admissions profiles
      </Link>
      <header className="catalogue-heading">
        <div>
          <h1>US degree directory</h1>
          <p>
            {schools.length} additional institutions · Bachelor’s degrees
            awarded in 2023–24, reported to NCES.
          </p>
          <p>
            Check current programs, entry requirements and aid on each
            university’s site. Directory bookmarks stay here.
          </p>
        </div>
      </header>
      <div className={"catalogue-tools " + s.tools}>
        <div className="explore-search">
          <Search size={18} aria-hidden />
          <input
            type="search"
            aria-label="Search directory"
            placeholder="University, city or domain"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(pageSize);
            }}
          />
        </div>
        <select
          aria-label="Field of study"
          value={subject}
          onChange={(e) => {
            setSubject(e.target.value);
            setLimit(pageSize);
          }}
        >
          <option value="">All fields</option>
          {fields.map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
        <select
          aria-label="State or territory"
          value={region}
          onChange={(e) => {
            setRegion(e.target.value);
            setLimit(pageSize);
          }}
        >
          <option value="">All states & territories</option>
          {states.map((code) => (
            <option key={code}>{code}</option>
          ))}
        </select>
        <Button
          variant={onlySaved ? "default" : "outline"}
          disabled={!ready}
          aria-pressed={onlySaved}
          onClick={() => {
            setOnlySaved(!onlySaved);
            setLimit(pageSize);
          }}
        >
          <Bookmark size={16} /> Saved ({saved.length})
        </Button>
      </div>
      <div className={s.count}>
        <span role="status">{found.length} results</span>
        {(query || subject || region || onlySaved) && (
          <button
            onClick={() => {
              setRegion("");
              setSubject("");
              setQuery("");
              setOnlySaved(false);
              setLimit(pageSize);
            }}
          >
            Clear filters
          </button>
        )}
      </div>
      {found.slice(0, limit).map((row) => (
        <article className={s.row} key={row.id}>
          <div>
            <h2>
              <a href={row.website} target="_blank" rel="noreferrer">
                {row.name} <ArrowUpRight size={15} aria-hidden />
              </a>
            </h2>
            <p>
              {row.city}, {row.state} ·{" "}
              <a
                href={"https://nces.ed.gov/collegenavigator/?id=" + row.id}
                target="_blank"
                rel="noreferrer"
              >
                NCES record ↗
              </a>
            </p>
          </div>
          <dl>
            {fields.map(
              ([key, label]) =>
                row[key] > 0 && (
                  <div key={key}>
                    <dt>{label}</dt>
                    <dd>{row[key].toLocaleString("en-US")}</dd>
                  </div>
                ),
            )}
          </dl>
          <button
            aria-pressed={saved.includes(row.id)}
            disabled={!ready || blocked}
            aria-label={"Bookmark " + row.name}
            onClick={() => bookmark(row.id)}
          >
            <Bookmark
              size={19}
              fill={saved.includes(row.id) ? "currentColor" : "none"}
            />
          </button>
        </article>
      ))}
      {found.length > limit && (
        <Button variant="outline" onClick={() => setLimit(limit + pageSize)}>
          Show more universities
        </Button>
      )}
      {!found.length && (
        <p>
          Try another name, remove a filter or check the{" "}
          <Link href="/explore">admissions profiles</Link>.
        </p>
      )}
    </div>
  );
}
