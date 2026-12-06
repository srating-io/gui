'use client';

import React from 'react';
import HelperLocation from '@/components/helpers/Location';
import MapEmbed from '@/components/generic/MapEmbed';
import StadiumIcon from '@esmalley/react-material-icons/Stadium';
import {
  Columns, Paper, Slab, Typography, useTheme,
} from '@esmalley/react-material-ui';
import { General } from '@srating-io/types';

export const locationCardPadding = 16;

/**
 * A venue's details. `children` adds Slabs for context only the caller knows, such as attendance.
 * `embedMap` puts the map in the card, edge to edge; otherwise it is a link out.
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
    <div style = {style}>
      <Paper
        title = {title}
        titleIcon = {<StadiumIcon style = {{ color: theme.info.main, fontSize: 24 }} />}
        style = {{ padding: locationCardPadding, textAlign: 'left' }}
      >
        {
          location ?
            <>
              <Typography type = 'h6'>{location.name || 'Unnamed venue'}</Typography>
              {address.map((line) => <Typography key = {line} type = 'body2' style = {{ color: theme.text.secondary }}>{line}</Typography>)}
              <Columns numberOfColumns = {3} style = {{ marginTop: 12 }}>
                {showCapacity ? <Slab label = 'Capacity' primary = {location.capacity ? location.capacity.toLocaleString() : '-'} /> : ''}
                {children}
              </Columns>
              {
                embedMap ?
                  // the map runs to the paper's edges, so it cancels the padding on three sides
                  <div style = {{ margin: `12px -${locationCardPadding}px -${locationCardPadding}px -${locationCardPadding}px` }}>
                    <MapEmbed src = {HelperLocation.getPlaceEmbedUrl(location)} title = {`Map of ${location.name || 'the venue'}`} borderRadius = '0px 0px 4px 4px' />
                  </div> :
                  <Typography type = 'body2' style = {{ marginTop: 12, textAlign: 'right' }}>
                    <a href = {HelperLocation.getMapUrl(location)} target = '_blank' rel = 'noreferrer' style = {{ color: theme.link.primary }}>Open in maps</a>
                  </Typography>
              }
            </> :
            <Typography type = 'body2' style = {{ color: theme.text.secondary }}>Venue unknown</Typography>
        }
      </Paper>
    </div>
  );
};

export default LocationCard;
