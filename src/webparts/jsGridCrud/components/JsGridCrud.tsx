import * as React from 'react';
import $ from 'jquery';
import { Icon } from '@fluentui/react/lib/Icon';

// Load jsGrid
import styles from './JsGridCrud.module.scss';
import 'jsgrid/dist/jsgrid.min.css';
import 'jsgrid/dist/jsgrid-theme.min.css';
import { IJsGridCrudProps } from './IJsGridCrudProps';
import {
  ExpenseFormService,
  IExpenseFormItem,
  ICreateExpenseFormItem
} from '../services/ExpenseFormService';
import {
  UserListService,
  IUserListItem
} from '../services/UserListService';

(window as any).jQuery = $;
(window as any).$ = $;
require('jsgrid');

// Make jsGrid available on jQuery
declare global {
  interface JQuery {
    jsGrid(options?: any): JQuery;
  }
}
const JsGridCrud: React.FC<IJsGridCrudProps> = (props) => {
 const gridRef = React.useRef<HTMLDivElement>(null);
   /*
   * Controls whether the Create Expense form is displayed.
   */
   const [showCreateForm, setShowCreateForm] = React.useState(false);

   /*
    * Prevents the Save button from being clicked
    * multiple times while SharePoint is processing.
    */
   const [saving, setSaving] = React.useState(false);
 
   /*
    * Displays success/error messages from the
    * Create operation.
    */
   const [message, setMessage] = React.useState<string>('');

   const [editingId, setEditingId] = React.useState<number | null>(null);
   
     /*
   * Data entered into the Create Expense form.
   */
  const [formData, setFormData] =
  React.useState<ICreateExpenseFormItem>({
    Title: '',
    CompanyName: '',
    Status: 'Pending',
    ExpenseType: '',
    ExpenseCode: '',
    ExpenseAmount: 0,
    Requester: '',
    TypeofRequest: '',
    BankAccountNo: '',
    BankName: '',
    Date: ''
  });

      /*
   * Updates one field in the Create form.
   */
  const handleFormChange = (
    field: keyof ICreateExpenseFormItem,
    value: string | number
  ): void => {

    setFormData((previous) => ({
      ...previous,
      [field]: value
    }));
  };


   /*
   * Creates a new ExpenseForm record in SharePoint.
   */
    const handleCreateExpense = async (): Promise<void> => {

      /*
       * Clear previous message.
       */
      setMessage('');
  
  
      /*
       * Basic validation.
       */
      if (!formData.Title.trim()) {
  
        setMessage(
          'Please enter the Expense Description.'
        );
  
        return;
      }
  
  
      if (!formData.CompanyName.trim()) {
  
        setMessage(
          'Please enter the Company Name.'
        );
  
        return;
      }
  
  
      if (!formData.ExpenseType.trim()) {
  
        setMessage(
          'Please enter the Expense Type.'
        );
  
        return;
      }
  
  
      if (!formData.ExpenseAmount ||
          formData.ExpenseAmount <= 0) {
  
        setMessage(
          'Please enter a valid Expense Amount.'
        );
  
        return;
      }
  
  
      try {
  
        setSaving(true);
  
  
        /*
         * Create the service using the current
         * SharePoint context.
         */
        const service = new ExpenseFormService(props.context);
  
        /*
         * Send the record to SharePoint.
         */
        if (editingId === null) {

          await service.createExpense(formData);
        
        } else {
          await service.updateExpense(
            editingId,
            formData
          );
        }
  
        /*
         * Inform the user that creation succeeded.
         */
        setMessage(
          editingId === null
            ? 'Expense created successfully.'
            : 'Expense updated successfully.'
        );
  
        /*
         * Close the Create form.
         */
        setShowCreateForm(false);
       // setEditingId(null);
       /*
      * Refresh jsGrid with the latest
      * SharePoint data.
      */
      await loadGrid();
       
        /*
         * Reset the form.
         */
        setFormData({
          Title: '',
          CompanyName: '',
          Status: 'Pending',
          ExpenseType: '',
          ExpenseCode: '',
          ExpenseAmount: 0,
          Requester: '',
          TypeofRequest: '',
          BankAccountNo: '',
          BankName: '',
          Date: ''
        });
  
      }
      catch (error) {
  
        console.error(
          'Create Expense error:',
          error
        );
  
        setMessage(
          error instanceof Error
            ? error.message
            : 'Failed to create the expense.'
        );
  
      }
      finally {
  
        setSaving(false);
      }
    };
    
    const handleDeleteExpense = async (
      item: IExpenseFormItem
    ): Promise<void> => {
    
      /*
       * Confirm before deleting.
       */
      const confirmed = window.confirm(
        `Are you sure you want to delete this expense?\n\n` +
        `Expense: ${item.Title}\n` +
        `Company: ${item.CompanyName}\n` +
        `Amount: ${Number(item.ExpenseAmount || 0).toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        })}\n\n` +
        `This action cannot be undone.`
      );
    
      if (!confirmed) {
        return;
      }
    
      try {
    
        setMessage('');
    
        setSaving(true);
    
        const service =
          new ExpenseFormService(props.context);
    
        /*
         * Delete the SharePoint record.
         */
        await service.deleteExpense(item.Id);
    
        /*
         * Inform the user.
         */
        setMessage(
          'Expense deleted successfully.'
        );
    
        /*
         * Refresh the jsGrid.
         */
        await loadGrid();
    
      }
      catch (error) {
    
        console.error(
          'Delete Expense error:',
          error
        );
    
        setMessage(
          error instanceof Error
            ? error.message
            : 'Failed to delete the expense.'
        );
    
      }
      finally {
    
        setSaving(false);
    
      }
    };

  const loadGrid = async (): Promise<void> => {
    try {
      const service = new ExpenseFormService(props.context);
      const data = await service.getExpenses();
      console.log('ExpenseForm records:', data);
	  // Destroy the existing grid before rebuilding it
		if (gridRef.current) {
		  try {
			($(gridRef.current) as any).jsGrid("destroy");
		  } catch {
			// Ignore if grid does not exist yet
		  }
		}
      ($(gridRef.current!) as any).jsGrid({
        width: "100%",
        height: "600px",
        inserting: false,
        editing: false,
        sorting: true,
        paging: true,
        filtering: true,
        autoload: true,
        pageSize: 15,
        pageButtonCount: 5,
        heading: true,
        selecting: true,
        //data: data,
        controller: {

          loadData: (filter: any) => {
        
            let filteredData = [...data];
        
            Object.keys(filter).forEach((fieldName) => {
        
              const filterValue = filter[fieldName];
        
              if (
                filterValue === undefined ||
                filterValue === null ||
                String(filterValue).trim() === ""
              ) {
                return;
              }
        
              const searchValue = String(filterValue)
                .toLowerCase()
                .trim();
        
              filteredData = filteredData.filter((item: any) => {
        
                const itemValue = item[fieldName];
        
                if (
                  itemValue === undefined ||
                  itemValue === null
                ) {
                  return false;
                }
        
                /*
                 * Special handling for SharePoint Date field.
                 *
                 * SharePoint normally returns something similar to:
                 *
                 * 2022-07-19T00:00:00Z
                 *
                 * But the grid displays:
                 *
                 * 19/07/2022
                 */
                if (fieldName === "Date") {
        
                  const dateValue = new Date(itemValue);
        
                  if (isNaN(dateValue.getTime())) {
                    return false;
                  }
        
                  const formattedDate =
                    dateValue.toLocaleDateString("en-GB");
        
                  const rawDate =
                    String(itemValue).toLowerCase();
        
                  return (
                    formattedDate
                      .toLowerCase()
                      .includes(searchValue) ||
        
                    rawDate.includes(searchValue)
                  );
                }
        
                return String(itemValue)
                  .toLowerCase()
                  .includes(searchValue);
              });
            });
        
            return filteredData;
          }
        },
        fields: [
          {
            name: "Actions",
            title: "Actions",
            width: 100,
            sorting: false,
            filtering: false,
          
            itemTemplate: (
              _value: unknown,
              item: IExpenseFormItem
            ) => {
          
              const container = $("<div>")
                .addClass(styles.actionButtons);
          
              /*
               * EDIT BUTTON
               */
              $("<button>")
                .attr("type", "button")
                .attr("title", "Edit Expense")
                .addClass(styles.editButton)
                .append(
                  $('<span>')
                    .addClass(styles.editIcon)
                    .text('✎')
                )
                .on("click", () => {
          
                  setEditingId(item.Id);
          
                  setFormData({
                    Title: item.Title || '',
                    CompanyName: item.CompanyName || '',
                    Status: item.Status || 'Pending',
                    ExpenseType: item.ExpenseType || '',
                    ExpenseCode: item.ExpenseCode || '',
                    ExpenseAmount: item.ExpenseAmount || 0,
                    Requester: item.Requester || '',
                    TypeofRequest: item.TypeofRequest || '',
                    BankAccountNo: item.BankAccountNo || '',
                    BankName: item.BankName || '',
                    Date: item.Date
                      ? item.Date.substring(0, 10)
                      : ''
                  });
          
                  setMessage('');
                  setShowCreateForm(true);
                })
                .appendTo(container);
          
          
              /*
               * DELETE BUTTON
               */
              $("<button>")
                .attr("type", "button")
                .attr("title", "Delete Expense")
                .addClass(styles.deleteButton)
                .append(
                  $('<span>')
                    .addClass(styles.deleteIcon)
                    .text('🗑')
                )
                .on("click", () => {
          
                  void handleDeleteExpense(item);
          
                })
                .appendTo(container);
          
          
              return container;
            }
          },   
          {
            name: "Date",
            title: "Date",
            type: "text",
            width: 100,
            align: "center",
            filtering: true,
            sorting: true,         
            itemTemplate: (value: string) => {
              if (!value) {
                return "";
              }
              const date = new Date(value);
              if (isNaN(date.getTime())) {
                return "";
              }
              return date.toLocaleDateString("en-GB");
            }
          },
        
          {
            name: "Title",
            title: "Expense Description",
            type: "text",
            filtering: true,
            sorting: true,
            width: 220
          },
        
          {
            name: "CompanyName",
            title: "Company",
            type: "text",
            filtering: true,
            sorting: true,
            width: 180
          },       
          {
            name: "Status",
            title: "Status",
            type: "text",
            width: 130,
            filtering: true,
            sorting: true,
          
            itemTemplate: (value: string) => {
          
              if (!value) {
                return "";
              }
          
              const status = String(value).toUpperCase();
          
              let className = styles.statusDefault;
          
              if (
                status === "CLOSED" ||
                status === "COMPLETED"
              ) {
                className = styles.statusSuccess;
              }
              else if (
                status === "REJECTED" ||
                status === "REJECT"
              ) {
                className = styles.statusDanger;
              }
              else if (
                status === "PENDING" ||
                status === "PENDING APPROVAL"
              ) {
                className = styles.statusWarning;
              }
              else if (
                status === "OPEN" ||
                status === "SUBMITTED"
              ) {
                className = styles.statusInfo;
              }
          
              return $("<span>")
                .addClass(className)
                .text(value);
            }
          },
        
          {
            name: "ExpenseType",
            title: "Expense Type",
            type: "text",
            filtering: true,
            sorting: true,
            width: 130
          },
        
          {
            name: "ExpenseCode",
            title: "Expense Code",
            type: "text",
            filtering: true,
            sorting: true,
            width: 120
          },
        
          {
            name: "ExpenseAmount",
            title: "Expense Amount",
            type: "number",
            width: 130,
            align: "right",
            filtering: true,
            sorting: true,
            itemTemplate: (value: number) => {
              if (value === null || value === undefined) {
                return "";
              }
        
              return Number(value).toLocaleString(
                undefined,
                {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                }
              );
            }
          },
        
          {
            name: "Requester",
            title: "Requester",
            type: "text",
            filtering: true,
            sorting: true,
            width: 160
          },
        
          {
            name: "TypeofRequest",
            title: "Request Type",
            type: "text",
            filtering: true,
            sorting: true,
            width: 140
          },
        
          {
            name: "BankAccountNo",
            title: "Bank Account No.",
            type: "text",
            filtering: true,
            sorting: true,
            width: 160
          },
        
          {
            name: "BankName",
            title: "Bank Name",
            type: "text",
            filtering: true,
            sorting: true,
            width: 160
          }
        ]
      });
    } catch (error) {
      console.error('jsGrid initialization error:', error);
      throw error;
    }
  };

  const testUserList = async (): Promise<void> => {
    try {
      const service = new ExpenseFormService(props.context);
        const users =  await service.getUsers();
        console.log(
        'UserList records:',
        users
      );
  
    }
    catch (error) {
      console.error(
        'UserList lookup error:',
        error
      );
  
    }
  };

  const testUserListLookup = async (): Promise<void> => {
    try {
      const service = new UserListService(props.context);
      const user =  await service.getCurrentUser();
      console.log('Current UserList record:', user );
     }
    catch (error) {
        console.error(
        'UserList lookup error:',
        error
      );
  
    }
  };

  React.useEffect(() => {

    void loadGrid();
  
    const testUsers = async (): Promise<void> => {
  
      try {
  
        const service =
          new ExpenseFormService(props.context);
  
        const users =
          await service.getUsers();
  
        console.log('==============================');
        console.log('USERLIST RECORDS');
        console.log('==============================');
  
        console.log('Total users:', users.length);
  
        console.log('Users:', users);
  
        if (users.length > 0) {
  
          console.log('FIRST USER:', users[0]);
  
          console.log('User Name:', users[0].UserName);
          console.log('UserId:', users[0].UserId);
  
          console.log('GMD:', users[0].GMD);
          console.log('GMDUser:', users[0].GMDUser);
  
          console.log('ACCT:', users[0].ACCT);
  
          console.log('MD:', users[0].MD);
          console.log('MDUser:', users[0].MDUser);
        }
  
      }
      catch (error) {
  
        console.error(
          'USERLIST LOOKUP ERROR:',
          error
        );
  
      }
    };
  
    void testUsers();
  
    return () => {
  
      if (gridRef.current) {
  
        try {
  
          ($(gridRef.current) as any).jsGrid("destroy");
  
        }
        catch {
  
          // Ignore destroy errors
  
        }
  
      }
  
    };
  
  }, [props.context]);
return (
  <div>

    {/* =====================================================
        HEADER
        ===================================================== */}

    <div className={styles.registerHeader}>

      <h2>Expense Register</h2>

      <button
        type="button"
        className={styles.newExpenseButton}
        onClick={() => {
          setMessage('');
          setEditingId(null);
        
          setFormData({
            Title: '',
            CompanyName: '',
            Status: 'Pending',
            ExpenseType: '',
            ExpenseCode: '',
            ExpenseAmount: 0,
            Requester: '',
            TypeofRequest: '',
            BankAccountNo: '',
            BankName: '',
            Date: ''
          });
        
          setShowCreateForm(true);
        }}
      >
        + New Expense
      </button>

    </div>


    {/* =====================================================
        MESSAGE
        ===================================================== */}

    {message && (

      <div className={styles.formMessage}>
        {message}
      </div>

    )}


    {/* =====================================================
        CREATE FORM
        ===================================================== */}

    {showCreateForm && (

      <div className={styles.createForm}>

        <div className={styles.formHeader}>

        <h3>
        {editingId === null
          ? 'New Expense'
          : 'Edit Expense'}
       </h3>

          <button
            type="button"
            className={styles.closeButton}
            onClick={() => {
              setShowCreateForm(false);
              void testUserListLookup();
              setMessage('');
            }}
          >
            ×
          </button>

        </div>


        <div className={styles.formGrid}>


          {/* Date */}

          <div className={styles.formField}>

            <label>
              Date
            </label>

            <input
              type="date"
              value={
                formData.Date
                  ? formData.Date.substring(0, 10)
                  : ''
              }
              onChange={(event) =>
                handleFormChange(
                  'Date',
                  event.target.value
                )
              }
            />

          </div>


          {/* Expense Description */}

          <div className={styles.formField}>

            <label>
              Expense Description *
            </label>

            <input
              type="text"
              value={formData.Title}
              onChange={(event) =>
                handleFormChange(
                  'Title',
                  event.target.value
                )
              }
              placeholder="Enter expense description"
            />

          </div>


          {/* Company */}

          <div className={styles.formField}>

            <label>
              Company *
            </label>

            <input
              type="text"
              value={formData.CompanyName}
              onChange={(event) =>
                handleFormChange(
                  'CompanyName',
                  event.target.value
                )
              }
              placeholder="Enter company"
            />

          </div>


          {/* Status */}

          <div className={styles.formField}>

            <label>
              Status
            </label>

            <select
              value={formData.Status}
              onChange={(event) =>
                handleFormChange(
                  'Status',
                  event.target.value
                )
              }
            >

              <option value="Pending">
                Pending
              </option>

              <option value="Submitted">
                Submitted
              </option>

              <option value="Open">
                Open
              </option>

            </select>

          </div>


          {/* Expense Type */}

          <div className={styles.formField}>

            <label>
              Expense Type *
            </label>

            <input
              type="text"
              value={formData.ExpenseType}
              onChange={(event) =>
                handleFormChange(
                  'ExpenseType',
                  event.target.value
                )
              }
              placeholder="Enter expense type"
            />

          </div>


          {/* Expense Code */}

          <div className={styles.formField}>

            <label>
              Expense Code
            </label>

            <input
              type="text"
              value={formData.ExpenseCode}
              onChange={(event) =>
                handleFormChange(
                  'ExpenseCode',
                  event.target.value
                )
              }
              placeholder="Enter expense code"
            />

          </div>


          {/* Expense Amount */}

          <div className={styles.formField}>

            <label>
              Expense Amount *
            </label>

            <input
              type="number"
              min="0"
              step="0.01"
              value={
                formData.ExpenseAmount || ''
              }
              onChange={(event) =>
                handleFormChange(
                  'ExpenseAmount',
                  Number(event.target.value)
                )
              }
              placeholder="0.00"
            />

          </div>


          {/* Requester */}

          <div className={styles.formField}>

            <label>
              Requester
            </label>

            <input
              type="text"
              value={formData.Requester}
              onChange={(event) =>
                handleFormChange(
                  'Requester',
                  event.target.value
                )
              }
              placeholder="Enter requester"
            />

          </div>


          {/* Request Type */}

          <div className={styles.formField}>

            <label>
              Request Type
            </label>

            <input
              type="text"
              value={formData.TypeofRequest}
              onChange={(event) =>
                handleFormChange(
                  'TypeofRequest',
                  event.target.value
                )
              }
              placeholder="Enter request type"
            />

          </div>


          {/* Bank Account */}

          <div className={styles.formField}>

            <label>
              Bank Account No.
            </label>

            <input
              type="text"
              value={formData.BankAccountNo}
              onChange={(event) =>
                handleFormChange(
                  'BankAccountNo',
                  event.target.value
                )
              }
              placeholder="Enter bank account number"
            />

          </div>


          {/* Bank Name */}

          <div className={styles.formField}>

            <label>
              Bank Name
            </label>

            <input
              type="text"
              value={formData.BankName}
              onChange={(event) =>
                handleFormChange(
                  'BankName',
                  event.target.value
                )
              }
              placeholder="Enter bank name"
            />

          </div>

        </div>


        {/* =================================================
            FORM BUTTONS
            ================================================= */}

        <div className={styles.formActions}>

          <button
            type="button"
            className={styles.cancelButton}
            disabled={saving}
            onClick={() => {
              setShowCreateForm(false);
              setMessage('');
            }}
          >
            Cancel
          </button>


          <button
            type="button"
            className={styles.saveButton}
            disabled={saving}
            onClick={() => {
              void handleCreateExpense();
            }}
          >

          {saving
            ? (editingId === null
                ? 'Saving...'
                : 'Updating...')
            : (editingId === null
                ? 'Save Expense'
                : 'Update Expense')}

          </button>

        </div>

      </div>

    )}


    {/* =====================================================
        GRID
        ===================================================== */}

    <div className={styles.gridContainer}>

      <div ref={gridRef}></div>

    </div>

  </div>
);
};
export default JsGridCrud;