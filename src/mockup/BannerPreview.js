'use client';

import { Row, Spinner } from '@once-ui-system/core';
import { certifications, counters, mockProfile, superbadges } from './data';

// CSS approximation of the generated banner (1584×396). It stands in for the canvas renderer
// so the mockup can react to options instantly. Sizes use cqw so it scales with its container;
// colours here are the user's banner choices, not UI tokens.
const align = { left: 'flex-start', center: 'center', right: 'flex-end' };

const Counter = ({ label, value, o }) => (
  <div style={{ display: 'flex', fontSize: '1.05cqw', fontWeight: 600, borderRadius: '0.3cqw', overflow: 'hidden' }}>
    <span style={{ background: o.badgeLabelColor, color: '#fff', padding: '0.25cqw 0.6cqw' }}>{label}</span>
    <span style={{ background: o.badgeMessageColor, color: '#fff', padding: '0.25cqw 0.6cqw' }}>
      {value.toLocaleString('en-US')}
    </span>
  </div>
);

export function BannerPreview({ options: o, loading = false, ...flex }) {
  const background =
    o.backgroundKind === 'color'
      ? o.backgroundColor
      : o.backgroundKind === 'library'
        ? `center / cover no-repeat url(${o.backgroundLibrary})`
        : `linear-gradient(120deg, ${o.backgroundColor}, #1b5f9e)`;

  let certs = certifications.filter(
    (c) =>
      (c.kind === 'salesforce' ? o.displaySalesforceCertifications : o.displayAccreditedProfessionalCertifications) &&
      (!c.expired || o.includeExpiredCertifications) &&
      (!c.retired || o.includeRetiredCertifications)
  );
  if (o.certificationSortOrder === 'ascendant') certs = [...certs].reverse();
  if (o.limitCertifications) certs = certs.slice(0, o.lastXCertifications || 0);

  const badges = o.displaySuperbadges
    ? o.limitSuperbadges
      ? superbadges.slice(0, o.lastXSuperbadges || 0)
      : superbadges
    : [];
  const shownCounters = counters.filter((c) => o.selectedCounters.includes(c.id));

  return (
    <Row
      fillWidth
      radius='l'
      border
      overflow='hidden'
      aspectRatio='4 / 1'
      style={{ containerType: 'inline-size', background }}
      {...flex}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '1.2cqw 1.6cqw',
          color: o.textColor,
          opacity: loading ? 0.35 : 1,
          transition: 'opacity 200ms',
        }}
      >
        <div style={{ display: 'flex', gap: '1.4cqw', alignItems: 'flex-start' }}>
          {o.displayRankLogo && (
            <div
              style={{
                width: '8cqw',
                height: '8cqw',
                flexShrink: 0,
                borderRadius: '50%',
                background: 'radial-gradient(circle at 30% 30%, #ffd86b, #c98a00)',
                border: '0.35cqw solid #fff',
                display: 'grid',
                placeItems: 'center',
                fontSize: '1cqw',
                fontWeight: 700,
                color: '#5a3b00',
                textAlign: 'center',
                lineHeight: 1.1,
              }}
            >
              ALL STAR
              <br />
              RANGER
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5cqw' }}>
            <span style={{ fontSize: '1.5cqw', fontWeight: 700 }}>{o.username || mockProfile.username}</span>
            {shownCounters.map((c) => (
              <Counter key={c.id} label={c.label} value={c.value} o={o} />
            ))}
          </div>
          <div style={{ display: 'flex', gap: '0.5cqw', flexWrap: 'wrap', maxWidth: '16cqw' }}>
            {o.displayAgentblazerRank &&
              (o.agentblazerRankDisplay === 'all' ? ['Champion', 'Innovator', 'Legend'] : ['Legend']).map((r) => (
                <span
                  key={r}
                  style={{
                    fontSize: '0.9cqw',
                    fontWeight: 700,
                    color: '#fff',
                    background: 'linear-gradient(135deg, #7526e3, #1ab9ff)',
                    padding: '0.3cqw 0.8cqw',
                    borderRadius: '2cqw',
                  }}
                >
                  Agentblazer {r}
                </span>
              ))}
            {o.displaySfdxHardisBadge && (
              <span
                style={{
                  fontSize: '0.9cqw',
                  fontWeight: 700,
                  color: '#fff',
                  background: '#181818',
                  padding: '0.3cqw 0.8cqw',
                  borderRadius: '2cqw',
                }}
              >
                sfdx-hardis
              </span>
            )}
          </div>
          <div
            style={{
              flex: 1,
              display: 'flex',
              gap: '0.6cqw',
              justifyContent: align[o.superbadgeAlignment],
              flexWrap: 'wrap',
            }}
          >
            {badges.map((b) => (
              <div
                key={b}
                style={{
                  width: '5cqw',
                  height: '5.6cqw',
                  clipPath: 'polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%)',
                  background: 'linear-gradient(160deg, #1b5f9e, #0b2f55)',
                  color: '#fff',
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: '0.95cqw',
                  fontWeight: 700,
                }}
              >
                {b}
              </div>
            ))}
            {o.displayStamps &&
              o.selectedStampCategories.map((s) => (
                <div
                  key={s}
                  style={{
                    width: '5cqw',
                    height: '5cqw',
                    borderRadius: '50%',
                    border: '0.25cqw dashed #fff',
                    background: 'rgba(0,0,0,0.35)',
                    color: '#fff',
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: '0.7cqw',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                  }}
                >
                  {s.slice(0, 5)}
                </div>
              ))}
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.7cqw', justifyContent: align[o.certificationAlignment] }}>
          {certs.map((c, i) => (
            <div
              key={`${c.code}-${i}`}
              style={{
                width: '6.4cqw',
                height: '6.4cqw',
                borderRadius: '0.8cqw',
                background: '#fff',
                borderBottom: `0.7cqw solid ${c.color}`,
                color: c.color,
                display: 'grid',
                placeItems: 'center',
                fontSize: '1.3cqw',
                fontWeight: 800,
                filter: c.expired ? 'grayscale(1)' : undefined,
                opacity: c.retired ? 0.5 : 1,
              }}
            >
              {c.code}
            </div>
          ))}
        </div>
      </div>
      {loading && (
        <Row position='absolute' top='0' left='0' fill center>
          <Spinner size='l' />
        </Row>
      )}
    </Row>
  );
}
