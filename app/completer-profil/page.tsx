"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Loader2,
  AlertCircle,
  CheckCircle2,
  User,
  Globe2,
  ArrowRight,
  Sparkles,
  ChevronDown,
  Check,
  Search,
} from "lucide-react";
import BrandLogo from "@/components/public/brand-logo";
import { COUNTRIES } from "@/lib/countries";

const DEMO_EMAIL = "utilisateur.demo@afrimakers.com";
const REDIRECT_DELAY_MS = 1200;
const SUBMIT_SIMULATION_MS = 1200;

type Status = "idle" | "loading" | "success" | "error";
type FieldErrors = { username?: string; country?: string };

/* -------------------------------------------------------------------------- */
/*  Sélecteur de pays avec recherche (remplace le <select> natif)              */
/* -------------------------------------------------------------------------- */

const normalize = (value: string) =>
  value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

type CountrySelectProps = {
  id: string;
  value: string;
  onChange: (country: string) => void;
  disabled?: boolean;
  invalid?: boolean;
  describedBy?: string;
};

function CountrySelect({
  id,
  value,
  onChange,
  disabled,
  invalid,
  describedBy,
}: CountrySelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const sorted = useMemo(
    () => [...COUNTRIES].sort((a, b) => a.localeCompare(b, "fr")),
    []
  );

  const options = useMemo(() => {
    const q = normalize(query.trim());
    return q ? sorted.filter((c) => normalize(c).includes(q)) : sorted;
  }, [query, sorted]);

  function openList() {
    setActive(Math.max(0, sorted.indexOf(value)));
    setQuery("");
    setOpen(true);
  }

  function closeList(returnFocus = false) {
    setOpen(false);
    setQuery("");
    if (returnFocus) triggerRef.current?.focus();
  }

  function choose(country: string) {
    onChange(country);
    closeList(true);
  }

  // Fermer au clic à l'extérieur
  useEffect(() => {
    if (!open) return;
    const onMouseDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, [open]);

  // Focus sur la recherche à l'ouverture
  useEffect(() => {
    if (open) searchRef.current?.focus();
  }, [open]);

  // Garder l'option active visible
  useEffect(() => {
    if (!open) return;
    const item = listRef.current?.children[active] as HTMLElement | undefined;
    item?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  function onSearchKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((i) => Math.min(i + 1, options.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (options[active]) choose(options[active]);
    } else if (event.key === "Escape") {
      event.preventDefault();
      closeList(true);
    } else if (event.key === "Tab") {
      closeList();
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        onClick={() => (open ? closeList() : openList())}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-describedby={describedBy}
        className={`flex w-full items-center justify-between gap-3 rounded-xl border bg-white px-4 py-3 text-left text-[15px] outline-none transition focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60 ${
          invalid
            ? "border-red-300 focus:border-red-500 focus:ring-red-500/20"
            : "border-gray-200 focus:border-primary focus:ring-primary/20"
        } ${open ? "border-primary ring-2 ring-primary/20" : ""}`}
      >
        <span className={value ? "text-[#0C111D]" : "text-gray-400"}>
          {value || "Sélectionnez un pays"}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-gray-400 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute z-30 mt-2 w-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl">
          <div className="flex items-center gap-2 border-b border-gray-100 px-3.5 py-2.5">
            <Search className="h-4 w-4 shrink-0 text-gray-400" />
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              onKeyDown={onSearchKeyDown}
              placeholder="Rechercher un pays…"
              aria-label="Rechercher un pays"
              className="w-full bg-transparent text-sm text-[#0C111D] outline-none placeholder:text-gray-400"
            />
          </div>

          <ul
            ref={listRef}
            role="listbox"
            aria-label="Pays"
            className="max-h-60 overflow-y-auto py-1"
          >
            {options.map((country, i) => (
              <li
                key={country}
                role="option"
                aria-selected={country === value}
                onMouseEnter={() => setActive(i)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(country)}
                className={`flex cursor-pointer items-center justify-between px-3.5 py-2.5 text-sm ${
                  i === active ? "bg-gray-50" : ""
                } ${country === value ? "font-semibold text-primary" : "text-[#0C111D]"}`}
              >
                {country}
                {country === value && <Check className="h-4 w-4" />}
              </li>
            ))}
            {options.length === 0 && (
              <li className="px-3.5 py-6 text-center text-sm text-gray-400">
                Aucun pays trouvé
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Carte de l'Afrique : silhouette simplifiée + villes de la communauté       */
/* -------------------------------------------------------------------------- */

const AFRICA_PATH =
  "M104.8 17.6 L136 23.2 L176 9.6 L232 6.4 L240 36.0 L272 45.6 L312 41.6 L296 60.0 L352 50.4 L408 54.4 L412.0 64 L416 84.0 L436.0 116.0 L449.6 152 L460.0 176 L472 184 L497.6 204.0 L504 220.0 L560 209.6 L560 220.8 L540.0 264 L516.0 288 L484.0 318.4 L472 328 L464 356.0 L476.0 388.0 L476.0 424 L448 448 L432 464 L436.0 496 L414.4 512 L414.4 532.0 L392 556.0 L368 572.0 L328 577.6 L300.0 577.6 L294.4 560 L272 520 L268.0 484.0 L246.4 444.0 L262.4 400 L250.4 352 L224 312 L228.0 273.6 L200 269.6 L184 253.6 L160 256 L136 265.6 L92.0 268.8 L56 246.4 L44.0 228.0 L18.4 205.6 L12.0 186.4 L20.0 148.0 L16 136 L36.0 96 L56 76.0 L73.6 56 L84.0 36.0 L100.0 28.0 Z";
const MADAGASCAR_PATH =
  "M500.0 488 L508.0 504 L528 504 L540.0 480 L554.4 432 L546.4 401.6 L532.0 416 L508.0 436.0 Z";

const CITIES = [
  { name: "Dakar", x: 12.8, y: 186.4 },
  { name: "Casablanca", x: 91.2, y: 35.2 },
  { name: "Cairo", x: 401.6, y: 64.0 },
  { name: "Abidjan", x: 120.0, y: 261.6 },
  { name: "Lagos", x: 179.2, y: 252.0 },
  { name: "Yaoundé", x: 244.0, y: 272.8 },
  { name: "Addis-Abeba", x: 461.6, y: 232.0 },
  { name: "Nairobi", x: 446.4, y: 314.4 },
  { name: "Kigali", x: 392.8, y: 319.2 },
  { name: "Dar es Salaam", x: 466.4, y: 358.4 },
  { name: "Johannesburg", x: 376.0, y: 513.6 },
];

function AfricaMap() {
  return (
    <svg
      viewBox="0 0 568 588"
      role="img"
      aria-label="Carte de l'Afrique avec les villes de la communauté AfriMakers"
      className="h-full max-h-[520px] w-auto"
    >
      <defs>
        <linearGradient id="africa-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.04" />
        </linearGradient>
      </defs>

      {/* Continent */}
      <g
        fill="url(#africa-fill)"
        stroke="rgba(255,255,255,0.35)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      >
        <path d={AFRICA_PATH} />
        <path d={MADAGASCAR_PATH} />
      </g>

      {/* Villes : point + onde qui pulse */}
      {CITIES.map((city, i) => (
        <g key={city.name}>
          <circle cx={city.x} cy={city.y} r="4" className="fill-primary" opacity="0.5">
            <animate
              attributeName="r"
              values="4;20"
              dur="2.8s"
              begin={`${(i * 0.35).toFixed(2)}s`}
              repeatCount="indefinite"
            />
            <animate
              attributeName="opacity"
              values="0.55;0"
              dur="2.8s"
              begin={`${(i * 0.35).toFixed(2)}s`}
              repeatCount="indefinite"
            />
          </circle>
          <circle cx={city.x} cy={city.y} r="4.5" className="fill-primary" />
          <circle cx={city.x} cy={city.y} r="1.8" fill="white" />
        </g>
      ))}
    </svg>
  );
}

export default function CompleterProfilPage() {
  const [currentYear, setCurrentYear] = useState<number | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setCurrentYear(new Date().getFullYear());
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const router = useRouter();

  const [username, setUsername] = useState("");
  const [publicName, setPublicName] = useState("");
  const [country, setCountry] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [errorMessage, setErrorMessage] = useState("");

  const disabled = status === "loading" || status === "success";
  const usernameLength = username.trim().length;

  function validate(): boolean {
    const next: FieldErrors = {};
    const trimmed = username.trim();

    if (!trimmed) next.username = "Le nom d'utilisateur est obligatoire.";
    else if (trimmed.length < 3) next.username = "Au moins 3 caractères requis.";
    else if (trimmed.length > 30) next.username = "30 caractères maximum.";
    else if (!/^[a-zA-Z0-9_.]+$/.test(trimmed))
      next.username = "Lettres, chiffres, points et underscores uniquement.";

    if (!country) next.country = "Veuillez sélectionner un pays.";

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!validate()) return;

    setStatus("loading");
    setErrorMessage("");

    try {
      await new Promise((r) => setTimeout(r, SUBMIT_SIMULATION_MS));
      setStatus("success");
      setTimeout(() => router.push("/"), REDIRECT_DELAY_MS);
    } catch (err) {
      setStatus("error");
      setErrorMessage(
        err instanceof Error ? err.message : "Une erreur est survenue. Réessayez."
      );
    }
  }

  return (
    <div className="flex min-h-screen">
      {/* ============================================== */}
      {/* COLONNE GAUCHE — FORMULAIRE                    */}
      {/* ============================================== */}
      <div className="flex w-full flex-col justify-between bg-white px-6 py-8 lg:w-1/2 lg:px-16 xl:px-24">
        {/* Logo en haut */}
        <div>
          <BrandLogo iconSize={40} priority useWordmarkFont />
        </div>

        {/* Formulaire centré verticalement */}
        <div className="mx-auto w-full max-w-md py-10">
          <div className="mb-8">
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-[#0C111D]">
              Finalisons votre profil
            </h1>
            <p className="mt-2 text-[15px] leading-6 text-gray-500">
              Dernière étape avant de rejoindre la communauté AfriMakers.
            </p>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-semibold text-[#0C111D]"
              >
                E-mail
              </label>
              <input
                id="email"
                type="email"
                value={DEMO_EMAIL}
                readOnly
                aria-readonly="true"
                className="w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-[15px] text-gray-500 outline-none"
              />
            </div>

            {/* Username */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="username"
                  className="flex items-center gap-1.5 text-sm font-semibold text-[#0C111D]"
                >
                  <User className="h-3.5 w-3.5 text-gray-400" />
                  Nom d&apos;utilisateur
                  <span className="text-primary">*</span>
                </label>
                <span
                  className={`text-xs ${
                    usernameLength > 30 ? "text-red-500" : "text-gray-400"
                  }`}
                >
                  {usernameLength}/30
                </span>
              </div>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (errors.username)
                    setErrors((p) => ({ ...p, username: undefined }));
                }}
                disabled={disabled}
                placeholder="ex. afrimaker_237"
                autoComplete="username"
                autoFocus
                aria-invalid={!!errors.username}
                aria-describedby={errors.username ? "username-error" : undefined}
                className={`w-full rounded-xl border px-4 py-3 text-[15px] text-[#0C111D] outline-none transition focus:ring-2 disabled:opacity-60 ${
                  errors.username
                    ? "border-red-300 focus:border-red-500 focus:ring-red-500/20"
                    : "border-gray-200 focus:border-primary focus:ring-primary/20"
                }`}
              />
              {errors.username ? (
                <p
                  id="username-error"
                  role="alert"
                  className="mt-1.5 flex items-center gap-1 text-xs text-red-600"
                >
                  <AlertCircle className="h-3 w-3" />
                  {errors.username}
                </p>
              ) : (
                <p className="mt-1.5 text-xs text-gray-400">
                  Visible publiquement. 3 à 30 caractères.
                </p>
              )}
            </div>

            {/* Public Name */}
            <div>
              <label
                htmlFor="publicName"
                className="mb-1.5 block text-sm font-semibold text-[#0C111D]"
              >
                Nom public{" "}
                <span className="font-normal text-gray-400">(facultatif)</span>
              </label>
              <input
                id="publicName"
                type="text"
                value={publicName}
                onChange={(e) => setPublicName(e.target.value)}
                disabled={disabled}
                placeholder="Votre nom affiché"
                autoComplete="name"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-[15px] text-[#0C111D] outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
              />
              <p className="mt-1.5 text-xs text-gray-400">
                Si laissé vide, votre nom d&apos;utilisateur sera affiché.
              </p>
            </div>

            {/* Pays */}
            <div>
              <label
                htmlFor="country"
                className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-[#0C111D]"
              >
                <Globe2 className="h-3.5 w-3.5 text-gray-400" />
                Pays
                <span className="text-primary">*</span>
              </label>
              <CountrySelect
                id="country"
                value={country}
                onChange={(c) => {
                  setCountry(c);
                  if (errors.country)
                    setErrors((p) => ({ ...p, country: undefined }));
                }}
                disabled={disabled}
                invalid={!!errors.country}
                describedBy={errors.country ? "country-error" : undefined}
              />
              {errors.country && (
                <p
                  id="country-error"
                  role="alert"
                  className="mt-1.5 flex items-center gap-1 text-xs text-red-600"
                >
                  <AlertCircle className="h-3 w-3" />
                  {errors.country}
                </p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={disabled}
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-[15px] font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {status === "loading" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Création en cours...
                </>
              ) : status === "success" ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Compte créé !
                </>
              ) : (
                <>
                  Créer mon compte
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </button>

            <p className="text-center text-xs text-gray-500">
              En créant un compte, vous acceptez nos{" "}
              <Link href="/cgu" className="font-medium text-primary hover:underline">
                CGU
              </Link>{" "}
              et notre{" "}
              <Link
                href="/confidentialite"
                className="font-medium text-primary hover:underline"
              >
                politique de confidentialité
              </Link>
              .
            </p>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            Déjà un compte ?{" "}
            <Link href="/login" className="font-semibold text-primary hover:underline">
              Se connecter
            </Link>
          </p>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-gray-400">
          © {currentYear ?? ""} AfriMakers — Bâtir la tech africaine de demain.
        </p>
      </div>

      {/* ============================================== */}
      {/* COLONNE DROITE — MESSAGE INSPIRANT             */}
      {/* ============================================== */}
      <aside className="relative hidden overflow-hidden bg-[#0C111D] lg:flex lg:w-1/2">
        {/* Lueurs décoratives */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 -right-40 h-[500px] w-[500px] rounded-full bg-primary/30 blur-[120px]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-40 -left-40 h-[500px] w-[500px] rounded-full bg-orange-500/20 blur-[120px]"
        />

        {/* Grille subtile en fond */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        <div className="relative z-10 flex w-full flex-col p-12 xl:p-16">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/80 backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Rejoignez le mouvement
          </span>

          <h2 className="mt-6 max-w-lg text-4xl font-extrabold leading-[1.1] tracking-tight text-white xl:text-5xl">
            Bâtissez la tech{" "}
            <span className="bg-gradient-to-r from-primary to-orange-400 bg-clip-text text-transparent">
              africaine
            </span>{" "}
            de demain.
          </h2>

          {/* Carte de l'Afrique */}
          <div className="relative my-6 flex min-h-0 flex-1 items-center justify-center">
            <div
              aria-hidden
              className="absolute h-72 w-72 rounded-full bg-primary/20 blur-[90px]"
            />
            <div className="relative h-full">
              <AfricaMap />
            </div>
          </div>

          <p className="max-w-md text-sm leading-6 text-white/60">
            Des créateurs d&apos;Abidjan à Nairobi, de Dakar à Johannesburg :
            votre projet a sa place ici.
          </p>
        </div>
      </aside>

      {/* ============================================== */}
      {/* OVERLAY SUCCÈS                                 */}
      {/* ============================================== */}
      {status === "success" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
              <CheckCircle2 className="h-8 w-8 text-green-600" />
            </div>
            <p className="text-lg font-semibold text-gray-900">
              Bienvenue dans la communauté&nbsp;!
            </p>
            <p className="text-sm text-gray-500">Redirection en cours...</p>
          </div>
        </div>
      )}
    </div>
  );
}