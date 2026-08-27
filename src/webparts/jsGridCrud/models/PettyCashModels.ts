export type PettyCashStatus =
  | 'Pending Internal Audit'
  | 'Pending Group FINCON'
  | 'Pending MD'
  | 'Pending Accounts'
  | 'Completed'
  | 'Rejected';

export type ApprovalStatus = 'Pending' | 'Approved' | 'Rejected';

export type PettyCashRole = 
  | 'AO'          // Requesting Officer
  | 'AUD'         // Internal Audit
  | 'GFC'         // Group FINCON
  | 'MD'          // Managing Director
  | 'ACCT'        // Accounts
  | 'UNAUTHORIZED';

export interface IPettyCashRequest {
  Id: number;
  Title: string;
  Date: string;
  AmountRequested: number;
  AccountNumber: string;
  DescriptionOfNeed: string;
  AmountApproved: number;
  DepartmentName: string;
  CompanyName: string;
  ExpenseType: string;
  Requester: string;
  
  // Workflow Status
  Status: PettyCashStatus;
  
  // Internal Audit
  InternalAuditApprovedStatus: ApprovalStatus;
  InternalAuditApproval: string;
  InternalAuditApprovedDate: string | null;
  InternalAuditComment: string;
  
  // Group FINCON
  GroupFINCONApprovedStatus: ApprovalStatus;
  GroupFINCONApproval: string;
  GroupFINCONApprovedDate: string | null;
  GroupFINCONComment: string;
  
  // MD
  MDApprovalStatus: ApprovalStatus;
  MDApproval: string;
  MDApprovedDate: string | null;
  MDComment: string;
  
  // System Fields
  Created: string;
  Modified: string;
  CreatedBy: string;
}

export interface IPettyCashCreateRequest {
  Title: string;
  Date: string;
  AmountRequested: number;
  AccountNumber: string;
  DescriptionOfNeed: string;
  DepartmentName: string;
  CompanyName: string;
  ExpenseType: string;
  Requester: string;
}

export interface IPettyCashApproval {
  ApproverRole: PettyCashRole;
  Decision: ApprovalStatus;
  Comment: string;
  ApprovedAmount?: number;
}
