import { defineFrontComponent } from 'twenty-sdk/define';
import { useState } from 'react';
import {
  IconArrowRight,
  IconBuildingSkyscraper,
  IconFileCheck,
  IconFileText,
  IconMapPin,
  IconTargetArrow,
  IconUsers,
} from 'twenty-ui/icon';

import {
  APP_DISPLAY_NAME,
  MAIN_PAGE_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';
import {
  LAKHI_GREEN,
  LAKHI_GREEN_BORDER,
  LAKHI_GREEN_SOFT,
  LAKHI_INK,
  LAKHI_INK_MUTED,
  LAKHI_PINK,
  LAKHI_PINK_BORDER,
  LAKHI_PINK_SOFT,
} from 'src/constants/brand';
import { LAKHI_LOGO_DATA_URI } from 'src/constants/lakhi-logo-data';

const SHORTCUTS = [
  {
    label: 'People',
    description: 'Leads & clients by locality',
    href: '/objects/people',
    accent: LAKHI_PINK,
    soft: LAKHI_PINK_SOFT,
    border: LAKHI_PINK_BORDER,
    Icon: IconUsers,
  },
  {
    label: 'Opportunities',
    description: 'The pipeline, first call to handover',
    href: '/objects/opportunities',
    accent: LAKHI_GREEN,
    soft: LAKHI_GREEN_SOFT,
    border: LAKHI_GREEN_BORDER,
    Icon: IconTargetArrow,
  },
  {
    label: 'Localities',
    description: 'Communities & their builders',
    href: '/objects/localities',
    accent: LAKHI_PINK,
    soft: LAKHI_PINK_SOFT,
    border: LAKHI_PINK_BORDER,
    Icon: IconMapPin,
  },
  {
    label: 'Site Visits',
    description: 'Measurements & site records',
    href: '/objects/siteVisits',
    accent: LAKHI_GREEN,
    soft: LAKHI_GREEN_SOFT,
    border: LAKHI_GREEN_BORDER,
    Icon: IconBuildingSkyscraper,
  },
  {
    label: 'Quotes',
    description: 'Structured quotations',
    href: '/objects/quotes',
    accent: LAKHI_PINK,
    soft: LAKHI_PINK_SOFT,
    border: LAKHI_PINK_BORDER,
    Icon: IconFileText,
  },
  {
    label: 'Tax Invoices',
    description: 'GST invoices & payments',
    href: '/objects/taxInvoices',
    accent: LAKHI_GREEN,
    soft: LAKHI_GREEN_SOFT,
    border: LAKHI_GREEN_BORDER,
    Icon: IconFileCheck,
  },
] as const;

type Shortcut = (typeof SHORTCUTS)[number];

const ShortcutCard = ({ shortcut }: { shortcut: Shortcut }) => {
  const [hovered, setHovered] = useState(false);
  const { label, description, href, accent, soft, border, Icon } = shortcut;

  return (
    <a
      href={href}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
        width: '280px',
        padding: '16px 18px',
        borderRadius: '14px',
        textDecoration: 'none',
        background: '#FFFFFF',
        border: `1px solid ${hovered ? border : '#ECECEC'}`,
        boxShadow: hovered
          ? '0 8px 20px rgba(40, 40, 40, 0.10)'
          : '0 1px 3px rgba(40, 40, 40, 0.05)',
        transform: hovered ? 'translateY(-2px)' : 'translateY(0)',
        transition: 'transform 0.15s, box-shadow 0.15s, border-color 0.15s',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minWidth: '42px',
          height: '42px',
          borderRadius: '10px',
          background: soft,
        }}
      >
        <Icon color={accent} size="22px" />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, gap: '2px' }}>
        <span style={{ fontSize: '15px', fontWeight: 600, color: LAKHI_INK }}>
          {label}
        </span>
        <span style={{ fontSize: '12px', color: LAKHI_INK_MUTED, lineHeight: 1.4 }}>
          {description}
        </span>
      </div>
      <IconArrowRight color={hovered ? accent : '#C9C9C9'} size="18px" />
    </a>
  );
};

const MainPage = () => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100%',
        fontFamily:
          'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        padding: '48px 40px',
        background:
          'radial-gradient(1200px 600px at 50% -10%, rgba(232, 24, 82, 0.05), transparent 60%), #FFFFFF',
      }}
    >
      {/* Brand lockup — the real logo artwork (exact cube weight + wordmark font) */}
      <img
        src={LAKHI_LOGO_DATA_URI}
        alt="Lakhi — Architects & Interiors"
        style={{ width: '240px', maxWidth: '70%', height: 'auto' }}
      />

      <span
        style={{
          marginTop: '20px',
          fontSize: '14px',
          color: LAKHI_INK_MUTED,
          textAlign: 'center',
          lineHeight: 1.6,
          maxWidth: '440px',
        }}
      >
        Welcome to the {APP_DISPLAY_NAME} — your interiors workflow, from the
        first enquiry to project handover. Jump straight into your work:
      </span>

      {/* Quick-launch grid */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '16px',
          justifyContent: 'center',
          marginTop: '32px',
          maxWidth: '600px',
        }}
      >
        {SHORTCUTS.map((shortcut) => (
          <ShortcutCard key={shortcut.label} shortcut={shortcut} />
        ))}
      </div>

      <span
        style={{
          marginTop: '36px',
          fontSize: '11px',
          color: '#B0B0B0',
          letterSpacing: '0.3px',
        }}
      >
        Lakhi Interiors CRM
      </span>
    </div>
  );
};

export default defineFrontComponent({
  universalIdentifier: MAIN_PAGE_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  name: APP_DISPLAY_NAME,
  description: `${APP_DISPLAY_NAME} branded home page with quick links to key areas`,
  component: MainPage,
});
