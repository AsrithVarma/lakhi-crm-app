/**
 * Working-default Scope Templates, one per ProjectType. These are EDITABLE DRAFTS
 * (questionnaire working defaults) — Owner/Admin refine the wording in-app. Seeded
 * only when no Scope Template exists, so confirmed scope text is never clobbered.
 *
 * inclusions / exclusions are newline-separated (one line = one bullet on the quote
 * document). The values are deliberately generic until Lakhi confirm their standard
 * scope; see docs/phase2-requirements-to-gather.md.
 */

import { ProjectType } from 'src/constants/m1-identifiers';

export type ScopeTemplateDefault = {
  name: string;
  projectType: string;
  inclusions: string;
  exclusions: string;
};

const COMMON_EXCLUSIONS = [
  'Civil, plumbing and electrical rough-in work',
  'Statutory approvals, society charges and permissions',
  'GST (charged extra as applicable)',
].join('\n');

export const buildDefaultScopeTemplates = (): ScopeTemplateDefault[] => [
  {
    name: 'Full home interior — standard scope',
    projectType: ProjectType.FULL_HOME_INTERIOR,
    inclusions: [
      'Design: 3D visualisation and working (2D) drawings for approved areas',
      'Modular woodwork: wardrobes, kitchen, TV and storage units per the approved layout',
      'False ceiling, painting and finishing for the scoped rooms',
      'Hardware, fittings and installation',
    ].join('\n'),
    exclusions: [COMMON_EXCLUSIONS, 'Loose furniture and decor unless separately quoted', 'Appliances and electronics'].join('\n'),
  },
  {
    name: 'Kitchen only — standard scope',
    projectType: ProjectType.KITCHEN_ONLY,
    inclusions: [
      'Modular kitchen cabinetry per the approved layout',
      'Countertop cut-outs and installation (stone supplied as quoted)',
      'Hardware, soft-close fittings and accessories as specified',
    ].join('\n'),
    exclusions: [COMMON_EXCLUSIONS, 'Kitchen appliances and chimney unless quoted', 'Countertop stone unless quoted'].join('\n'),
  },
  {
    name: 'Rental makeover — standard scope',
    projectType: ProjectType.RENTAL_MAKEOVER,
    inclusions: [
      'Essential woodwork and storage for the scoped areas',
      'Painting and basic finishing',
      'Hardware and installation',
    ].join('\n'),
    exclusions: [COMMON_EXCLUSIONS, 'Premium finishes and bespoke joinery', 'Loose furniture and decor'].join('\n'),
  },
  {
    name: 'Single room — standard scope',
    projectType: ProjectType.SINGLE_ROOM,
    inclusions: [
      'Woodwork and storage for the single scoped room',
      'False ceiling, painting and finishing for that room',
      'Hardware, fittings and installation',
    ].join('\n'),
    exclusions: [COMMON_EXCLUSIONS, 'Work in any room outside the scoped one', 'Loose furniture and decor'].join('\n'),
  },
  {
    name: 'Commercial — standard scope',
    projectType: ProjectType.COMMERCIAL,
    inclusions: [
      'Design and working drawings for the approved commercial area',
      'Partitions, workstations, storage and reception joinery per layout',
      'False ceiling, painting and finishing',
      'Hardware, fittings and installation',
    ].join('\n'),
    exclusions: [COMMON_EXCLUSIONS, 'HVAC, fire-safety and network cabling', 'Loose furniture and appliances unless quoted'].join('\n'),
  },
];
