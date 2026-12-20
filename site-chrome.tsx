import Link from "next/link";
import Image from "next/image";
import { cloudinarySrc } from "@/lib/cloudinary-url";
import type { SiteSettings } from "@/lib/types";

export function Header({ settings, active = "" }: { settings: SiteSettings; active?: string }) {
  const links = [
    ["/", settings.navLabels.home],
    ["/conclave", settings.navLabels.conclave],
    ["/initiatives", settings.navLabels.initiatives],
    ["/updates", settings.navLabels.updates],
  ];
  return (
    <header className="header">
      <div className="wrap header-inner">
        <Link className="brand" href="/" aria-label={settings.brandName}>
          {settings.brandLogoUrl
            ? <Image className="brand-logo" src={cloudinarySrc(settings.brandLogoUrl)} alt={settings.brandLogoAlt} width={420} height={210} priority />
            : <span className="brand-icon" aria-hidden="true">{settings.brandMark}</span>}
        </Link>
        <nav aria-label="Primary navigation">
          {links.map(([href, label]) => (
            <Link key={href} href={href} aria-current={active === href ? "page" : undefined}>{label}</Link>
          ))}
        </nav>
        {settings.headerButtonLabel && <Link className="button button-header" href={settings.headerButtonUrl}>{settings.headerButtonLabel}</Link>}
      </div>
    </header>
  );
}

export function Footer({ settings }: { settings: SiteSettings }) {
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <div>
          <Link className="brand" href="/">
            {settings.brandLogoUrl
              ? <Image className="brand-logo" src={cloudinarySrc(settings.brandLogoUrl)} alt={settings.brandLogoAlt} width={420} height={210} />
              : <span className="brand-icon" aria-hidden="true">{settings.brandMark}</span>}
          </Link>
          {settings.footerText && <p>{settings.footerText}</p>}
        </div>
        <div className="footer-links">
          {settings.footerLinks.map((link) => <a key={link.url} href={link.url}>{link.label}</a>)}
        </div>
      </div>
    </footer>
  );
}
