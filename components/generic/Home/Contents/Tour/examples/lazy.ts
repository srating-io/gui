import dynamic from 'next/dynamic';

/** Kept out of the page bundle: the snapshot is only worth downloading once a reader reaches it. */
export const LineupsExample = dynamic(() => import('./StaffExample').then((module) => module.LineupsExample), { ssr: false });

export const ImpactExample = dynamic(() => import('./StaffExample').then((module) => module.ImpactExample), { ssr: false });
