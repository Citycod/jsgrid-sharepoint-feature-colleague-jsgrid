import * as React from 'react';
import { useState } from 'react';
import {
  Stack,
  TextField,
  PrimaryButton,
  DefaultButton,
  DatePicker,
  MessageBar,
  MessageBarType,
  Spinner,
  SpinnerSize,
  Text
} from '@fluentui/react';
import { PettyCashMockService } from '../../services/PettyCashMockService';
import { IPettyCashCreateRequest } from '../../models/PettyCashModels';

export interface IPettyCashFormProps {
  service: PettyCashMockService;
  onCancel: () => void;
  onSuccess: () => void;
}

const PettyCashForm: React.FC<IPettyCashFormProps> = ({ service, onCancel, onSuccess }) => {
  const [formData, setFormData] = useState<Partial<IPettyCashCreateRequest>>({
    Title: '',
    Date: new Date().toISOString(),
    AmountRequested: undefined,
    AccountNumber: '',
    DescriptionOfNeed: '',
    DepartmentName: '',
    CompanyName: '',
    ExpenseType: '',
    Requester: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.Title?.trim()) newErrors.Title = 'Title is required';
    if (!formData.Date) newErrors.Date = 'Date is required';
    
    if (formData.AmountRequested === undefined || formData.AmountRequested === null || formData.AmountRequested <= 0) {
      newErrors.AmountRequested = 'Amount must be greater than zero';
    }
    
    if (!formData.AccountNumber?.trim()) newErrors.AccountNumber = 'Account Number is required';
    if (!formData.DescriptionOfNeed?.trim()) newErrors.DescriptionOfNeed = 'Description is required';
    if (!formData.DepartmentName?.trim()) newErrors.DepartmentName = 'Department is required';
    if (!formData.CompanyName?.trim()) newErrors.CompanyName = 'Company is required';
    if (!formData.ExpenseType?.trim()) newErrors.ExpenseType = 'Expense Type is required';
    if (!formData.Requester?.trim()) newErrors.Requester = 'Requester is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      setIsSubmitting(true);
      setSubmitError(null);
      await service.createRequest(formData as IPettyCashCreateRequest);
      onSuccess();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to submit the request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (field: keyof IPettyCashCreateRequest, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined } as any));
    }
  };

  return (
    <Stack tokens={{ childrenGap: 20 }} styles={{ root: { maxWidth: 600 } }}>
      <Text variant="xLarge">New Petty Cash Request</Text>

      {submitError && (
        <MessageBar messageBarType={MessageBarType.error}>{submitError}</MessageBar>
      )}

      <Stack tokens={{ childrenGap: 15 }}>
        <TextField 
          label="Title" 
          required 
          value={formData.Title} 
          onChange={(_, val) => handleChange('Title', val)}
          errorMessage={errors.Title}
        />
        
        <DatePicker
          label="Date"
          isRequired
          value={formData.Date ? new Date(formData.Date) : undefined}
          onSelectDate={(date) => handleChange('Date', date?.toISOString())}
          placeholder="Select a date..."
          ariaLabel="Select a date"
        />
        
        <TextField 
          label="Amount Requested (₦)" 
          required 
          type="number"
          value={formData.AmountRequested?.toString() || ''} 
          onChange={(_, val) => handleChange('AmountRequested', val ? parseFloat(val) : undefined)}
          errorMessage={errors.AmountRequested}
        />
        
        <TextField 
          label="Bank Account Number" 
          required 
          value={formData.AccountNumber} 
          onChange={(_, val) => handleChange('AccountNumber', val)}
          errorMessage={errors.AccountNumber}
        />

        <TextField 
          label="Requester Name" 
          required 
          value={formData.Requester} 
          onChange={(_, val) => handleChange('Requester', val)}
          errorMessage={errors.Requester}
        />
        
        <Stack horizontal tokens={{ childrenGap: 15 }}>
          <Stack.Item grow={1}>
            <TextField 
              label="Department Name" 
              required 
              value={formData.DepartmentName} 
              onChange={(_, val) => handleChange('DepartmentName', val)}
              errorMessage={errors.DepartmentName}
            />
          </Stack.Item>
          <Stack.Item grow={1}>
            <TextField 
              label="Company Name" 
              required 
              value={formData.CompanyName} 
              onChange={(_, val) => handleChange('CompanyName', val)}
              errorMessage={errors.CompanyName}
            />
          </Stack.Item>
        </Stack>

        <TextField 
          label="Expense Type" 
          required 
          value={formData.ExpenseType} 
          onChange={(_, val) => handleChange('ExpenseType', val)}
          errorMessage={errors.ExpenseType}
        />
        
        <TextField 
          label="Description of Need" 
          required 
          multiline 
          rows={4}
          value={formData.DescriptionOfNeed} 
          onChange={(_, val) => handleChange('DescriptionOfNeed', val)}
          errorMessage={errors.DescriptionOfNeed}
        />

      </Stack>

      <Stack horizontal tokens={{ childrenGap: 10 }}>
        <PrimaryButton 
          onClick={handleSubmit} 
          disabled={isSubmitting}
        >
          {isSubmitting ? <Spinner size={SpinnerSize.small} /> : 'Submit Request'}
        </PrimaryButton>
        <DefaultButton onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </DefaultButton>
      </Stack>
    </Stack>
  );
};

export default PettyCashForm;
