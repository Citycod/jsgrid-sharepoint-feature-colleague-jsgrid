import * as React from 'react';
import { useMemo, useState, useEffect, useRef } from 'react';
import { 
  PrimaryButton,
  Stack,
  Text,
  Pivot,
  PivotItem,
  MessageBar,
  MessageBarType
} from '@fluentui/react';
import $ from 'jquery';
import 'jsgrid/dist/jsgrid.min.css';
import 'jsgrid/dist/jsgrid-theme.min.css';
import { IPettyCashRequest, PettyCashRole } from '../../models/PettyCashModels';
import styles from '../JsGridCrud.module.scss';

(window as any).jQuery = $;
(window as any).$ = $;
require('jsgrid');

declare global {
  interface JQuery {
    jsGrid(options?: any): JQuery;
  }
}

export interface IPettyCashDashboardProps {
  requests: IPettyCashRequest[];
  role: PettyCashRole;
  onNewRequest: () => void;
  onViewRequest: (id: number) => void;
}

const PettyCashDashboard: React.FC<IPettyCashDashboardProps> = ({
  requests,
  role,
  onNewRequest,
  onViewRequest
}) => {
  const [filter, setFilter] = useState<'queue' | 'all'>('queue');
  const gridRef = useRef<HTMLDivElement>(null);

  const filteredRequests = useMemo(() => {
    if (filter === 'all') return requests;
    
    // Filter based on role for 'queue'
    if (role === 'AO') return requests; // AO sees all their requests
    if (role === 'AUD') return requests.filter(r => r.Status === 'Pending Internal Audit');
    if (role === 'GFC') return requests.filter(r => r.Status === 'Pending Group FINCON');
    if (role === 'MD') return requests.filter(r => r.Status === 'Pending MD');
    if (role === 'ACCT') return requests.filter(r => r.Status === 'Pending Accounts');
    
    return requests;
  }, [requests, role, filter]);

  useEffect(() => {
    if (!gridRef.current) return;

    // Destroy existing grid if it exists
    try {
      ($(gridRef.current) as any).jsGrid("destroy");
    } catch {
      // Ignore destroy errors
    }

    if (filteredRequests.length === 0) return;

    // Initialize jsGrid
    ($(gridRef.current) as any).jsGrid({
      width: "100%",
      height: "auto",
      inserting: false,
      editing: false,
      sorting: true,
      paging: true,
      pageSize: 15,
      pageButtonCount: 5,
      autoload: true,
      data: filteredRequests,
      fields: [
        {
          name: "Actions",
          title: "View",
          width: 50,
          align: "center",
          itemTemplate: (_value: unknown, item: IPettyCashRequest) => {
            const container = $("<div>").addClass(styles.actionButtons);
            $("<button>")
              .attr("type", "button")
              .attr("title", "View Request")
              .addClass(styles.editButton)
              .append($('<span>').text('👁'))
              .on("click", () => {
                onViewRequest(item.Id);
              })
              .appendTo(container);
            return container;
          }
        },
        {
          name: "Id",
          title: "ID",
          type: "text",
          width: 60,
          itemTemplate: (value: number) => `REQ-${("000" + value).slice(-3)}`
        },
        {
          name: "Title",
          title: "Title",
          type: "text",
          width: 150
        },
        {
          name: "Requester",
          title: "Requester",
          type: "text",
          width: 120
        },
        {
          name: "AmountRequested",
          title: "Amount",
          type: "number",
          width: 100,
          align: "right",
          itemTemplate: (value: number) => {
            if (value === null || value === undefined) return "";
            return "₦" + Number(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
          }
        },
        {
          name: "Date",
          title: "Date",
          type: "text",
          width: 90,
          align: "center",
          itemTemplate: (value: string) => {
            if (!value) return "";
            const date = new Date(value);
            return isNaN(date.getTime()) ? "" : date.toLocaleDateString("en-GB");
          }
        },
        {
          name: "Status",
          title: "Status",
          type: "text",
          width: 150,
          itemTemplate: (value: string) => {
            if (!value) return "";
            const status = String(value).toUpperCase();
            let className = styles.statusDefault;
            if (status.includes("COMPLETED")) className = styles.statusSuccess;
            else if (status.includes("REJECTED")) className = styles.statusDanger;
            else if (status.includes("PENDING")) className = styles.statusWarning;
            return $("<span>").addClass(className).text(value);
          }
        }
      ]
    });

    return () => {
      if (gridRef.current) {
        try {
          ($(gridRef.current) as any).jsGrid("destroy");
        } catch {}
      }
    };
  }, [filteredRequests, onViewRequest]);

  const getPivotTitle = () => {
    if (role === 'AO') return 'My Requests';
    if (role === 'ACCT') return 'Awaiting Processing';
    return 'Awaiting My Approval';
  };

  return (
    <Stack tokens={{ childrenGap: 15 }}>
      <Stack horizontal horizontalAlign="space-between" verticalAlign="center">
        <Text variant="xLarge">Petty Cash Requests</Text>
        <PrimaryButton iconProps={{ iconName: 'Add' }} onClick={onNewRequest} disabled={role !== 'AO'}>
          New Request
        </PrimaryButton>
      </Stack>

      <Pivot selectedKey={filter} onLinkClick={(item) => setFilter(item?.props.itemKey as 'queue' | 'all')}>
        <PivotItem headerText={getPivotTitle()} itemKey="queue" />
        <PivotItem headerText="All Requests" itemKey="all" />
      </Pivot>

      {filteredRequests.length === 0 ? (
        <MessageBar messageBarType={MessageBarType.info}>
          {filter === 'queue' ? 'No requests are currently awaiting your action.' : 'No petty cash requests found.'}
        </MessageBar>
      ) : (
        <div style={{ boxShadow: '0 1.6px 3.6px 0 rgba(0,0,0,0.13), 0 0.3px 0.9px 0 rgba(0,0,0,0.11)' }}>
          <div ref={gridRef} />
        </div>
      )}
    </Stack>
  );
};

export default PettyCashDashboard;
