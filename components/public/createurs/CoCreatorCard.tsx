"use client";

type Props = { handle: string };

export function CoCreatorCard({ handle }: Props) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 text-sm text-gray-500">
      Co-créateur pour {handle}
    </div>
  );
}
