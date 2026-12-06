'use client';

import React from 'react';
import HelperLocation from '@/components/helpers/Location';
import TitledPaper from '@/components/generic/TitledPaper';
import MapEmbed from '@/components/generic/MapEmbed';
import StadiumIcon from '@esmalley/react-material-icons/Stadium';
import {
  Columns, Slab, Typography, useTheme,
} from '@esmalley/react-material-ui';
import { General } from '@srating-io/types';

/**
 * A venue's details. `children` adds Slabs for context only the caller knows, such as attendance.
 * `embedMap` puts the map in the card; otherwise it is a link out.
 */
const LocationCard = (
  {
    title,
    location,
    children,
    style,
    embedMap = false,
    showCapacity = true,
  }:
  {
    title: string;
    location: General.Location | null;
    children?: React.ReactNode;
    style?: React.CSSProperties;
    embedMap?: boolean;
    showCapacity?: boolean;
  },
) => {
  const theme = useTheme();

  const address = HelperLocation.getAddressLines(location);

  return (
    <TitledPaper
      icon = {<StadiumIcon style = {{ color: theme.info.main, fontSize: 24 }} />}
      title = {title}
      style = {style}
    >
      {
        location ?
          <>
            <Typography type = 'h6'>{location.name || 'Unnamed venue'}</Typography>
            {address.map((line) => <Typography key = {line} type = 'body2' style = {{ color: theme.text.secondary }}>{line}</Typography>)}
            <Columns numberOfColumns = {3} style = {{ marginTop: 12 }}>
              {showCapacity ? <Slab label = 'Capacity' primary = {location.capacity ? location.capacity.toLocaleString() : '-'} /> : ''}
              <Slab label = 'Year built' primary = {location.year_built || '-'} />
              {children}
            </Columns>
            {
              embedMap ?
                <div style = {{ marginTop: 12 }}>
                  <MapEmbed src = {HelperLocation.getPlaceEmbedUrl(location)} title = {`Map of ${location.name || 'the venue'}`} />
                </div> :
                <Typography type = 'body2' style = {{ marginTop: 12, textAlign: 'right' }}>
                  <a href = {HelperLocation.getMapUrl(location)} target = '_blank' rel = 'noreferrer' style = {{ color: theme.link.primary }}>Open in maps</a>
                </Typography>
            }
          </> :
          <Typography type = 'body2' style = {{ color: theme.text.secondary }}>Venue unknown</Typography>
      }
    </TitledPaper>
  );
};

export default LocationCard;
