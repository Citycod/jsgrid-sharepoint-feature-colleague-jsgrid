import {
    SPHttpClient,
    SPHttpClientResponse
  } from '@microsoft/sp-http';
  
  import { WebPartContext } from '@microsoft/sp-webpart-base';
  
  
  export interface IUserListItem {
  
    Id: number;
  
    Title: string;
  
    SubsidiaryName: string;
  
    Active: boolean;
  
    PostHeld: string;
  
    UserName: string;
  
    Department: string;
  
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
  
    UserId?: any;
  
    AUDUser?: any;
  
    BDOUser?: any;
  
    BDSUser?: any;
  
    EDUser?: any;
  
    FCUser?: any;
  
    GMDUser?: any;
  
    HBDUser?: any;
  
    MDUser?: any;
  
    SOUser?: any;
  }
  
  
  export class UserListService {
  
    private readonly listTitle: string = 'UserList';
  
  
    constructor(
      private readonly context: WebPartContext
    ) {}
  
  
    /**
     * Get the currently logged-in SharePoint user's
     * corresponding UserList record.
     */
    public async getCurrentUser(): Promise<IUserListItem | null> {
  
      const siteUrl =
        'https://sterlingassetng.sharepoint.com/sites/workflows';
  
  
      /*
       * Get the currently logged-in SharePoint user's
       * email address.
       */
      const currentUserEmail =
        this.context.pageContext.user.email;
  
  
      if (!currentUserEmail) {
  
        throw new Error(
          'Unable to determine the current SharePoint user email.'
        );
      }
  
  
      /*
       * Retrieve UserList records.
       *
       * We initially retrieve the fields we need for
       * routing and requester information.
       */
      const url =
        `${siteUrl}` +
        `/_api/web/lists/getbytitle('${this.listTitle}')/items` +
        `?$select=` +
        `Id,Title,SubsidiaryName,Active,PostHeld,UserName,` +
        `Department,Roles,Dept,Location,` +
        `SO,GMD,ACCT,BDS,MD,GFC,FC,CO,HBD,BDO,OP,LG,AUD,ED,IT` +
        `&$top=5000`;
  
  
      const response: SPHttpClientResponse =
        await this.context.spHttpClient.get(
          url,
          SPHttpClient.configurations.v1,
          {
            headers: {
              'Accept':
                'application/json;odata=nometadata'
            }
          }
        );
  
  
      if (!response.ok) {
  
        throw new Error(
          `Failed to retrieve UserList records. ` +
          `HTTP ${response.status}: ${response.statusText}`
        );
      }
  
  
      const data = await response.json();
  
  
      /*
       * Find the UserList record belonging to
       * the currently logged-in user.
       *
       * For this first implementation we use
       * the email address.
       */
      const currentUser =
        data.value.find(
          (item: any) => {
  
            return (
              String(item.UserName || '')
                .trim()
                .toLowerCase()
                ===
              String(currentUserEmail)
                .trim()
                .toLowerCase()
            );
          }
        );
  
  
      if (!currentUser) {
  
        console.warn(
          `No UserList record found for ${currentUserEmail}`
        );
  
        return null;
      }
  
  
      return currentUser as IUserListItem;
    }
  }