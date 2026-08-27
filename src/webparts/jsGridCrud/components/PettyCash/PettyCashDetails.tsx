import * as React from 'react';
import { useState, useEffect, useCallback } from 'react';
import { 
  Stack, 
  Text, 
  DefaultButton, 
  Spinner, 
  SpinnerSize, 
  MessageBar, 
  MessageBarType,
  Label,
  Separator
} from '@fluentui/react';
import { IPettyCashRequest, PettyCashRole } from '../../models/PettyCashModels';
import { PettyCashMockService } from '../../services/PettyCashMockService';
import ApprovalHistory from './ApprovalHistory';
import ApprovalPanel from './ApprovalPanel';

export interface IPettyCashDetailsProps {
  requestId: number;
  role: PettyCashRole;
  service: PettyCashMockService;
  onBack: () => void;
}

const FieldDisplay: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <Stack.Item grow={1} styles={{ root: { minWidth: 200, marginBottom: 15 } }}>
    <Label>{label}</Label>
    <Text>{value}</Text>
  </Stack.Item>
);

const PettyCashDetails: React.FC<IPettyCashDetailsProps> = ({ requestId, role, service, onBack }) => {
  const [request, setRequest] = useState<IPettyCashRequest | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRequest = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await service.getRequestById(requestId);
      if (data) {
        setRequest(data);
      } else {
        setError('Request not found.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load request details.');
    } finally {
      setLoading(false);
    }
  }, [requestId, service]);

  useEffect(() => {
    void fetchRequest();
  }, [fetchRequest]);

  if (loading) {
    return (
      <Stack verticalAlign="center" horizontalAlign="center" styles={{ root: { height: 300 } }}>
        <Spinner size={SpinnerSize.large} label="Loading request details..." />
      </Stack>
    );
  }

  if (error || !request) {
    return (
      <Stack tokens={{ childrenGap: 15 }}>
        <MessageBar messageBarType={MessageBarType.error}>{error || 'Request not found.'}</MessageBar>
        <DefaultButton onClick={onBack} styles={{ root: { maxWidth: 100 } }}>Back</DefaultButton>
      </Stack>
    );
  }

  return (
    <Stack tokens={{ childrenGap: 20 }}>
      <Stack horizontal horizontalAlign="space-between" verticalAlign="center">
        <Stack horizontal verticalAlign="center" tokens={{ childrenGap: 10 }}>
          <DefaultButton iconProps={{ iconName: 'Back' }} onClick={onBack} />
          <Text variant="xLarge">Request Details: {request.Title}</Text>
        </Stack>
        <Stack horizontal tokens={{ childrenGap: 10 }} verticalAlign="center">
          <Text variant="large">Status:</Text>
          <Text variant="large" style={{ fontWeight: 600, color: request.Status === 'Rejected' ? 'red' : (request.Status === 'Completed' ? 'green' : 'inherit') }}>
            {request.Status}
          </Text>
        </Stack>
      </Stack>

      <Stack horizontal tokens={{ childrenGap: 30 }} styles={{ root: { alignItems: 'flex-start' } }}>
        
        {/* Left Column: Request Information */}
        <Stack.Item grow={2} styles={{ root: { width: '65%' } }}>
          <Stack tokens={{ childrenGap: 10 }} styles={{ root: { padding: 20, backgroundColor: 'white', border: '1px solid #e1dfdd', borderRadius: 4 } }}>
            <Text variant="large" style={{ fontWeight: 600 }}>Request Information</Text>
            <Separator />
            
            <Stack horizontal wrap>
              <FieldDisplay label="Request ID" value={`REQ-${("000" + request.Id).slice(-3)}`} />
              <FieldDisplay label="Date" value={new Date(request.Date).toLocaleDateString()} />
              <FieldDisplay label="Requester" value={request.Requester} />
              <FieldDisplay label="Department" value={request.DepartmentName} />
              <FieldDisplay label="Company" value={request.CompanyName} />
              <FieldDisplay label="Expense Type" value={request.ExpenseType} />
              <FieldDisplay label="Amount Requested" value={`₦${request.AmountRequested.toLocaleString()}`} />
              
              {request.AmountApproved > 0 && (
                <FieldDisplay label="Amount Approved" value={<span style={{ fontWeight: 600, color: 'green' }}>₦{request.AmountApproved.toLocaleString()}</span>} />
              )}
              
              <FieldDisplay label="Bank Account Number" value={request.AccountNumber} />
            </Stack>

            <Stack.Item>
              <Label>Description of Need</Label>
              <Text block styles={{ root: { whiteSpace: 'pre-wrap', backgroundColor: '#f3f2f1', padding: 10, borderRadius: 4 } }}>
                {request.DescriptionOfNeed}
              </Text>
            </Stack.Item>

            {/* Placeholder for future attachments */}
            <Stack.Item styles={{ root: { marginTop: 15 } }}>
              <Label>Attachments</Label>
              <Text variant="small" style={{ fontStyle: 'italic', color: '#666' }}>
                Attachments functionality will be enabled in the live SharePoint integration phase.
              </Text>
            </Stack.Item>
          </Stack>
        </Stack.Item>

        {/* Right Column: Workflow & Approval */}
        <Stack.Item grow={1} styles={{ root: { width: '35%', minWidth: 300 } }}>
          <Stack tokens={{ childrenGap: 15 }}>
            <ApprovalHistory request={request} />
            <ApprovalPanel 
              request={request} 
              role={role} 
              service={service} 
              onActionComplete={fetchRequest} 
            />
          </Stack>
        </Stack.Item>

      </Stack>
    </Stack>
  );
};

export default PettyCashDetails;
