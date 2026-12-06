'use client';

import LocationCard from '@/components/generic/LocationCard';
import { General } from '@srating-io/types';

const Info = ({ location }: { location: General.Location | null }) => {
  return (
    <div style = {{ padding: '10px 5px 20px 5px' }}>
      <LocationCard title = 'Home venue' location = {location} embedMap = {true} style = {{ maxWidth: 600, margin: 'auto' }} />
    </div>
  );
};

export default Info;
