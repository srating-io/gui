'use server';

import { Metadata } from 'next';
import Bracket from '../../../Surface/Bracket';

type Props = {
  params: Promise<{ sport: string }>;
  searchParams: Promise<{ [key: string]: string | undefined }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { sport } = await params;

  return new Bracket({ sport }).getMetaData();
}

export default async function Page({ params, searchParams }: Props) {
  const { sport } = await params;
  const { view } = await searchParams;

  return new Bracket({ sport }).getDecorate({
    view: view && ['bubble', 'field'].includes(view) ? view : 'bracket',
  });
}
