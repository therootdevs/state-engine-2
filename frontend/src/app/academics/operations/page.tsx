'use client';

import { FormEvent, useState } from 'react';
import { Alert, ToastManager } from '@/components/Alert';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Input } from '@/components/Input';
import apiClient from '@/lib/api';

export default function AcademicsOperationsPage() {
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);

  const [gpa, setGpa] = useState({ studentId: '', semesterId: '' });
  const [reExam, setReExam] = useState({ studentId: '', subjectId: '', semesterId: '', reExamDate: '', remarks: '' });
  const [detention, setDetention] = useState({ studentId: '', semesterId: '', attendancePercent: '', thresholdPercent: '75' });
  const [slotGroup, setSlotGroup] = useState({ name: '', semesterId: '', sectionId: '', minSelect: '1', maxSelect: '2' });
  const [slotSubject, setSlotSubject] = useState({ slotGroupId: '', subjectIdsCsv: '' });
  const [electiveSelect, setElectiveSelect] = useState({ slotGroupId: '', studentId: '', subjectId: '' });
  const [calendarEvent, setCalendarEvent] = useState({ title: '', eventType: 'HOLIDAY', startDate: '', endDate: '', description: '' });
  const [cancelClass, setCancelClass] = useState({ sectionId: '', subjectId: '', facultyMasterId: '', cancelledDate: '', reason: '', makeupSessionDate: '', makeupAttendanceSessionId: '' });
  const [internalMark, setInternalMark] = useState({ studentId: '', subjectId: '', semesterId: '', componentName: 'Sessional 1', marksObtained: '', maxMarks: '' });
  const [copo, setCopo] = useState({ subjectId: '', coCode: '', poCode: '', mappedLevel: '' });
  const [progressRule, setProgressRule] = useState({ branchId: '', departmentId: '', studyYear: 'FIRST', maxBacklogsAllowed: '', minSgpaRequired: '', attendanceThreshold: '75', atktAllowed: true });
  const [progressEval, setProgressEval] = useState({ studentId: '', semesterId: '' });
  const [shareSubject, setShareSubject] = useState({ subjectId: '', ownerDepartmentId: '', consumerDepartmentId: '', sectionId: '' });
  const [coverage, setCoverage] = useState({ sectionId: '', subjectId: '', facultyMasterId: '', topic: '', coveredOn: '', completionPercent: '', remarks: '' });
  const [lecturePlan, setLecturePlan] = useState({ subjectId: '', sectionId: '', facultyMasterId: '', unitName: '', plannedHours: '', documentUrl: '' });
  const [sessionLock, setSessionLock] = useState({ sessionId: '', isFinanceLocked: false, isAttendanceLocked: false, isExamLocked: false, status: 'ACTIVE' });

  const run = async (key: string, task: () => Promise<any>, message: string) => {
    setLoadingKey(key);
    try {
      const res = await task();
      setResult(res?.data?.data ?? res?.data ?? null);
      ToastManager.notify({ type: 'success', title: 'Success', message });
    } catch (err: any) {
      ToastManager.notify({ type: 'error', title: 'Failed', message: err?.message || 'Operation failed' });
    } finally {
      setLoadingKey(null);
    }
  };

  return (
    <div className="space-y-5">
      <Alert type="info" title="Academic Ops" message="Execute advanced academic workflows from backend endpoints." autoClose={false} />

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card>
          <h2 className="text-lg font-semibold text-slate-900">GPA, Backlog, Detention</h2>
          <form className="mt-4 space-y-2" onSubmit={(e: FormEvent) => {
            e.preventDefault();
            run('gpa', () => apiClient.post('/academics/gpa/calculate', gpa), 'GPA calculated.');
          }}>
            <Input label="Student ID" value={gpa.studentId} onChange={(e) => setGpa((p) => ({ ...p, studentId: e.target.value }))} required />
            <Input label="Semester ID" value={gpa.semesterId} onChange={(e) => setGpa((p) => ({ ...p, semesterId: e.target.value }))} required />
            <Button type="submit" isLoading={loadingKey === 'gpa'}>Calculate GPA</Button>
          </form>

          <form className="mt-4 border-t border-slate-200 pt-4 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            run('reexam', () => apiClient.post('/academics/backlogs/re-exam', {
              ...reExam,
              semesterId: reExam.semesterId || undefined,
              remarks: reExam.remarks || undefined,
            }), 'Re-exam scheduled.');
          }}>
            <Input label="Student ID" value={reExam.studentId} onChange={(e) => setReExam((p) => ({ ...p, studentId: e.target.value }))} required />
            <Input label="Subject ID" value={reExam.subjectId} onChange={(e) => setReExam((p) => ({ ...p, subjectId: e.target.value }))} required />
            <Input label="Semester ID (optional)" value={reExam.semesterId} onChange={(e) => setReExam((p) => ({ ...p, semesterId: e.target.value }))} />
            <Input label="Re-exam Date" type="date" value={reExam.reExamDate} onChange={(e) => setReExam((p) => ({ ...p, reExamDate: e.target.value }))} required />
            <Input label="Remarks" value={reExam.remarks} onChange={(e) => setReExam((p) => ({ ...p, remarks: e.target.value }))} />
            <Button type="submit" isLoading={loadingKey === 'reexam'}>Schedule Re-exam</Button>
          </form>

          <form className="mt-4 border-t border-slate-200 pt-4 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            run('detention', () => apiClient.post('/academics/detention/enforce', {
              studentId: detention.studentId,
              semesterId: detention.semesterId || undefined,
              attendancePercent: Number(detention.attendancePercent || 0),
              thresholdPercent: Number(detention.thresholdPercent || 0),
            }), 'Detention evaluated.');
          }}>
            <Input label="Student ID" value={detention.studentId} onChange={(e) => setDetention((p) => ({ ...p, studentId: e.target.value }))} required />
            <Input label="Semester ID (optional)" value={detention.semesterId} onChange={(e) => setDetention((p) => ({ ...p, semesterId: e.target.value }))} />
            <Input label="Attendance %" type="number" value={detention.attendancePercent} onChange={(e) => setDetention((p) => ({ ...p, attendancePercent: e.target.value }))} required />
            <Input label="Threshold %" type="number" value={detention.thresholdPercent} onChange={(e) => setDetention((p) => ({ ...p, thresholdPercent: e.target.value }))} required />
            <Button type="submit" isLoading={loadingKey === 'detention'}>Enforce Detention</Button>
          </form>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Elective Slot Management</h2>
          <form className="mt-4 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            run('slotGroup', () => apiClient.post('/academics/electives/slot-groups', {
              name: slotGroup.name,
              semesterId: slotGroup.semesterId || undefined,
              sectionId: slotGroup.sectionId || undefined,
              minSelect: Number(slotGroup.minSelect || 1),
              maxSelect: Number(slotGroup.maxSelect || 1),
            }), 'Elective slot group created.');
          }}>
            <Input label="Group Name" value={slotGroup.name} onChange={(e) => setSlotGroup((p) => ({ ...p, name: e.target.value }))} required />
            <Input label="Semester ID" value={slotGroup.semesterId} onChange={(e) => setSlotGroup((p) => ({ ...p, semesterId: e.target.value }))} />
            <Input label="Section ID" value={slotGroup.sectionId} onChange={(e) => setSlotGroup((p) => ({ ...p, sectionId: e.target.value }))} />
            <Input label="Min Select" type="number" value={slotGroup.minSelect} onChange={(e) => setSlotGroup((p) => ({ ...p, minSelect: e.target.value }))} />
            <Input label="Max Select" type="number" value={slotGroup.maxSelect} onChange={(e) => setSlotGroup((p) => ({ ...p, maxSelect: e.target.value }))} />
            <Button type="submit" isLoading={loadingKey === 'slotGroup'}>Create Slot Group</Button>
          </form>

          <form className="mt-4 border-t border-slate-200 pt-4 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            const subjectIds = slotSubject.subjectIdsCsv.split(',').map((x) => x.trim()).filter(Boolean);
            run('slotSubjects', () => apiClient.post(`/academics/electives/slot-groups/${slotSubject.slotGroupId}/subjects`, { subjectIds }), 'Elective subjects assigned.');
          }}>
            <Input label="Slot Group ID" value={slotSubject.slotGroupId} onChange={(e) => setSlotSubject((p) => ({ ...p, slotGroupId: e.target.value }))} required />
            <Input label="Subject IDs (comma separated)" value={slotSubject.subjectIdsCsv} onChange={(e) => setSlotSubject((p) => ({ ...p, subjectIdsCsv: e.target.value }))} required />
            <Button type="submit" isLoading={loadingKey === 'slotSubjects'}>Assign Subjects</Button>
          </form>

          <form className="mt-4 border-t border-slate-200 pt-4 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            run('electiveSelect', () => apiClient.post(`/academics/electives/slot-groups/${electiveSelect.slotGroupId}/select`, { studentId: electiveSelect.studentId, subjectId: electiveSelect.subjectId }), 'Elective selected.');
          }}>
            <Input label="Slot Group ID" value={electiveSelect.slotGroupId} onChange={(e) => setElectiveSelect((p) => ({ ...p, slotGroupId: e.target.value }))} required />
            <Input label="Student ID" value={electiveSelect.studentId} onChange={(e) => setElectiveSelect((p) => ({ ...p, studentId: e.target.value }))} required />
            <Input label="Subject ID" value={electiveSelect.subjectId} onChange={(e) => setElectiveSelect((p) => ({ ...p, subjectId: e.target.value }))} required />
            <Button type="submit" isLoading={loadingKey === 'electiveSelect'}>Select Elective</Button>
          </form>
        </Card>
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Calendar and Class Control</h2>
          <form className="mt-4 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            run('calendar', () => apiClient.post('/academics/calendar/events', calendarEvent), 'Calendar event created.');
          }}>
            <Input label="Title" value={calendarEvent.title} onChange={(e) => setCalendarEvent((p) => ({ ...p, title: e.target.value }))} required />
            <label className="block text-sm font-medium text-slate-700">Event Type
              <select className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" value={calendarEvent.eventType} onChange={(e) => setCalendarEvent((p) => ({ ...p, eventType: e.target.value }))}>
                <option value="HOLIDAY">HOLIDAY</option>
                <option value="INSTITUTE_EVENT">INSTITUTE_EVENT</option>
                <option value="EXAM_WINDOW">EXAM_WINDOW</option>
              </select>
            </label>
            <Input label="Start Date" type="date" value={calendarEvent.startDate} onChange={(e) => setCalendarEvent((p) => ({ ...p, startDate: e.target.value }))} required />
            <Input label="End Date" type="date" value={calendarEvent.endDate} onChange={(e) => setCalendarEvent((p) => ({ ...p, endDate: e.target.value }))} required />
            <Input label="Description" value={calendarEvent.description} onChange={(e) => setCalendarEvent((p) => ({ ...p, description: e.target.value }))} />
            <Button type="submit" isLoading={loadingKey === 'calendar'}>Create Event</Button>
          </form>

          <form className="mt-4 border-t border-slate-200 pt-4 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            run('cancelClass', () => apiClient.post('/academics/classes/cancellations', {
              sectionId: cancelClass.sectionId,
              subjectId: cancelClass.subjectId || undefined,
              facultyMasterId: cancelClass.facultyMasterId || undefined,
              cancelledDate: cancelClass.cancelledDate,
              reason: cancelClass.reason,
              makeupSessionDate: cancelClass.makeupSessionDate || undefined,
              makeupAttendanceSessionId: cancelClass.makeupAttendanceSessionId || undefined,
            }), 'Class cancellation logged.');
          }}>
            <Input label="Section ID" value={cancelClass.sectionId} onChange={(e) => setCancelClass((p) => ({ ...p, sectionId: e.target.value }))} required />
            <Input label="Subject ID" value={cancelClass.subjectId} onChange={(e) => setCancelClass((p) => ({ ...p, subjectId: e.target.value }))} />
            <Input label="Faculty Master ID" value={cancelClass.facultyMasterId} onChange={(e) => setCancelClass((p) => ({ ...p, facultyMasterId: e.target.value }))} />
            <Input label="Cancelled Date" type="date" value={cancelClass.cancelledDate} onChange={(e) => setCancelClass((p) => ({ ...p, cancelledDate: e.target.value }))} required />
            <Input label="Reason" value={cancelClass.reason} onChange={(e) => setCancelClass((p) => ({ ...p, reason: e.target.value }))} required />
            <Input label="Make-up Date" type="date" value={cancelClass.makeupSessionDate} onChange={(e) => setCancelClass((p) => ({ ...p, makeupSessionDate: e.target.value }))} />
            <Input label="Make-up Attendance Session ID" value={cancelClass.makeupAttendanceSessionId} onChange={(e) => setCancelClass((p) => ({ ...p, makeupAttendanceSessionId: e.target.value }))} />
            <Button type="submit" isLoading={loadingKey === 'cancelClass'}>Record Cancellation</Button>
          </form>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Marks, Outcomes, Progression</h2>
          <form className="mt-4 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            run('internal', () => apiClient.post('/academics/marks/internal', {
              ...internalMark,
              marksObtained: Number(internalMark.marksObtained || 0),
              maxMarks: Number(internalMark.maxMarks || 0),
            }), 'Internal marks recorded.');
          }}>
            <Input label="Student ID" value={internalMark.studentId} onChange={(e) => setInternalMark((p) => ({ ...p, studentId: e.target.value }))} required />
            <Input label="Subject ID" value={internalMark.subjectId} onChange={(e) => setInternalMark((p) => ({ ...p, subjectId: e.target.value }))} required />
            <Input label="Semester ID" value={internalMark.semesterId} onChange={(e) => setInternalMark((p) => ({ ...p, semesterId: e.target.value }))} required />
            <Input label="Component Name" value={internalMark.componentName} onChange={(e) => setInternalMark((p) => ({ ...p, componentName: e.target.value }))} required />
            <Input label="Marks Obtained" type="number" value={internalMark.marksObtained} onChange={(e) => setInternalMark((p) => ({ ...p, marksObtained: e.target.value }))} required />
            <Input label="Max Marks" type="number" value={internalMark.maxMarks} onChange={(e) => setInternalMark((p) => ({ ...p, maxMarks: e.target.value }))} required />
            <Button type="submit" isLoading={loadingKey === 'internal'}>Record Internal Marks</Button>
          </form>

          <form className="mt-4 border-t border-slate-200 pt-4 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            run('copo', () => apiClient.post('/academics/outcomes/co-po', {
              ...copo,
              mappedLevel: copo.mappedLevel ? Number(copo.mappedLevel) : undefined,
            }), 'CO-PO mapping created.');
          }}>
            <Input label="Subject ID" value={copo.subjectId} onChange={(e) => setCopo((p) => ({ ...p, subjectId: e.target.value }))} required />
            <Input label="CO Code" value={copo.coCode} onChange={(e) => setCopo((p) => ({ ...p, coCode: e.target.value }))} required />
            <Input label="PO Code" value={copo.poCode} onChange={(e) => setCopo((p) => ({ ...p, poCode: e.target.value }))} required />
            <Input label="Mapped Level" type="number" value={copo.mappedLevel} onChange={(e) => setCopo((p) => ({ ...p, mappedLevel: e.target.value }))} />
            <Button type="submit" isLoading={loadingKey === 'copo'}>Map CO to PO</Button>
          </form>

          <form className="mt-4 border-t border-slate-200 pt-4 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            run('progressRule', () => apiClient.put('/academics/progression/rules', {
              branchId: progressRule.branchId || undefined,
              departmentId: progressRule.departmentId || undefined,
              studyYear: progressRule.studyYear || undefined,
              maxBacklogsAllowed: progressRule.maxBacklogsAllowed ? Number(progressRule.maxBacklogsAllowed) : undefined,
              minSgpaRequired: progressRule.minSgpaRequired ? Number(progressRule.minSgpaRequired) : undefined,
              attendanceThreshold: progressRule.attendanceThreshold ? Number(progressRule.attendanceThreshold) : undefined,
              atktAllowed: progressRule.atktAllowed,
            }), 'Progression rule upserted.');
          }}>
            <Input label="Branch ID" value={progressRule.branchId} onChange={(e) => setProgressRule((p) => ({ ...p, branchId: e.target.value }))} />
            <Input label="Department ID" value={progressRule.departmentId} onChange={(e) => setProgressRule((p) => ({ ...p, departmentId: e.target.value }))} />
            <label className="block text-sm font-medium text-slate-700">Study Year
              <select className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" value={progressRule.studyYear} onChange={(e) => setProgressRule((p) => ({ ...p, studyYear: e.target.value }))}>
                <option value="FIRST">FIRST</option><option value="SECOND">SECOND</option><option value="THIRD">THIRD</option><option value="FINAL">FINAL</option>
              </select>
            </label>
            <Input label="Max Backlogs Allowed" type="number" value={progressRule.maxBacklogsAllowed} onChange={(e) => setProgressRule((p) => ({ ...p, maxBacklogsAllowed: e.target.value }))} />
            <Input label="Min SGPA Required" type="number" value={progressRule.minSgpaRequired} onChange={(e) => setProgressRule((p) => ({ ...p, minSgpaRequired: e.target.value }))} />
            <Input label="Attendance Threshold" type="number" value={progressRule.attendanceThreshold} onChange={(e) => setProgressRule((p) => ({ ...p, attendanceThreshold: e.target.value }))} />
            <label className="flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={progressRule.atktAllowed} onChange={(e) => setProgressRule((p) => ({ ...p, atktAllowed: e.target.checked }))} />ATKT allowed</label>
            <Button type="submit" isLoading={loadingKey === 'progressRule'}>Save Progression Rule</Button>
          </form>

          <form className="mt-4 border-t border-slate-200 pt-4 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            run('progressEval', () => apiClient.post('/academics/progression/evaluate', { studentId: progressEval.studentId, semesterId: progressEval.semesterId || undefined }), 'Progression evaluated.');
          }}>
            <Input label="Student ID" value={progressEval.studentId} onChange={(e) => setProgressEval((p) => ({ ...p, studentId: e.target.value }))} required />
            <Input label="Semester ID" value={progressEval.semesterId} onChange={(e) => setProgressEval((p) => ({ ...p, semesterId: e.target.value }))} />
            <Button type="submit" isLoading={loadingKey === 'progressEval'}>Evaluate Progression</Button>
          </form>
        </Card>
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Subject Sharing and Syllabus Coverage</h2>
          <form className="mt-4 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            run('share', () => apiClient.post('/academics/subjects/share', {
              ...shareSubject,
              sectionId: shareSubject.sectionId || undefined,
            }), 'Subject share mapping created.');
          }}>
            <Input label="Subject ID" value={shareSubject.subjectId} onChange={(e) => setShareSubject((p) => ({ ...p, subjectId: e.target.value }))} required />
            <Input label="Owner Department ID" value={shareSubject.ownerDepartmentId} onChange={(e) => setShareSubject((p) => ({ ...p, ownerDepartmentId: e.target.value }))} required />
            <Input label="Consumer Department ID" value={shareSubject.consumerDepartmentId} onChange={(e) => setShareSubject((p) => ({ ...p, consumerDepartmentId: e.target.value }))} required />
            <Input label="Section ID" value={shareSubject.sectionId} onChange={(e) => setShareSubject((p) => ({ ...p, sectionId: e.target.value }))} />
            <Button type="submit" isLoading={loadingKey === 'share'}>Share Subject</Button>
          </form>

          <form className="mt-4 border-t border-slate-200 pt-4 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            run('coverage', () => apiClient.post('/academics/syllabus/coverage', {
              ...coverage,
              facultyMasterId: coverage.facultyMasterId || undefined,
              completionPercent: Number(coverage.completionPercent || 0),
              remarks: coverage.remarks || undefined,
            }), 'Syllabus coverage recorded.');
          }}>
            <Input label="Section ID" value={coverage.sectionId} onChange={(e) => setCoverage((p) => ({ ...p, sectionId: e.target.value }))} required />
            <Input label="Subject ID" value={coverage.subjectId} onChange={(e) => setCoverage((p) => ({ ...p, subjectId: e.target.value }))} required />
            <Input label="Faculty Master ID" value={coverage.facultyMasterId} onChange={(e) => setCoverage((p) => ({ ...p, facultyMasterId: e.target.value }))} />
            <Input label="Topic" value={coverage.topic} onChange={(e) => setCoverage((p) => ({ ...p, topic: e.target.value }))} required />
            <Input label="Covered On" type="date" value={coverage.coveredOn} onChange={(e) => setCoverage((p) => ({ ...p, coveredOn: e.target.value }))} required />
            <Input label="Completion %" type="number" value={coverage.completionPercent} onChange={(e) => setCoverage((p) => ({ ...p, completionPercent: e.target.value }))} required />
            <Input label="Remarks" value={coverage.remarks} onChange={(e) => setCoverage((p) => ({ ...p, remarks: e.target.value }))} />
            <Button type="submit" isLoading={loadingKey === 'coverage'}>Record Coverage</Button>
          </form>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Lecture Plan and Session Locks</h2>
          <form className="mt-4 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            run('lecturePlan', () => apiClient.post('/academics/lecture-plans', {
              ...lecturePlan,
              sectionId: lecturePlan.sectionId || undefined,
              facultyMasterId: lecturePlan.facultyMasterId || undefined,
              plannedHours: lecturePlan.plannedHours ? Number(lecturePlan.plannedHours) : undefined,
              documentUrl: lecturePlan.documentUrl || undefined,
            }), 'Lecture plan uploaded.');
          }}>
            <Input label="Subject ID" value={lecturePlan.subjectId} onChange={(e) => setLecturePlan((p) => ({ ...p, subjectId: e.target.value }))} required />
            <Input label="Section ID" value={lecturePlan.sectionId} onChange={(e) => setLecturePlan((p) => ({ ...p, sectionId: e.target.value }))} />
            <Input label="Faculty Master ID" value={lecturePlan.facultyMasterId} onChange={(e) => setLecturePlan((p) => ({ ...p, facultyMasterId: e.target.value }))} />
            <Input label="Unit Name" value={lecturePlan.unitName} onChange={(e) => setLecturePlan((p) => ({ ...p, unitName: e.target.value }))} required />
            <Input label="Planned Hours" type="number" value={lecturePlan.plannedHours} onChange={(e) => setLecturePlan((p) => ({ ...p, plannedHours: e.target.value }))} />
            <Input label="Document URL" value={lecturePlan.documentUrl} onChange={(e) => setLecturePlan((p) => ({ ...p, documentUrl: e.target.value }))} />
            <Button type="submit" isLoading={loadingKey === 'lecturePlan'}>Save Lecture Plan</Button>
          </form>

          <form className="mt-4 border-t border-slate-200 pt-4 space-y-2" onSubmit={(e) => {
            e.preventDefault();
            run('sessionLock', () => apiClient.put(`/academics/sessions/${sessionLock.sessionId}/locks`, {
              isFinanceLocked: sessionLock.isFinanceLocked,
              isAttendanceLocked: sessionLock.isAttendanceLocked,
              isExamLocked: sessionLock.isExamLocked,
              status: sessionLock.status,
            }), 'Session lock updated.');
          }}>
            <Input label="Session ID" value={sessionLock.sessionId} onChange={(e) => setSessionLock((p) => ({ ...p, sessionId: e.target.value }))} required />
            <label className="flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={sessionLock.isFinanceLocked} onChange={(e) => setSessionLock((p) => ({ ...p, isFinanceLocked: e.target.checked }))} />Finance Locked</label>
            <label className="flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={sessionLock.isAttendanceLocked} onChange={(e) => setSessionLock((p) => ({ ...p, isAttendanceLocked: e.target.checked }))} />Attendance Locked</label>
            <label className="flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={sessionLock.isExamLocked} onChange={(e) => setSessionLock((p) => ({ ...p, isExamLocked: e.target.checked }))} />Exam Locked</label>
            <label className="block text-sm font-medium text-slate-700">Status
              <select className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" value={sessionLock.status} onChange={(e) => setSessionLock((p) => ({ ...p, status: e.target.value }))}>
                <option value="DRAFT">DRAFT</option><option value="ACTIVE">ACTIVE</option><option value="LOCKED">LOCKED</option><option value="ARCHIVED">ARCHIVED</option>
              </select>
            </label>
            <Button type="submit" isLoading={loadingKey === 'sessionLock'}>Apply Session Lock</Button>
          </form>
        </Card>
      </section>

      <Card>
        <h2 className="text-lg font-semibold text-slate-900">Operation Response</h2>
        <pre className="mt-3 max-h-96 overflow-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-700">{JSON.stringify(result, null, 2)}</pre>
      </Card>
    </div>
  );
}
