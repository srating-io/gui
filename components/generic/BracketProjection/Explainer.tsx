'use client';

import { Typography, useTheme } from '@esmalley/react-material-ui';

/**
 * How the field was built, and what it leaves out.
 */
const Explainer = ({ number_of_relaxed }: { number_of_relaxed: number }) => {
  const theme = useTheme();
  const style = { color: theme.text.secondary, marginTop: 8 };

  return (
    <div style = {{ maxWidth: 800, margin: '30px auto 0px auto', padding: '0px 10px', textAlign: 'left' }}>
      <Typography type = 'h6'>How this works</Typography>
      <Typography type = 'body2' style = {style}>
        This is our own projection of the field if the season ended today. It is not made by or affiliated with the NCAA.
      </Typography>
      <Typography type = 'body2' style = {style}>
        Every conference gets one automatic bid. Until its tournament is won, we give the bid to the team leading the conference standings, with our rank breaking ties. Teams that
        are not eligible this season are left out.
      </Typography>
      <Typography type = 'body2' style = {style}>
        The remaining bids and the seeds come from an even blend of our rank and wins above bubble, which is how many more games a team has won than a team on the edge of the
        field would be expected to win against the same schedule.
      </Typography>
      <Typography type = 'body2' style = {style}>
        Teams are placed to keep conference opponents apart, as the committee does. We do not account for travel, host sites or which days a team can play, so the regions are a
        rough guide.
        {number_of_relaxed ? ' In this field, not every conference opponent could be kept apart as long as the rules prefer.' : ''}
      </Typography>
    </div>
  );
};

export default Explainer;
