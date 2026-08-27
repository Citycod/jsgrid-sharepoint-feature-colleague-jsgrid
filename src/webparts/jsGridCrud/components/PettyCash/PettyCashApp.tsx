import * as React from 'react';
import { useState, useEffect, useMemo } from 'react';
import { IJsGridCrudProps } from '../IJsGridCrudProps';
import { PettyCashMockService } from '../../services/PettyCashMockService';
import { IPettyCashRequest, PettyCashRole } from '../../models/PettyCashModels';
import PettyCashDashboard from './PettyCashDashboard';
import PettyCashForm from './PettyCashForm';
import PettyCashDetails from './PettyCashDetails';
import { Dropdown, IDropdownOption, Stack, Spinner, SpinnerSize, MessageBar, MessageBarType } from '@fluentui/react';

type ViewState = 'dashboard' | 'new' | 'details';

const ROLES: IDropdownOption[] = [
  { key: 'AO', text: 'Requesting Officer (AO)' },
  { key: 'AUD', text: 'Internal Audit (AUD)' },
  { key: 'GFC', text: 'Group FINCON (GFC)' },
  { key: 'MD', text: 'Managing Director (MD)' },
  { key: 'ACCT', text: 'Accounts (ACCT)' }
];

export const PettyCashApp: React.FC<IJsGridCrudProps> = (props) => {
  const [view, setView] = useState<ViewState>('dashboard');
  const [role, setRole] = useState<PettyCashRole>('AO');
  const [selectedRequestId, setSelectedRequestId] = useState<number | null>(null);
  
  const [requests, setRequests] = useState<IPettyCashRequest[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  const service = useMemo(() => new PettyCashMockService(props.context), [props.context]);

  const loadRequests = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await service.getRequests();
      setRequests(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadRequests();
  }, []);

  const handleRoleChange = (event: React.FormEvent<HTMLDivElement>, option?: IDropdownOption) => {
    if (option) {
      setRole(option.key as PettyCashRole);
    }
  };

  const navigateTo = (newView: ViewState, requestId?: number) => {
    if (requestId !== undefined) {
      setSelectedRequestId(requestId);
    }
    setView(newView);
    if (newView === 'dashboard') {
      void loadRequests();
    }
  };

  return (
    <Stack tokens={{ childrenGap: 20 }} styles={{ root: { padding: 20 } }}>
      <Stack horizontal horizontalAlign="space-between" verticalAlign="center">
        <h2>Petty Cash System</h2>
        <Stack horizontal verticalAlign="center" tokens={{ childrenGap: 10 }}>
          <span style={{ fontWeight: 600 }}>Simulate Role:</span>
          <Dropdown
            selectedKey={role}
            onChange={handleRoleChange}
            options={ROLES}
            styles={{ dropdown: { width: 250 } }}
          />
        </Stack>
      </Stack>

      {error && (
        <MessageBar messageBarType={MessageBarType.error} isMultiline={false} onDismiss={() => setError(null)}>
          {error}
        </MessageBar>
      )}

      {loading && view === 'dashboard' ? (
        <Spinner size={SpinnerSize.large} label="Loading requests..." />
      ) : (
        <>
          {view === 'dashboard' && (
            <PettyCashDashboard
              requests={requests}
              role={role}
              onNewRequest={() => navigateTo('new')}
              onViewRequest={(id) => navigateTo('details', id)}
            />
          )}
          
          {view === 'new' && (
            <PettyCashForm
              service={service}
              onCancel={() => navigateTo('dashboard')}
              onSuccess={() => navigateTo('dashboard')}
            />
          )}
          
          {view === 'details' && selectedRequestId !== null && (
            <PettyCashDetails
              requestId={selectedRequestId}
              role={role}
              service={service}
              onBack={() => navigateTo('dashboard')}
            />
          )}
        </>
      )}
    </Stack>
  );
};

export default PettyCashApp;
