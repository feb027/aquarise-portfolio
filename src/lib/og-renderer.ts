import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

export interface OgCardPayload {
  eyebrow: string;
  title: string;
  description: string;
  accent: string;
  tags: string[];
  footerRight: string;
}

type SatoriFont = {
  name: string;
  data: Buffer;
  weight: 400 | 500 | 700;
  style: 'normal';
};

let cachedFonts: SatoriFont[] | null = null;

function loadFonts(): SatoriFont[] {
  if (cachedFonts) return cachedFonts;
  const root = process.cwd();
  const sans500 = readFileSync(
    join(root, 'node_modules/@fontsource/instrument-sans/files/instrument-sans-latin-500-normal.woff')
  );
  const sans700 = readFileSync(
    join(root, 'node_modules/@fontsource/instrument-sans/files/instrument-sans-latin-700-normal.woff')
  );
  const mono400 = readFileSync(
    join(root, 'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff')
  );
  const mono500 = readFileSync(
    join(root, 'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff')
  );

  cachedFonts = [
    { name: 'Instrument Sans', data: sans500, weight: 500, style: 'normal' },
    { name: 'Instrument Sans', data: sans700, weight: 700, style: 'normal' },
    { name: 'JetBrains Mono', data: mono400, weight: 400, style: 'normal' },
    { name: 'JetBrains Mono', data: mono500, weight: 500, style: 'normal' },
  ];
  return cachedFonts;
}

function truncateText(text: string, maxLen: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

export async function renderOgPng(payload: OgCardPayload): Promise<Uint8Array> {
  const titleText = truncateText(payload.title, 72);
  const descText = truncateText(payload.description, 150);
  const titleFontSize = titleText.length > 36 ? 52 : titleText.length > 24 ? 58 : 66;
  const visibleTags = payload.tags.slice(0, 4);

  const tree = {
    type: 'div',
    props: {
      style: {
        width: '1200px',
        height: '630px',
        display: 'flex',
        backgroundColor: '#131417',
        color: '#F4F4F2',
        fontFamily: 'Instrument Sans',
        position: 'relative',
        overflow: 'hidden',
      },
      children: [
        // Subtle top-right accent radial glow (clean, single accent, no neon rainbow)
        {
          type: 'div',
          props: {
            style: {
              position: 'absolute',
              top: '-180px',
              right: '-140px',
              width: '560px',
              height: '560px',
              borderRadius: '9999px',
              background: `radial-gradient(circle, ${payload.accent}24 0%, rgba(19,20,23,0) 70%)`,
              display: 'flex',
            },
          },
        },
        // Outer subtle architectural frame (exact 20px inset inside 1200x630)
        {
          type: 'div',
          props: {
            style: {
              position: 'absolute',
              top: '20px',
              left: '20px',
              width: '1160px',
              height: '590px',
              border: '1px solid rgba(255,255,255,0.09)',
              borderRadius: '20px',
              display: 'flex',
            },
          },
        },
        // Explicit 1072x522 inner flex column so Satori content-box never overflows 1200x630
        {
          type: 'div',
          props: {
            style: {
              position: 'absolute',
              top: '54px',
              left: '64px',
              width: '1072px',
              height: '522px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            },
            children: [
              // Top Masthead Row
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%',
            },
            children: [
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                  },
                  children: [
                    {
                      type: 'div',
                      props: {
                        style: {
                          width: '12px',
                          height: '12px',
                          borderRadius: '9999px',
                          backgroundColor: payload.accent,
                          display: 'flex',
                        },
                      },
                    },
                    {
                      type: 'div',
                      props: {
                        style: {
                          fontSize: '24px',
                          fontWeight: 700,
                          letterSpacing: '-0.03em',
                          color: '#F4F4F2',
                          display: 'flex',
                        },
                        children: 'aquarise',
                      },
                    },
                    {
                      type: 'div',
                      props: {
                        style: {
                          fontSize: '18px',
                          fontFamily: 'JetBrains Mono',
                          fontWeight: 400,
                          color: '#8A8F9B',
                          marginLeft: '4px',
                          display: 'flex',
                        },
                        children: '/ febnawanfr.my.id',
                      },
                    },
                  ],
                },
              },
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    alignItems: 'center',
                    padding: '8px 16px',
                    borderRadius: '9999px',
                    border: `1px solid ${payload.accent}55`,
                    backgroundColor: '#1B1D22',
                    fontFamily: 'JetBrains Mono',
                    fontSize: '15px',
                    fontWeight: 500,
                    letterSpacing: '0.06em',
                    color: payload.accent,
                  },
                  children: truncateText(payload.eyebrow.toUpperCase(), 42),
                },
              },
            ],
          },
        },
        // Center Title & Summary Block
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
              maxWidth: '1020px',
            },
            children: [
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    width: '56px',
                    height: '4px',
                    borderRadius: '9999px',
                    backgroundColor: payload.accent,
                  },
                },
              },
              {
                type: 'div',
                props: {
                  style: {
                    fontSize: `${titleFontSize}px`,
                    fontWeight: 700,
                    lineHeight: 1.08,
                    letterSpacing: '-0.035em',
                    color: '#F4F4F2',
                    display: 'flex',
                  },
                  children: titleText,
                },
              },
              {
                type: 'div',
                props: {
                  style: {
                    fontSize: '25px',
                    fontWeight: 500,
                    lineHeight: 1.42,
                    color: '#A1A1AA',
                    maxWidth: '940px',
                    display: 'flex',
                  },
                  children: descText,
                },
              },
            ],
          },
        },
        // Bottom Hairline Footer Row
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderTop: '1px solid rgba(255,255,255,0.1)',
              paddingTop: '24px',
              width: '100%',
            },
            children: [
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                  },
                  children: visibleTags.map((tag) => ({
                    type: 'div',
                    props: {
                      style: {
                        display: 'flex',
                        padding: '7px 14px',
                        borderRadius: '9999px',
                        border: '1px solid rgba(255,255,255,0.14)',
                        backgroundColor: '#1B1D22',
                        fontFamily: 'JetBrains Mono',
                        fontSize: '15px',
                        fontWeight: 400,
                        color: '#D4D4D8',
                      },
                      children: truncateText(tag, 24),
                    },
                  })),
                },
              },
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    fontFamily: 'JetBrains Mono',
                    fontSize: '15px',
                    fontWeight: 500,
                    color: '#8A8F9B',
                    letterSpacing: '0.03em',
                  },
                  children: payload.footerRight,
                },
              },
            ],
          },
        },
            ],
          },
        },
      ],
    },
  };

  const svg = await satori(tree as never, {
    width: 1200,
    height: 630,
    fonts: loadFonts(),
  });

  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: 1200 },
  });
  return resvg.render().asPng();
}
