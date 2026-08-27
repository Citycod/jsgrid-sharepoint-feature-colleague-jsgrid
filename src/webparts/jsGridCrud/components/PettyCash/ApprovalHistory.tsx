import * as React from 'react';
import { Stack, Text, Separator, Icon } from '@fluentui/react';
import { IPettyCashRequest, ApprovalStatus } from '../../models/PettyCashModels';

export interface IApprovalHistoryProps {
  request: IPettyCashRequest;
}

const HistoryItem: React.FC<{
  stage: string;
  status: ApprovalStatus;
  date: string | null;
  comment: string;
}> = ({ stage, status, date, comment }) => {
  const getStatusColor = () => {
    switch (status) {
      case 'Approved': return 'green';
      case 'Rejected': return 'red';
      default: return 'gray';
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'Approved': return 'CheckMark';
      case 'Rejected': return 'Cancel';
      default: return 'Clock';
    }
  };

  return (
    <Stack tokens={{ childrenGap: 5 }} styles={{ root: { marginBottom: 15 } }}>
      <Stack horizontal verticalAlign="center" tokens={{ childrenGap: 8 }}>
        <Icon iconName={getStatusIcon()} styles={{ root: { color: getStatusColor(), fontSize: 18 } }} />
        <Text variant="mediumPlus" style={{ fontWeight: 600 }}>{stage}</Text>
      </Stack>
      
      <Stack styles={{ root: { paddingLeft: 26 } }} tokens={{ childrenGap: 5 }}>
        <Text variant="medium">Status: <span style={{ color: getStatusColor(), fontWeight: 600 }}>{status}</span></Text>
        {date && <Text variant="small">Date: {new Date(date).toLocaleString()}</Text>}
        {comment && (
          <Text variant="small" style={{ fontStyle: 'italic', color: '#666' }}>
            Comment: "{comment}"
          </Text>
        )}
      </Stack>
    </Stack>
  );
};

const ApprovalHistory: React.FC<IApprovalHistoryProps> = ({ request }) => {
  return (
    <Stack tokens={{ childrenGap: 10 }}>
      <Text variant="large" style={{ fontWeight: 600 }}>Approval Progression</Text>
      <Separator />
      
      <Stack styles={{ root: { padding: '10px 0' } }}>
        <HistoryItem
          stage="Submission (AO)"
          status="Approved"
          date={request.Created}
          comment="Request submitted."
        />
        
        {(request.InternalAuditApprovedStatus !== 'Pending' || request.Status === 'Pending Internal Audit') && (
          <HistoryItem
            stage="Internal Audit (AUD)"
            status={request.InternalAuditApprovedStatus}
            date={request.InternalAuditApprovedDate}
            comment={request.InternalAuditComment}
          />
        )}
        
        {(request.GroupFINCONApprovedStatus !== 'Pending' || request.Status === 'Pending Group FINCON') && (
          <HistoryItem
            stage="Group FINCON (GFC)"
            status={request.GroupFINCONApprovedStatus}
            date={request.GroupFINCONApprovedDate}
            comment={request.GroupFINCONComment}
          />
        )}
        
        {(request.MDApprovalStatus !== 'Pending' || request.Status === 'Pending MD') && (
          <HistoryItem
            stage="Managing Director (MD)"
            status={request.MDApprovalStatus}
            date={request.MDApprovedDate}
            comment={request.MDComment}
          />
        )}

        {(request.Status === 'Pending Accounts' || request.Status === 'Completed') && (
          <HistoryItem
            stage="Accounts (ACCT)"
            status={request.Status === 'Completed' ? 'Approved' : 'Pending'}
            date={request.Status === 'Completed' ? request.Modified : null}
            comment={request.Status === 'Completed' ? 'Processing complete.' : ''}
          />
        )}
      </Stack>
    </Stack>
  );
};

export default ApprovalHistory;
