'use client';

import { FormEvent, useMemo, useState } from 'react';
import { Alert, ToastManager } from '@/components/Alert';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Input } from '@/components/Input';
import { useApi } from '@/hooks/useApi';
import apiClient from '@/lib/api';

interface EmployeeRow {
  id: string;
  employeeLoginId?: string;
  user?: { firstName?: string; lastName?: string };
}

export default function AdminEmployeeOperationsPage() {
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);

  const employeesApi = useApi<{ data?: EmployeeRow[] } | EmployeeRow[]>(
    '/employees?take=300&skip=0',
  );
  const rows = useMemo(
    () =>
      Array.isArray(employeesApi.data)
        ? employeesApi.data
        : employeesApi.data?.data || [],
    [employeesApi.data],
  );

  const [leaveReview, setLeaveReview] = useState({
    requestId: '',
    status: 'APPROVED',
    reviewRemark: '',
  });
  const [appraisal, setAppraisal] = useState({
    employeeProfileId: '',
    reviewPeriod: '',
    score: '',
    strengths: '',
    improvements: '',
  });
  const [payroll, setPayroll] = useState({
    employeeProfileId: '',
    baseSalary: '',
    hra: '',
    allowances: '',
    deductions: '',
    payrollCode: '',
  });
  const [hodTerm, setHodTerm] = useState({
    departmentId: '',
    employeeProfileId: '',
    termStartDate: '',
    termEndDate: '',
  });
  const [transfer, setTransfer] = useState({
    employeeProfileId: '',
    toDepartmentId: '',
    reason: '',
  });
  const [relieving, setRelieving] = useState({
    employeeProfileId: '',
    relievingDate: '',
    reason: '',
    fnfSettlementAmount: '',
    fnfSettlementStatus: '',
  });
  const [contract, setContract] = useState({
    employeeProfileId: '',
    sessionId: '',
    contractStartDate: '',
    contractEndDate: '',
    sessionRate: '',
    maxSessions: '',
  });
  const [contractPayment, setContractPayment] = useState({
    contractId: '',
    sessionDate: '',
    sessionsCount: '',
    amount: '',
  });
  const [conflictCheck, setConflictCheck] = useState({
    facultyMasterId: '',
  });

  const submit = async (
    key: string,
    fn: () => Promise<any>,
    successMessage: string,
  ) => {
    setLoadingKey(key);
    try {
      const response = await fn();
      setResult(response?.data?.data || response?.data || null);
      ToastManager.notify({
        type: 'success',
        title: 'Success',
        message: successMessage,
      });
    } catch (err: any) {
      ToastManager.notify({
        type: 'error',
        title: 'Failed',
        message: err?.message || 'Operation failed.',
      });
    } finally {
      setLoadingKey(null);
    }
  };

  return (
    <div className="space-y-5">
      {employeesApi.error ? (
        <Alert type="error" title="Load Failed" message={employeesApi.error.message} autoClose={false} />
      ) : null}

      <Card>
        <h2 className="text-lg font-semibold text-slate-900">Faculty Operations Console</h2>
        <p className="mt-1 text-sm text-slate-600">
          Execute faculty HR/academic operations using live employees module APIs.
        </p>
        <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
          Loaded employees: {rows.length}
        </div>
      </Card>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card>
          <h3 className="font-semibold text-slate-900">Review Leave</h3>
          <form
            className="mt-3 space-y-2"
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              submit(
                'leaveReview',
                () =>
                  apiClient.put(`/employees/faculty-leave/${leaveReview.requestId}/review`, leaveReview),
                'Leave review submitted.',
              );
            }}
          >
            <Input label="Leave Request ID" value={leaveReview.requestId} onChange={(e) => setLeaveReview((p) => ({ ...p, requestId: e.target.value }))} required />
            <label className="block text-sm font-medium text-slate-700">
              Status
              <select className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" value={leaveReview.status} onChange={(e) => setLeaveReview((p) => ({ ...p, status: e.target.value }))}>
                <option value="APPROVED">APPROVED</option>
                <option value="REJECTED">REJECTED</option>
              </select>
            </label>
            <Input label="Review Remark" value={leaveReview.reviewRemark} onChange={(e) => setLeaveReview((p) => ({ ...p, reviewRemark: e.target.value }))} />
            <Button type="submit" size="sm" isLoading={loadingKey === 'leaveReview'}>Submit Review</Button>
          </form>
        </Card>

        <Card>
          <h3 className="font-semibold text-slate-900">Appraisal</h3>
          <form className="mt-3 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            submit('appraisal', () => apiClient.post('/employees/appraisals', {
              ...appraisal,
              score: appraisal.score ? Number(appraisal.score) : undefined,
            }), 'Appraisal record created.');
          }}>
            <Input label="Employee Profile ID" value={appraisal.employeeProfileId} onChange={(e) => setAppraisal((p) => ({ ...p, employeeProfileId: e.target.value }))} required />
            <Input label="Review Period" value={appraisal.reviewPeriod} onChange={(e) => setAppraisal((p) => ({ ...p, reviewPeriod: e.target.value }))} required />
            <Input label="Score" type="number" value={appraisal.score} onChange={(e) => setAppraisal((p) => ({ ...p, score: e.target.value }))} />
            <Input label="Strengths" value={appraisal.strengths} onChange={(e) => setAppraisal((p) => ({ ...p, strengths: e.target.value }))} />
            <Input label="Improvements" value={appraisal.improvements} onChange={(e) => setAppraisal((p) => ({ ...p, improvements: e.target.value }))} />
            <Button type="submit" size="sm" isLoading={loadingKey === 'appraisal'}>Create Appraisal</Button>
          </form>
        </Card>
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card>
          <h3 className="font-semibold text-slate-900">Payroll Profile</h3>
          <form className="mt-3 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            submit('payroll', () => apiClient.put('/employees/payroll', {
              employeeProfileId: payroll.employeeProfileId,
              baseSalary: Number(payroll.baseSalary || 0),
              hra: payroll.hra ? Number(payroll.hra) : undefined,
              allowances: payroll.allowances ? Number(payroll.allowances) : undefined,
              deductions: payroll.deductions ? Number(payroll.deductions) : undefined,
              payrollCode: payroll.payrollCode || undefined,
            }), 'Payroll profile upserted.');
          }}>
            <Input label="Employee Profile ID" value={payroll.employeeProfileId} onChange={(e) => setPayroll((p) => ({ ...p, employeeProfileId: e.target.value }))} required />
            <Input label="Base Salary" type="number" value={payroll.baseSalary} onChange={(e) => setPayroll((p) => ({ ...p, baseSalary: e.target.value }))} required />
            <Input label="HRA" type="number" value={payroll.hra} onChange={(e) => setPayroll((p) => ({ ...p, hra: e.target.value }))} />
            <Input label="Allowances" type="number" value={payroll.allowances} onChange={(e) => setPayroll((p) => ({ ...p, allowances: e.target.value }))} />
            <Input label="Deductions" type="number" value={payroll.deductions} onChange={(e) => setPayroll((p) => ({ ...p, deductions: e.target.value }))} />
            <Input label="Payroll Code" value={payroll.payrollCode} onChange={(e) => setPayroll((p) => ({ ...p, payrollCode: e.target.value }))} />
            <Button type="submit" size="sm" isLoading={loadingKey === 'payroll'}>Save Payroll</Button>
          </form>
        </Card>

        <Card>
          <h3 className="font-semibold text-slate-900">HOD Term Assignment</h3>
          <form className="mt-3 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            submit('hodTerm', () => apiClient.post('/employees/hod-terms', {
              ...hodTerm,
              termEndDate: hodTerm.termEndDate || undefined,
            }), 'HOD term assigned.');
          }}>
            <Input label="Department ID" value={hodTerm.departmentId} onChange={(e) => setHodTerm((p) => ({ ...p, departmentId: e.target.value }))} required />
            <Input label="Employee Profile ID" value={hodTerm.employeeProfileId} onChange={(e) => setHodTerm((p) => ({ ...p, employeeProfileId: e.target.value }))} required />
            <Input label="Term Start Date" type="date" value={hodTerm.termStartDate} onChange={(e) => setHodTerm((p) => ({ ...p, termStartDate: e.target.value }))} required />
            <Input label="Term End Date" type="date" value={hodTerm.termEndDate} onChange={(e) => setHodTerm((p) => ({ ...p, termEndDate: e.target.value }))} />
            <Button type="submit" size="sm" isLoading={loadingKey === 'hodTerm'}>Assign HOD</Button>
          </form>
        </Card>
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card>
          <h3 className="font-semibold text-slate-900">Transfer / Relieving</h3>
          <form className="mt-3 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            submit('transfer', () => apiClient.put(`/employees/${transfer.employeeProfileId}/transfer`, {
              toDepartmentId: transfer.toDepartmentId,
              reason: transfer.reason || undefined,
            }), 'Faculty transferred.');
          }}>
            <Input label="Employee Profile ID" value={transfer.employeeProfileId} onChange={(e) => setTransfer((p) => ({ ...p, employeeProfileId: e.target.value }))} required />
            <Input label="To Department ID" value={transfer.toDepartmentId} onChange={(e) => setTransfer((p) => ({ ...p, toDepartmentId: e.target.value }))} required />
            <Input label="Transfer Reason" value={transfer.reason} onChange={(e) => setTransfer((p) => ({ ...p, reason: e.target.value }))} />
            <Button type="submit" size="sm" isLoading={loadingKey === 'transfer'}>Transfer Faculty</Button>
          </form>
          <form className="mt-4 space-y-2 border-t border-slate-200 pt-4" onSubmit={(e) => {
            e.preventDefault();
            submit('relieving', () => apiClient.post(`/employees/${relieving.employeeProfileId}/relieving`, {
              relievingDate: relieving.relievingDate,
              reason: relieving.reason || undefined,
              fnfSettlementAmount: relieving.fnfSettlementAmount ? Number(relieving.fnfSettlementAmount) : undefined,
              fnfSettlementStatus: relieving.fnfSettlementStatus || undefined,
            }), 'Relieving/FnF record saved.');
          }}>
            <Input label="Employee Profile ID" value={relieving.employeeProfileId} onChange={(e) => setRelieving((p) => ({ ...p, employeeProfileId: e.target.value }))} required />
            <Input label="Relieving Date" type="date" value={relieving.relievingDate} onChange={(e) => setRelieving((p) => ({ ...p, relievingDate: e.target.value }))} required />
            <Input label="Reason" value={relieving.reason} onChange={(e) => setRelieving((p) => ({ ...p, reason: e.target.value }))} />
            <Input label="FnF Amount" type="number" value={relieving.fnfSettlementAmount} onChange={(e) => setRelieving((p) => ({ ...p, fnfSettlementAmount: e.target.value }))} />
            <Input label="FnF Status" value={relieving.fnfSettlementStatus} onChange={(e) => setRelieving((p) => ({ ...p, fnfSettlementStatus: e.target.value }))} />
            <Button type="submit" size="sm" isLoading={loadingKey === 'relieving'}>Save Relieving</Button>
          </form>
        </Card>

        <Card>
          <h3 className="font-semibold text-slate-900">Visiting Faculty Contracts</h3>
          <form className="mt-3 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            submit('contract', () => apiClient.post('/employees/visiting-contracts', {
              employeeProfileId: contract.employeeProfileId,
              sessionId: contract.sessionId || undefined,
              contractStartDate: contract.contractStartDate,
              contractEndDate: contract.contractEndDate,
              sessionRate: Number(contract.sessionRate || 0),
              maxSessions: contract.maxSessions ? Number(contract.maxSessions) : undefined,
            }), 'Visiting contract created.');
          }}>
            <Input label="Employee Profile ID" value={contract.employeeProfileId} onChange={(e) => setContract((p) => ({ ...p, employeeProfileId: e.target.value }))} required />
            <Input label="Session ID" value={contract.sessionId} onChange={(e) => setContract((p) => ({ ...p, sessionId: e.target.value }))} />
            <Input label="Start Date" type="date" value={contract.contractStartDate} onChange={(e) => setContract((p) => ({ ...p, contractStartDate: e.target.value }))} required />
            <Input label="End Date" type="date" value={contract.contractEndDate} onChange={(e) => setContract((p) => ({ ...p, contractEndDate: e.target.value }))} required />
            <Input label="Session Rate" type="number" value={contract.sessionRate} onChange={(e) => setContract((p) => ({ ...p, sessionRate: e.target.value }))} required />
            <Input label="Max Sessions" type="number" value={contract.maxSessions} onChange={(e) => setContract((p) => ({ ...p, maxSessions: e.target.value }))} />
            <Button type="submit" size="sm" isLoading={loadingKey === 'contract'}>Create Contract</Button>
          </form>
          <form className="mt-4 space-y-2 border-t border-slate-200 pt-4" onSubmit={(e) => {
            e.preventDefault();
            submit('contractPayment', () => apiClient.post(`/employees/visiting-contracts/${contractPayment.contractId}/payments`, {
              sessionDate: contractPayment.sessionDate,
              sessionsCount: Number(contractPayment.sessionsCount || 1),
              amount: contractPayment.amount ? Number(contractPayment.amount) : undefined,
            }), 'Visiting faculty payment added.');
          }}>
            <Input label="Contract ID" value={contractPayment.contractId} onChange={(e) => setContractPayment((p) => ({ ...p, contractId: e.target.value }))} required />
            <Input label="Session Date" type="date" value={contractPayment.sessionDate} onChange={(e) => setContractPayment((p) => ({ ...p, sessionDate: e.target.value }))} required />
            <Input label="Sessions Count" type="number" value={contractPayment.sessionsCount} onChange={(e) => setContractPayment((p) => ({ ...p, sessionsCount: e.target.value }))} required />
            <Input label="Amount (optional)" type="number" value={contractPayment.amount} onChange={(e) => setContractPayment((p) => ({ ...p, amount: e.target.value }))} />
            <Button type="submit" size="sm" isLoading={loadingKey === 'contractPayment'}>Add Payment</Button>
          </form>
        </Card>
      </section>

      <Card>
        <h3 className="font-semibold text-slate-900">Timetable Conflict Detection</h3>
        <form className="mt-3 flex flex-wrap items-end gap-3" onSubmit={(e) => {
          e.preventDefault();
          submit('conflict', () => apiClient.get(`/employees/faculty/${conflictCheck.facultyMasterId}/timetable-conflicts`), 'Conflict scan completed.');
        }}>
          <div className="min-w-[280px]">
            <Input label="Faculty Master ID" value={conflictCheck.facultyMasterId} onChange={(e) => setConflictCheck({ facultyMasterId: e.target.value })} required />
          </div>
          <Button type="submit" isLoading={loadingKey === 'conflict'}>Run Conflict Check</Button>
        </form>
      </Card>

      <Card>
        <h3 className="font-semibold text-slate-900">Operation Output</h3>
        <pre className="mt-3 max-h-96 overflow-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
          {JSON.stringify(result || {}, null, 2)}
        </pre>
      </Card>
    </div>
  );
}
