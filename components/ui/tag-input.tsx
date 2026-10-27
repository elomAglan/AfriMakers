"use client";

import { useState } from "react";
import { X, Plus } from "lucide-react";

type Props = {
  value: string[];
  onChange: (tags: string[]) => void;
  max?: number;
};

export function TagInput({ value, onChange, max = 10 }: Props) {
  const [input, setInput] = useState("");

  function add() {
    const trimmed = input.trim();
    if (!trimmed) return;
    if (value.includes(trimmed)) return;
    if (value.length >= max) return;
    onChange([...value, trimmed]);
    setInput("");
  }

  function remove(tag: string) {
    onChange(value.filter((t) => t !== tag));
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5">
        {value.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-700"
          >
            {tag}
            <button
              type="button"
              onClick={() => remove(tag)}
              aria-label={`Retirer ${tag}`}
              className="text-gray-400 hover:text-red-500"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              add();
            }
          }}
          placeholder="Ajouter une compétence (Entrée)"
          disabled={value.length >= max}
          className="flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
        />
        <button
          type="button"
          onClick={add}
          disabled={!input.trim() || value.length >= max}
          className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white hover:bg-primary-hover disabled:opacity-40"
        >
          <Plus className="h-3.5 w-3.5" />
          Ajouter
        </button>
      </div>
      <p className="text-xs text-gray-400">
        {value.length}/{max} compétences
      </p>
    </div>
  );
}