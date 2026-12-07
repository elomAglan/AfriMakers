import Image from "next/image";
import Link from "next/link";
import { lazyArie } from "@/app/fonts/lazy-arie";

type BrandLogoProps = {
  /** Taille de l'icône en pixels */
  iconSize?: number;
  /** Affiche le texte de la marque à côté de l'icône */
  showWordmark?: boolean;
  /** Rend un lien vers l'accueil */
  href?: string;
  /** Précharge l'image (à utiliser uniquement pour le logo du header) */
  priority?: boolean;
  /**
   * Utilise la police de marque extravagante « Lazy Arie » pour le nom.
   * Réservé au header, au footer et au modal d'authentification.
   */
  useWordmarkFont?: boolean;
  className?: string;
};

/**
 * Logo de la marque AfriMakers : le masque africain + le wordmark.
 * Utilisé dans le header, le footer et le modal d'authentification.
 */
export default function BrandLogo({
  iconSize = 40,
  showWordmark = true,
  href = "/",
  priority = false,
  useWordmarkFont = false,
  className = "",
}: BrandLogoProps) {
  const content = (
    <span className={`flex items-center gap-2.5 ${className}`}>
      <span
        className="flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-surface-muted"
        style={{ width: iconSize, height: iconSize }}
      >
        <Image
          src="/masque-africain.png"
          alt=""
          width={iconSize}
          height={iconSize}
          className="h-full w-full object-contain"
          priority={priority}
        />
      </span>

      {showWordmark && (
        <span
          className={`text-2xl ${
            useWordmarkFont
              ? lazyArie.className
              : "font-display font-extrabold tracking-tight"
          } text-foreground`}
        >
          Afri<span className="text-primary">Makers</span>
        </span>
      )}
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} aria-label="AfriMakers - Accueil">
      {content}
    </Link>
  );
}
