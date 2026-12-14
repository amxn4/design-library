import clsx from "clsx";
import Card from "./link-card-utils/card";
import IconBlock from "./link-card-utils/icon-block";
import Icon from "./link-card-utils/icon";
import { useImageStatus } from "./link-card-utils/use-image-status";
import styles from "./link-card-utils/link-card.module.css";

export type LinkCardLinkProps =
  { to: string; href?: never } | { href: string; to?: never };

export type LinkCardProps = LinkCardLinkProps & {
  title: string;
  description?: string;
  image?: string;
  fallbackIcon?: string;
  /** 'icon' = small centered glyph (e.g. favicon); 'avatar' = fills the block (e.g. profile photo). */
  imageVariant?: "icon" | "avatar";
};

const ICON_BOX_SIZE = 48;
const FALLBACK_ICON_SIZE = 24;

export default function LinkCard({
  title,
  description,
  image,
  fallbackIcon,
  imageVariant = "icon",
  ...linkProps
}: LinkCardProps) {
  const { imgRef, status, onLoad, onError } = useImageStatus(image);
  const shouldLoadImage = !!image && status !== "error";
  const imageLoaded = status === "loaded";

  return (
    <Card
      {...linkProps}
      className={styles.linkCard}
      wrapperClassName={styles.linkCardWrap}
      title={title}
    >
      <IconBlock
        variant="muted"
        size={ICON_BOX_SIZE}
        className={styles.imageBlock}
      >
        {fallbackIcon && (
          <Icon
            icon={fallbackIcon}
            width={FALLBACK_ICON_SIZE}
            height={FALLBACK_ICON_SIZE}
            className={
              imageLoaded ? styles.fallbackIconHidden : styles.fallbackIcon
            }
            aria-hidden="true"
          />
        )}
        {shouldLoadImage && (
          <img
            ref={imgRef}
            src={image}
            alt={title}
            className={clsx(
              imageVariant === "avatar" ? styles.imageAvatar : styles.image,
              imageLoaded ? styles.imageLoaded : styles.imageLoading,
            )}
            loading="lazy"
            decoding="async"
            onLoad={onLoad}
            onError={onError}
          />
        )}
      </IconBlock>
      <div className={styles.body}>
        <h3 className={styles.title}>{title}</h3>
        {description && <p className={styles.description}>{description}</p>}
      </div>
    </Card>
  );
}
