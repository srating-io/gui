'use client';

import { Button, Modal, Typography, useTheme } from '@esmalley/react-material-ui';

/** What "still alive" counts and how an entry stops being, for this league's own settings. */
const AliveHelp = (
  { alive, total, revivals, autoSelect, onClose }:
  { alive: number; total: number; revivals: number; autoSelect: boolean; onClose: (e: React.SyntheticEvent) => void },
) => {
  const theme = useTheme();

  const headingStyle: React.CSSProperties = { margin: '14px 0px 2px 0px' };
  const bodyStyle: React.CSSProperties = { color: theme.text.secondary };
  const chances = `${revivals} second ${revivals === 1 ? 'chance' : 'chances'}`;

  return (
    // taller than a phone viewport, and the modal does not scroll on its own
    <Modal open onClose = {onClose} paperStyle = {{ maxWidth: 520, maxHeight: 'calc(100vh - 128px)', overflowY: 'auto' }}>
      <Typography type = 'h6'>{`${alive} of ${total} in the league still alive`}</Typography>

      <Typography type = 'body2' style = {{ ...bodyStyle, marginTop: 8 }}>
        {`This league has ${total} ${total === 1 ? 'entry' : 'entries'}, and ${alive} ${alive === 1 ? 'has' : 'have'} not been knocked out. One person can have more than one entry, and each one counts.`}
      </Typography>

      <Typography type = 'subtitle2' style = {headingStyle}>Staying alive</Typography>
      <Typography type = 'body2' style = {bodyStyle}>
        Your team wins and you move on. If the game is postponed or canceled, you also move on and can use that team again.
      </Typography>

      <Typography type = 'subtitle2' style = {headingStyle}>Getting knocked out</Typography>
      <Typography type = 'body2' style = {bodyStyle}>
        {
          revivals > 0
            ? `Each entry has ${chances} in this league. A loss uses one up, and a loss with none left knocks you out.`
            : 'One loss and your entry is out. This league has no second chances.'
        }
        {
          autoSelect
            ? ' If you miss the deadline, one of the best teams you have left is picked for you at random.'
            : ' Missing the deadline without a pick counts as a loss.'
        }
      </Typography>

      <Typography type = 'subtitle2' style = {headingStyle}>When it updates</Typography>
      <Typography type = 'body2' style = {bodyStyle}>
        The count changes once every picked game in the round is final. The last entry alive wins. If more than one makes it to the end, the standings decide.
      </Typography>

      <div style = {{ textAlign: 'right', marginTop: 20 }}>
        <Button onClick = {onClose} title = 'Close' value = 'close' />
      </div>
    </Modal>
  );
};

export default AliveHelp;
