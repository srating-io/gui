'use server';

import { notFound } from 'next/navigation';
import Organization from '@/components/helpers/Organization';
import NavBar from '@/components/generic/BracketProjection/NavBar';
import ContentsWrapper from '@/components/generic/BracketProjection/ContentsWrapper';
import Client from '@/components/generic/BracketProjection/Contents/Client';
import Unavailable from '@/components/generic/BracketProjection/Unavailable';
import { loadBracketProjection } from '@/components/generic/BracketProjection/load.server';
import { getBracketSeason } from '@/lib/bracket/seasons';
import { Dates } from '@esmalley/ts-utils';
import Surface from '../Surface';

export type getDecorateBracket = {
  view: string;
};

class Bracket extends Surface {
  async getMetaData() {
    if (this.getOrganizationID() !== Organization.getCBBID()) {
      return notFound();
    }

    const title = `${this.getCurrentSeason()} NCAA tournament bracket projection`;
    const description = 'Who would make the NCAA tournament if the season ended today: the projected bracket, the bubble and the full seed list, updated through the day.';

    return {
      title: `sRating | ${title}`,
      description,
      openGraph: {
        title,
        description,
      },
      twitter: {
        card: 'summary',
        title,
        description,
      },
    };
  }

  async getDecorate({ view }: getDecorateBracket) {
    const organization_id = this.getOrganizationID();

    // no other sport has a field picked by a committee
    if (organization_id !== Organization.getCBBID()) {
      return notFound();
    }

    const season = this.getCurrentSeason();
    const selection_date = getBracketSeason(season)?.selection_date;

    const getContents = async () => {
      // tournament games would count toward the field they were played in
      if (selection_date && Dates.getTodayEST() > selection_date) {
        return <Unavailable title = {`The ${season} field has been announced`} message = 'Projections are back next season.' />;
      }

      const data = await loadBracketProjection({ organization_id, division_id: this.getDivisionID(), season });

      if (!data) {
        return <Unavailable title = 'The projection is not available right now' message = 'Please check back soon.' />;
      }

      return <Client data = {data} view = {view} path = {this.getSport() as string} />;
    };

    return (
      <>
        <NavBar view = {view} />
        <ContentsWrapper>
          {await getContents()}
        </ContentsWrapper>
      </>
    );
  }
}

export default Bracket;
