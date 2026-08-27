import * as React from 'react';
import { useState } from 'react';
import { Stack, TextField, PrimaryButton, DefaultButton, Text, Spinner, SpinnerSize, MessageBar, MessageBarType } from '@fluentui/react';
import { IPettyCashRequest, PettyCashRole, IPettyCashApproval } from '../../models/PettyCashModels';
import { PettyCashMockService } from '../../services/PettyCashMockService';

export interface IApprovalPanelProps {
  request: IPettyCashRequest;
  role: PettyCashRole;
  service: PettyCashMockService;
  onActionComplete: () => void;
}

const ApprovalPanel: React.FC<IApprovalPanelProps> = ({ request, role, service, onActionComplete }) => {
  const [comment, setComment] = useState('');
  const [approvedAmount, setApprovedAmount] = useState<number | undefined>(request.AmountRequested);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isAUDActionable = role === 'AUD' && request.Status === 'Pending Internal Audit';
  const isGFCActionable = role === 'GFC' && request.Status === 'Pending Group FINCON';
  const isMDActionable = role === 'MD' && request.Status === 'Pending MD';
  const isACCTActionable = role === 'ACCT' && request.Status === 'Pending Accounts';

  const isActionable = isAUDActionable || isGFCActionable || isMDActionable || isACCTActionable;

  if (!isActionable) {
    return null;
  }

  const handleAction = async (decision: 'Approved' | 'Rejected') => {
    if (decision === 'Rejected' && !comment.trim()) {
      setError('A comment is required for rejection.');
      return;
    }

    if (decision === 'Approved' && isMDActionable) {
      if (approvedAmount === undefined || approvedAmount <= 0) {
        setError('Approved amount must be greater than zero.');
        return;
      }
    }

    try {
      setIsSubmitting(true);
      setError(null);
      
      const approvalData: IPettyCashApproval = {
        ApproverRole: role,
        Decision: decision,
        Comment: comment,
        ApprovedAmount: isMDActionable && decision === 'Approved' ? approvedAmount : undefined
      };

      await service.approveRequest(request.Id, approvalData);
      onActionComplete();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred during approval action.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Stack tokens={{ childrenGap: 15 }} styles={{ root: { padding: 20, backgroundColor: '#f3f2f1', borderRadius: 4, marginTop: 20 } }}>
      <Text variant="large" style={{ fontWeight: 600 }}>Action Required</Text>
      
      {error && (
        <MessageBar messageBarType={MessageBarType.error}>{error}</MessageBar>
      )}

      {isACCTActionable ? (
        <Stack tokens={{ childrenGap: 15 }}>
          <Text>Please confirm that the funds have been processed/disbursed.</Text>
          <PrimaryButton 
            onClick={() => handleAction('Approved')} 
            disabled={isSubmitting}
            styles={{ root: { maxWidth: 200 } }}
          >
            {isSubmitting ? <Spinner size={SpinnerSize.small} /> : 'Complete Processing'}
          </PrimaryButton>
        </Stack>
      ) : (
        <Stack tokens={{ childrenGap: 15 }}>
          {isMDActionable && (
            <TextField 
              label="Amount Approved (₦)" 
              type="number" 
              required
              value={approvedAmount?.toString() || ''}
              onChange={(_, val) => setApprovedAmount(val ? parseFloat(val) : undefined)}
            />
          )}

          <TextField 
            label="Comment" 
            multiline 
            rows={3} 
            value={comment}
            onChange={(_, val) => {
              setComment(val || '');
              if (error) setError(null);
            }}
            required={false} // Only strictly required on reject, handled in code
            placeholder="Enter a comment (required for rejection)"
          />

          <Stack horizontal tokens={{ childrenGap: 10 }}>
            <PrimaryButton 
              onClick={() => handleAction('Approved')} 
              disabled={isSubmitting}
            >
              {isSubmitting ? <Spinner size={SpinnerSize.small} /> : 'Approve'}
            </PrimaryButton>
            <DefaultButton 
              onClick={() => handleAction('Rejected')} 
              disabled={isSubmitting}
              styles={{ root: { color: 'red' } }}
            >
              {isSubmitting ? <Spinner size={SpinnerSize.small} /> : 'Reject'}
            </DefaultButton>
          </Stack>
        </Stack>
      )}
    </Stack>
  );
};

export default ApprovalPanel;
