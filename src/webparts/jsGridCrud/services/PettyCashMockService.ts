import { WebPartContext } from '@microsoft/sp-webpart-base';
import { 
  IPettyCashRequest, 
  IPettyCashCreateRequest, 
  IPettyCashApproval,
  PettyCashStatus 
} from '../models/PettyCashModels';

export class PettyCashMockService {
  private static mockData: IPettyCashRequest[] = [];
  private static currentId = 1;

  constructor(private readonly context: WebPartContext) {}

  public async getRequests(): Promise<IPettyCashRequest[]> {
    return Promise.resolve([...PettyCashMockService.mockData]);
  }

  public async getRequestById(id: number): Promise<IPettyCashRequest | null> {
    const request = PettyCashMockService.mockData.find(r => r.Id === id);
    return Promise.resolve(request || null);
  }

  public async createRequest(item: IPettyCashCreateRequest): Promise<IPettyCashRequest> {
    const newRequest: IPettyCashRequest = {
      ...item,
      Id: PettyCashMockService.currentId++,
      AmountApproved: 0,
      Status: 'Pending Internal Audit',
      InternalAuditApprovedStatus: 'Pending',
      InternalAuditApproval: '',
      InternalAuditApprovedDate: null,
      InternalAuditComment: '',
      GroupFINCONApprovedStatus: 'Pending',
      GroupFINCONApproval: '',
      GroupFINCONApprovedDate: null,
      GroupFINCONComment: '',
      MDApprovalStatus: 'Pending',
      MDApproval: '',
      MDApprovedDate: null,
      MDComment: '',
      Created: new Date().toISOString(),
      Modified: new Date().toISOString(),
      CreatedBy: this.context.pageContext.user.email
    };
    
    PettyCashMockService.mockData.push(newRequest);
    console.log(`[MOCK] Created Petty Cash Request ID: ${newRequest.Id}. Notification sent to Internal Audit.`);
    return Promise.resolve(newRequest);
  }

  public async updateRequest(id: number, item: Partial<IPettyCashRequest>): Promise<void> {
    const index = PettyCashMockService.mockData.findIndex(r => r.Id === id);
    if (index !== -1) {
      PettyCashMockService.mockData[index] = {
        ...PettyCashMockService.mockData[index],
        ...item,
        Modified: new Date().toISOString()
      };
    }
    return Promise.resolve();
  }

  public async approveRequest(id: number, approval: IPettyCashApproval): Promise<void> {
    const request = await this.getRequestById(id);
    if (!request) throw new Error('Request not found');

    const update: Partial<IPettyCashRequest> = {};
    const dateNow = new Date().toISOString();

    if (approval.Decision === 'Rejected') {
      update.Status = 'Rejected';
      
      switch (approval.ApproverRole) {
        case 'AUD':
          update.InternalAuditApprovedStatus = 'Rejected';
          update.InternalAuditApproval = 'Rejected';
          update.InternalAuditApprovedDate = dateNow;
          update.InternalAuditComment = approval.Comment;
          break;
        case 'GFC':
          update.GroupFINCONApprovedStatus = 'Rejected';
          update.GroupFINCONApproval = 'Rejected';
          update.GroupFINCONApprovedDate = dateNow;
          update.GroupFINCONComment = approval.Comment;
          break;
        case 'MD':
          update.MDApprovalStatus = 'Rejected';
          update.MDApproval = 'Rejected';
          update.MDApprovedDate = dateNow;
          update.MDComment = approval.Comment;
          break;
      }
      
      console.log(`[MOCK] Request ${id} Rejected by ${approval.ApproverRole}. Notification sent to Requester. STOPPING WORKFLOW.`);
    } else if (approval.Decision === 'Approved') {
      switch (approval.ApproverRole) {
        case 'AUD':
          update.InternalAuditApprovedStatus = 'Approved';
          update.InternalAuditApproval = 'Approved';
          update.InternalAuditApprovedDate = dateNow;
          update.InternalAuditComment = approval.Comment;
          update.Status = 'Pending Group FINCON';
          console.log(`[MOCK] Request ${id} Approved by AUD. Notification sent to Group FINCON.`);
          break;
        case 'GFC':
          update.GroupFINCONApprovedStatus = 'Approved';
          update.GroupFINCONApproval = 'Approved';
          update.GroupFINCONApprovedDate = dateNow;
          update.GroupFINCONComment = approval.Comment;
          update.Status = 'Pending MD';
          console.log(`[MOCK] Request ${id} Approved by GFC. Notification sent to MD.`);
          break;
        case 'MD':
          update.MDApprovalStatus = 'Approved';
          update.MDApproval = 'Approved';
          update.MDApprovedDate = dateNow;
          update.MDComment = approval.Comment;
          update.Status = 'Pending Accounts';
          if (approval.ApprovedAmount !== undefined) {
            update.AmountApproved = approval.ApprovedAmount;
          }
          console.log(`[MOCK] Request ${id} Approved by MD. Notification sent to Accounts.`);
          break;
        case 'ACCT':
          update.Status = 'Completed';
          console.log(`[MOCK] Request ${id} Completed by Accounts. Notification sent to Requester.`);
          break;
      }
    }

    await this.updateRequest(id, update);
  }
}
