'use client';

import { useMemo, useState } from 'react';
import { Alert } from '@/components/Alert';
import { Button } from '@/components/Button';
import { Card, MetricCard } from '@/components/Card';
import { useApi } from '@/hooks/useApi';
import apiClient from '@/lib/api';
import {
  BarChart3,
  Briefcase,
  GraduationCap,
  Package,
  Users,
} from 'lucide-react';

interface LiveKpis {
  totalEnrolledStudentsToday?: number;
  attendancePercentToday?: number;
  feeCollectedToday?: number;
  pendingApprovalsCount?: number;
}

export default function AdminReportsPage() {
  const [customEntity, setCustomEntity] = useState('students');
  const [customFormat, setCustomFormat] = useState<'xlsx' | 'json'>('xlsx');
  const [customReportData, setCustomReportData] = useState<any>(null);
  const [loadingCustom, setLoadingCustom] = useState(false);

  const kpiApi = useApi<LiveKpis>('/admin-control/analytics/live-kpis', {
    staleTimeMs: 5000,
    refetchIntervalMs: 10000,
  });
  const examApi = useApi<any>('/admin-control/analytics/exam-results');
  const deptApi = useApi<any>(
    '/admin-control/analytics/departments/comparative-performance',
  );
  const attritionApi = useApi<any>('/admin-control/reports/attrition');
  const placementApi = useApi<any>('/admin-control/reports/tnp-placement');
  const facultyLoadApi = useApi<any>(
    '/admin-control/reports/faculty-workload-utilization',
  );
  const inventoryApi = useApi<any>(
    '/admin-control/reports/inventory-consumption',
  );
  const naacAisheApi = useApi<any>(
    '/admin-control/reports/naac-aishe-template',
  );

  const error =
    kpiApi.error ||
    examApi.error ||
    deptApi.error ||
    attritionApi.error ||
    placementApi.error ||
    facultyLoadApi.error ||
    inventoryApi.error;

  const kpis = kpiApi.data || {};

  const topStats = useMemo(
    () => ({
      studentsToday: Number(kpis.totalEnrolledStudentsToday || 0),
      attendance: Number(kpis.attendancePercentToday || 0),
      feeToday: Number(kpis.feeCollectedToday || 0),
      pending: Number(kpis.pendingApprovalsCount || 0),
    }),
    [kpis],
  );

  const runCustomReport = async () => {
    setLoadingCustom(true);
    try {
      const response = await apiClient.get(
        '/admin-control/reports/custom-builder',
        {
          params: {
            entity: customEntity,
            format: customFormat,
          },
        },
      );
      setCustomReportData(response.data?.data || response.data);
    } finally {
      setLoadingCustom(false);
    }
  };

  return (
    <div className="space-y-5">
      {error ? (
        <Alert
          type="error"
          title="Report Load Failed"
          message={error.message}
          autoClose={false}
        />
      ) : null}

      <section className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <MetricCard
          title="Enrolled Today"
          value={topStats.studentsToday}
          subtitle="Live admissions conversion"
          icon={Users}
          tone="neutral"
        />
        <MetricCard
          title="Attendance % Today"
          value={`${topStats.attendance.toFixed(1)}%`}
          subtitle="Institution-wide daily attendance"
          icon={BarChart3}
          tone="success"
        />
        <MetricCard
          title="Fee Collected Today"
          value={new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
          }).format(topStats.feeToday)}
          subtitle="All payment channels"
          icon={GraduationCap}
          tone="warning"
        />
        <MetricCard
          title="Pending Approvals"
          value={topStats.pending}
          subtitle="Workflow queue load"
          icon={Briefcase}
          tone="danger"
        />
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card>
          <h2 className="text-lg font-semibold text-slate-900">
            Academic Analytics
          </h2>
          <pre className="mt-4 max-h-80 overflow-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
            {JSON.stringify(examApi.data || {}, null, 2)}
          </pre>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-900">
            Department Comparative Performance
          </h2>
          <pre className="mt-4 max-h-80 overflow-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
            {JSON.stringify(deptApi.data || {}, null, 2)}
          </pre>
        </Card>
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card>
          <h2 className="text-lg font-semibold text-slate-900">
            Attrition And Placement
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-3">
            <pre className="max-h-40 overflow-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
              {JSON.stringify(attritionApi.data || {}, null, 2)}
            </pre>
            <pre className="max-h-40 overflow-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
              {JSON.stringify(placementApi.data || {}, null, 2)}
            </pre>
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-900">
            Faculty And Inventory Utilization
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-3">
            <pre className="max-h-40 overflow-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
              {JSON.stringify(facultyLoadApi.data || {}, null, 2)}
            </pre>
            <pre className="max-h-40 overflow-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
              {JSON.stringify(inventoryApi.data || {}, null, 2)}
            </pre>
          </div>
        </Card>
      </section>

      <Card>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Custom Report Builder
            </h2>
            <p className="text-sm text-slate-600">
              Query backend report builder endpoint by entity and format.
            </p>
          </div>
          <Package className="h-5 w-5 text-slate-500" />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          <label className="text-sm font-medium text-slate-700">
            Entity
            <input
              value={customEntity}
              onChange={(e) => setCustomEntity(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Format
            <select
              value={customFormat}
              onChange={(e) =>
                setCustomFormat(e.target.value as 'xlsx' | 'json')
              }
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="xlsx">XLSX</option>
              <option value="json">JSON</option>
            </select>
          </label>
          <div className="flex items-end">
            <Button isLoading={loadingCustom} onClick={runCustomReport}>
              Run Report
            </Button>
          </div>
        </div>

        <pre className="mt-4 max-h-96 overflow-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
          {JSON.stringify(customReportData || {}, null, 2)}
        </pre>
      </Card>

      <Card>
        <h2 className="text-lg font-semibold text-slate-900">
          NAAC / AISHE Template Export
        </h2>
        <pre className="mt-4 max-h-80 overflow-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
          {JSON.stringify(naacAisheApi.data || {}, null, 2)}
        </pre>
      </Card>
    </div>
  );
}
