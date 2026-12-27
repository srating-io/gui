'use client';

import CloseIcon from '@esmalley/react-material-icons/Close';
import ContentCopyIcon from '@esmalley/react-material-icons/ContentCopy';
import { IconButton, Modal, Typography, useTheme } from '@esmalley/react-material-ui';
import { toast } from '@esmalley/ts-utils';

export type TechnicalDetail = {
  label: string;
  value: string | number | null | undefined;
};

export const copyText = (value: string | number) => {
  navigator.clipboard.writeText(String(value)).then(() => {
    toast.success('Copied.');
  }).catch(() => {
    toast.error('Could not copy. Please copy it manually.');
  });
};

/**
 * The row ids behind an entity page, which slug urls no longer show.
 */
const TechnicalDetails = (
  { open, onClose, details }:
  { open: boolean; onClose: () => void; details: TechnicalDetail[]; },
) => {
  const theme = useTheme();

  return (
    <Modal open = {open} onClose = {onClose}>
      <div style = {{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography type = 'h6'>Technical details</Typography>
        <IconButton value = 'close' onClick = {onClose} icon = {<CloseIcon style = {{ fontSize: 24 }} />} />
      </div>
      <div>
        {
          details.filter((detail) => detail.value !== null && detail.value !== undefined && detail.value !== '').map((detail) => {
            return (
              <div key = {detail.label} style = {{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '5px 0px' }}>
                <div style = {{ minWidth: 0 }}>
                  <Typography type = 'subtitle2' style = {{ color: theme.text.secondary }}>{detail.label}</Typography>
                  <Typography type = 'body2' style = {{ fontFamily: 'monospace', overflowWrap: 'anywhere' }}>{detail.value}</Typography>
                </div>
                <IconButton
                  value = {`copy-${detail.label}`}
                  onClick = {() => { copyText(detail.value as string | number); }}
                  icon = {<ContentCopyIcon style = {{ fontSize: 18 }} />}
                />
              </div>
            );
          })
        }
      </div>
    </Modal>
  );
};

export default TechnicalDetails;
