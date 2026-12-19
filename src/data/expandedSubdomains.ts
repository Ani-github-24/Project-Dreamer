import { SUBDOMAINS_BATCH_A } from './subdomainsBatchA';
import { SUBDOMAINS_BATCH_B } from './subdomainsBatchB';
import { materializeSubdomainGroups } from './subdomainTypes';

const materialized = materializeSubdomainGroups([
  ...SUBDOMAINS_BATCH_A,
  ...SUBDOMAINS_BATCH_B,
]);

export const EXPANDED_SUBDOMAINS = materialized.nodes;
export const EXPANDED_SUBDOMAIN_COMPARISON_META = materialized.meta;
