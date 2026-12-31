# M3 — Default payment milestone templates

Seeded once by the post-install function from `seed/m3-milestone-templates.json`, only when no Milestone Template exists. Edit the records in-app afterwards; the seed never overwrites them.

## Standard project (Full home interior) — also the default

| # | Milestone | % | Trigger |
|---|---|---|---|
| 1 | Booking advance | 10 | On booking |
| 2 | Design sign-off / material order | 50 | On design sign-off |
| 3 | After installation | 35 | After installation |
| 4 | At handover | 5 | At handover |

## Rental makeover

| # | Milestone | % | Trigger |
|---|---|---|---|
| 1 | Start | 50 | On booking |
| 2 | Handover | 50 | At handover |

## Other project types — working default, pending owner input

Kitchen only, Single room and Commercial have no template of their own. They fall back to the Standard default until the owner supplies their splits.
