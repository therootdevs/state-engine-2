'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useApi, useMutation } from '@/hooks/useApi';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input, Select } from '@/components/Input';
import { Alert } from '@/components/Alert';

interface Department {
  id: string;
  name: string;
}

interface FacultyItem {
  id: string;
  code: string;
  name: string;
  department?: { name?: string };
}

interface RoomMaster {
  id: string;
  code: string;
  name: string;
  building?: string;
  capacity: number;
}

export default function AcademicsResourcesPage() {
  const [fCode, setFCode] = useState('');
  const [fName, setFName] = useState('');
  const [fDept, setFDept] = useState('');
  const [rCode, setRCode] = useState('');
  const [rName, setRName] = useState('');
  const [rBuilding, setRBuilding] = useState('');
  const [rCapacity, setRCapacity] = useState('40');
  const [notice, setNotice] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const { data: departments } = useApi<Department[]>(
    '/academics/departments?take=500&skip=0',
  );
  const { data: faculty, refetch: refetchFaculty } = useApi<FacultyItem[]>(
    '/academics/resources/faculty',
  );
  const { data: rooms, refetch: refetchRooms } = useApi<RoomMaster[]>(
    '/academics/resources/rooms',
  );
  const { mutate: createFaculty, loading: savingFaculty } = useMutation<
    any,
    any
  >('post', '/academics/resources/faculty');
  const { mutate: createRoom, loading: savingRoom } = useMutation<any, any>(
    'post',
    '/academics/resources/rooms',
  );

  const facultyList = useMemo(() => faculty || [], [faculty]);
  const roomList = useMemo(() => rooms || [], [rooms]);

  const onCreateFaculty = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    try {
      await createFaculty({
        code: fCode,
        name: fName,
        departmentId: fDept || undefined,
      });
      setFCode('');
      setFName('');
      setFDept('');
      setNotice({ type: 'success', message: 'Faculty resource created' });
      await refetchFaculty();
    } catch (err: any) {
      setNotice({
        type: 'error',
        message: err?.message || 'Failed to create faculty resource',
      });
    }
  };

  const onCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    try {
      await createRoom({
        code: rCode,
        name: rName,
        building: rBuilding || undefined,
        capacity: Number(rCapacity) || 40,
      });
      setRCode('');
      setRName('');
      setRBuilding('');
      setRCapacity('40');
      setNotice({ type: 'success', message: 'Room resource created' });
      await refetchRooms();
    } catch (err: any) {
      setNotice({
        type: 'error',
        message: err?.message || 'Failed to create room resource',
      });
    }
  };

  return (
    <ProtectedRoute>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900">
              Resource Masters
            </h1>
            <p className="text-neutral-600 mt-1">
              Maintain faculty and room masters for timetable publishing
            </p>
          </div>
          <Link href="/academics">
            <Button variant="secondary">Back To Academics</Button>
          </Link>
        </div>

        {notice && (
          <div className="mb-4">
            <Alert
              type={notice.type}
              message={notice.message}
              autoClose={false}
              onClose={() => setNotice(null)}
            />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <Card>
            <CardHeader title="Faculty Master" />
            <CardBody>
              <form className="space-y-3" onSubmit={onCreateFaculty}>
                <Input
                  label="Code"
                  value={fCode}
                  onChange={(e) => setFCode(e.target.value)}
                  required
                />
                <Input
                  label="Name"
                  value={fName}
                  onChange={(e) => setFName(e.target.value)}
                  required
                />
                <Select
                  label="Department"
                  value={fDept}
                  onChange={(e) => setFDept(e.target.value)}
                  options={[
                    { value: '', label: 'Optional' },
                    ...(departments || []).map((d) => ({
                      value: d.id,
                      label: d.name,
                    })),
                  ]}
                />
                <Button
                  type="submit"
                  isLoading={savingFaculty}
                  disabled={savingFaculty}
                >
                  Add Faculty Resource
                </Button>
              </form>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Room Master" />
            <CardBody>
              <form className="space-y-3" onSubmit={onCreateRoom}>
                <Input
                  label="Code"
                  value={rCode}
                  onChange={(e) => setRCode(e.target.value)}
                  required
                />
                <Input
                  label="Name"
                  value={rName}
                  onChange={(e) => setRName(e.target.value)}
                  required
                />
                <Input
                  label="Building"
                  value={rBuilding}
                  onChange={(e) => setRBuilding(e.target.value)}
                />
                <Input
                  label="Capacity"
                  type="number"
                  min={1}
                  value={rCapacity}
                  onChange={(e) => setRCapacity(e.target.value)}
                />
                <Button
                  type="submit"
                  isLoading={savingRoom}
                  disabled={savingRoom}
                >
                  Add Room Resource
                </Button>
              </form>
            </CardBody>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader
              title="Faculty List"
              subtitle={`${facultyList.length} records`}
            />
            <CardBody>
              {facultyList.length === 0 ? (
                <p className="text-neutral-600">No faculty resources yet.</p>
              ) : (
                <div className="space-y-2">
                  {facultyList.map((f) => (
                    <div
                      key={f.id}
                      className="p-3 border border-neutral-200 rounded-lg text-sm"
                    >
                      <p className="font-semibold">
                        {f.code} - {f.name}
                      </p>
                      <p className="text-neutral-600">
                        {f.department?.name || 'No department'}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Room List"
              subtitle={`${roomList.length} records`}
            />
            <CardBody>
              {roomList.length === 0 ? (
                <p className="text-neutral-600">No room resources yet.</p>
              ) : (
                <div className="space-y-2">
                  {roomList.map((r) => (
                    <div
                      key={r.id}
                      className="p-3 border border-neutral-200 rounded-lg text-sm"
                    >
                      <p className="font-semibold">
                        {r.code} - {r.name}
                      </p>
                      <p className="text-neutral-600">
                        {r.building || '-'} | Capacity {r.capacity}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </ProtectedRoute>
  );
}
