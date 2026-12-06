'use client';

import React from 'react';
import HelperLocation from '@/components/helpers/Location';
import StadiumIcon from '@esmalley/react-material-icons/Stadium';
import {
  Columns, Paper, Slab, Typography, useTheme,
} from '@esmalley/react-material-ui';
import { General } from '@srating-io/types';

/**
 * A venue's details. `children` adds Slabs for context only the caller knows, such as attendance.
 */
const LocationCard = (
  {
    title,
    location,
    children,
    style,
  }:
  {
    title: string;
    location: General.Location | null;
    children?: React.ReactNode;
    style?: React.CSSProperties;
  },
) => {
  const theme = useTheme();

  const address = HelperLocation.getAddressLines(location);

  return (
    <Paper elevation = {3} style = {{ padding: 16, textAlign: 'left', ...style }}>
      <div style = {{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
        <StadiumIcon style = {{ color: theme.info.main, fontSize: 24, marginRight: 5 }} />
        <Typography type = 'subtitle2'>{title}</Typography>
      </div>
      {
        location ?
          <>
            <Typography type = 'h6'>{location.name || 'Unnamed venue'}</Typography>
            {address.map((line) => <Typography key = {line} type = 'body2' style = {{ color: theme.text.secondary }}>{line}</Typography>)}
            <Columns numberOfColumns = {3} style = {{ marginTop: 12 }}>
              <Slab label = 'Capacity' primary = {location.capacity ? location.capacity.toLocaleString() : '-'} />
              <Slab label = 'Year built' primary = {location.year_built || '-'} />
              {children}
            </Columns>
            <Typography type = 'body2' style = {{ marginTop: 12 }}>
              <a href = {HelperLocation.getMapUrl(location)} target = '_blank' rel = 'noreferrer' style = {{ color: theme.link.primary }}>Open in maps</a>
            </Typography>
          </> :
          <Typography type = 'body2' style = {{ color: theme.text.secondary }}>Venue unknown</Typography>
      }
    </Paper>
  );
};

export default LocationCard;
