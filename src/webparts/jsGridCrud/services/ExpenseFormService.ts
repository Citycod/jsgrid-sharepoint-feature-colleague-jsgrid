import {
    SPHttpClient,
    SPHttpClientResponse
  } from '@microsoft/sp-http';
  
  import { WebPartContext } from '@microsoft/sp-webpart-base';
  
  
  /*
   * Represents the fields that we currently display
   * in the jsGrid.
   */
  export interface IExpenseFormItem {
    Id: number;
    Title: string;
    CompanyName: string;
    Status: string;
    ExpenseType: string;
    ExpenseCode: string;
    ExpenseAmount: number;
    Requester: string;
    TypeofRequest: string;
    BankAccountNo: string;
    BankName: string;
    Date: string;
  }
  
  
  /*
   * Represents the information required when
   * creating a new ExpenseForm item.
   *
   * Notice that Id is NOT included because
   * SharePoint generates the ID automatically.
   */
  export interface ICreateExpenseFormItem {
    Title: string;
    CompanyName: string;
    Status: string;
    ExpenseType: string;
    ExpenseCode: string;
    ExpenseAmount: number;
    Requester: string;
    TypeofRequest: string;
    BankAccountNo: string;
    BankName: string;
    Date: string;
  }
  
  /*
 * ============================================================
 * USER LIST
 * ============================================================
 *
 * Represents the approval/user information stored
 * in the UserList SharePoint List.
 */
export interface IUserListItem {
  Id: number;
  Title: string;
  Department: string;
  Active: boolean;
  PostHeld: string;
  UserName: string;
  Department0: string;
  Roles: string;
  Dept: string;
  Location: string;

  SO: string;
  GMD: string;
  ACCT: string;
  BDS: string;
  MD: string;
  GFC: string;
  FC: string;
  CO: string;
  HBD: string;
  BDO: string;
  OP: string;
  LG: string;
  AUD: string;
  ED: string;
  IT: string;

  UserId?: {
    Id: number;
    Title: string;
    EMail: string;
  };

  AUDUser?: {
    Id: number;
    Title: string;
    EMail: string;
  };

  BDOUser?: {
    Id: number;
    Title: string;
    EMail: string;
  };

  BDSUser?: {
    Id: number;
    Title: string;
    EMail: string;
  };

  EDUser?: {
    Id: number;
    Title: string;
    EMail: string;
  };

  FCUser?: {
    Id: number;
    Title: string;
    EMail: string;
  };

  GMDUser?: {
    Id: number;
    Title: string;
    EMail: string;
  };

  HBDUser?: {
    Id: number;
    Title: string;
    EMail: string;
  };

  MDUser?: {
    Id: number;
    Title: string;
    EMail: string;
  };

  SOUser?: {
    Id: number;
    Title: string;
    EMail: string;
  };
}

  export class ExpenseFormService {
  
    /*
     * SharePoint List name.
     */
    private readonly listTitle: string = 'ExpenseForm';
  
  
    constructor(
      private readonly context: WebPartContext
    ) {}
  
  
    /*
     * ============================================================
     * READ
     * ============================================================
     *
     * Retrieves ExpenseForm records from SharePoint.
     */
    public async getExpenses(): Promise<IExpenseFormItem[]> {
  
      const siteUrl = 'https://sterlingassetng.sharepoint.com/sites/workflows';
      const url =  `${siteUrl}` +
        `/_api/web/lists/getbytitle('${this.listTitle}')/items` +
        `?$select=Id,Title,CompanyName,Status,ExpenseType,ExpenseCode,` +
        `ExpenseAmount,Requester,TypeofRequest,BankAccountNo,BankName,Date` +
        `&$orderby=Date desc`;
    
      const response: SPHttpClientResponse =
        await this.context.spHttpClient.get(
          url,
          SPHttpClient.configurations.v1,
          {
            headers: {
              'Accept': 'application/json;odata=nometadata'
            }
          }
        );
  
  
      if (!response.ok) {
  
        throw new Error(
          `Failed to retrieve ExpenseForm records. ` +
          `HTTP ${response.status}: ${response.statusText}`
        );
      }
  
  
      const data = await response.json();
  
  
      return data.value as IExpenseFormItem[];
    }
  
    /*
 * ============================================================
 * USER LIST LOOKUP
 * ============================================================
 *
 * Retrieves active users from the UserList SharePoint List.
 */
public async getUsers(): Promise<IUserListItem[]> {

  const siteUrl =
    'https://sterlingassetng.sharepoint.com/sites/workflows';

  const url =
    `${siteUrl}` +
    `/_api/web/lists/getbytitle('UserList')/items` +
    `?$select=` +
    `Id,Title,Active,UserName,PostHeld,Department,Roles,Dept,Location,` +
    `SO,GMD,ACCT,BDS,MD,GFC,FC,CO,HBD,BDO,OP,LG,AUD,ED,IT,` +
    `UserId/Id,UserId/Title,UserId/EMail,` +
    `AUDUser/Id,AUDUser/Title,AUDUser/EMail,` +
    `BDOUser/Id,BDOUser/Title,BDOUser/EMail,` +
    `BDSUser/Id,BDSUser/Title,BDSUser/EMail,` +
    `EDUser/Id,EDUser/Title,EDUser/EMail,` +
    `FCUser/Id,FCUser/Title,FCUser/EMail,` +
    `GMDUser/Id,GMDUser/Title,GMDUser/EMail,` +
    `HBDUser/Id,HBDUser/Title,HBDUser/EMail,` +
    `MDUser/Id,MDUser/Title,MDUser/EMail,` +
    `SOUser/Id,SOUser/Title,SOUser/EMail` +
    `&$expand=` +
    `UserId,AUDUser,BDOUser,BDSUser,EDUser,FCUser,GMDUser,HBDUser,MDUser,SOUser` +
    //`&$filter=Active eq 1` +
    `&$orderby=UserName asc`;

  const response: SPHttpClientResponse =
    await this.context.spHttpClient.get(
      url,
      SPHttpClient.configurations.v1,
      {
        headers: {
          'Accept': 'application/json;odata=nometadata'
        }
      }
    );

  if (!response.ok) {

    const errorText = await response.text();

    throw new Error(
      `Failed to retrieve UserList records. ` +
      `HTTP ${response.status}: ${response.statusText}. ` +
      `${errorText}`
    );
  }

  const data = await response.json();

  return data.value as IUserListItem[];
}

    /*
     * ============================================================
     * CREATE
     * ============================================================
     *
     * Creates a new record in the ExpenseForm SharePoint List.
     */
    public async createExpense(
      item: ICreateExpenseFormItem
    ): Promise<IExpenseFormItem> {
  
      const siteUrl = 'https://sterlingassetng.sharepoint.com/sites/workflows';
      const url = `${siteUrl}` + `/_api/web/lists/getbytitle('${this.listTitle}')/items`;
  
      /*
       * Data being sent to SharePoint.
       *
       * SharePoint will automatically generate:
       *
       * - Id
       * - Created
       * - Modified
       * - Created By
       * - Modified By
       */
      const body = {
        Title: item.Title,
        CompanyName: item.CompanyName,
        Status: item.Status,
        ExpenseType: item.ExpenseType,
        ExpenseCode: item.ExpenseCode,
        ExpenseAmount: item.ExpenseAmount,
        Requester: item.Requester,
        TypeofRequest: item.TypeofRequest,
        BankAccountNo: item.BankAccountNo,
        BankName: item.BankName,
        Date: item.Date
      };
  
  
      /*
       * Send POST request to SharePoint.
       */
      const response: SPHttpClientResponse =
        await this.context.spHttpClient.post(
          url,
          SPHttpClient.configurations.v1,
          {
            headers: {
  
              'Accept': 'application/json;odata=nometadata',
              'Content-Type': 'application/json;odata=nometadata'
            },
  
            body: JSON.stringify(body)
          }
        );
  
  
      /*
       * Check whether SharePoint accepted
       * the request.
       */
      if (!response.ok) {
  
        const errorText = await response.text();
  
        throw new Error(
          `Failed to create ExpenseForm record. ` +
          `HTTP ${response.status}: ${response.statusText}. ` +
          `${errorText}`
        );
      }
  
      /*
       * SharePoint returns the newly-created
       * record in the response.
       */
      const data = await response.json();
      return data as IExpenseFormItem;
    }
    public async updateExpense(
        id: number,
        item: ICreateExpenseFormItem
      ): Promise<void> {
      
        const siteUrl = 'https://sterlingassetng.sharepoint.com/sites/workflows';      
        const url = `${siteUrl}` + `/_api/web/lists/getbytitle('${this.listTitle}')/items(${id})`;
        const response: SPHttpClientResponse =
          await this.context.spHttpClient.post(
            url,
            SPHttpClient.configurations.v1,
            {
              headers: {
                'Accept': 'application/json;odata=nometadata',
                'Content-Type': 'application/json;odata=nometadata',
                'IF-MATCH': '*',
                'X-HTTP-Method': 'MERGE'
              },
              body: JSON.stringify({
                Title: item.Title,
                CompanyName: item.CompanyName,
                Status: item.Status,
                ExpenseType: item.ExpenseType,
                ExpenseCode: item.ExpenseCode,
                ExpenseAmount: item.ExpenseAmount,
                Requester: item.Requester,
                TypeofRequest: item.TypeofRequest,
                BankAccountNo: item.BankAccountNo,
                BankName: item.BankName,
                Date: item.Date
                  ? new Date(item.Date).toISOString()
                  : null
              })
            }
          );
      
        if (!response.ok) {
      
          const errorText = await response.text();      
          throw new Error(
            `Failed to update ExpenseForm record. ` +
            `HTTP ${response.status}: ${response.statusText}. ` + `${errorText}`
          );
        }
      }
      public async deleteExpense(
        id: number
      ): Promise<void> {
     
        const siteUrl = 'https://sterlingassetng.sharepoint.com/sites/workflows';    
        const url = `${siteUrl}` + `/_api/web/lists/getbytitle('${this.listTitle}')/items(${id})`;
        const response: SPHttpClientResponse =
          await this.context.spHttpClient.post(
            url,
            SPHttpClient.configurations.v1,
            {
              headers: {
                'Accept': 'application/json;odata=nometadata',
                'IF-MATCH': '*',
                'X-HTTP-Method': 'DELETE'
              }
            }
          );
      
        if (!response.ok) {     
          const errorText = await response.text();   
          throw new Error(
            `Failed to delete ExpenseForm record. ` +
            `HTTP ${response.status}: ${response.statusText}. ` +
            `${errorText}`
          );
        }
      }
  }
  
  