import axios from 'axios';

/**
 * Seed test data before running integration tests
 * Creates: Users, Students, Sections, Fee Demands
 */

const API_BASE = 'http://localhost:3001/api';
let authToken: string;

const TEST_USER = {
  email: 'admin@globaledu.com',
  password: 'admin123',
};

async function authenticate() {
  try {
    const response = await axios.post(`${API_BASE}/auth/login`, TEST_USER);
    authToken = response.data.data.accessToken;
    console.log('✓ Authenticated');
    return true;
  } catch (error: any) {
    console.log('✗ Authentication failed');
    return false;
  }
}

async function seedDepartments() {
  try {
    // Note: Departments might be pre-created. Just verify one exists.
    const response = await axios.get(`${API_BASE}/academics/departments`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });

    if (response.data.data.length === 0) {
      console.log('ℹ No departments found - may need manual creation');
    } else {
      console.log(`✓ Departments exist: ${response.data.data.length}`);
    }
  } catch (error: any) {
    console.log('✗ Departments check failed');
  }
}

async function seedSections() {
  try {
    const response = await axios.get(`${API_BASE}/academics/sections`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });

    if (response.data.data.length === 0) {
      console.log('Creating test section...');
      try {
        await axios.post(
          `${API_BASE}/academics/sections`,
          {
            name: 'Section A - Automated Test',
            grade: '10',
            capacity: 30,
            status: 'ACTIVE',
          },
          { headers: { Authorization: `Bearer ${authToken}` } },
        );
        console.log('✓ Section created');
      } catch (error) {
        console.log('ℹ Section creation skipped (may already exist)');
      }
    } else {
      console.log(`✓ Sections exist: ${response.data.data.length}`);
    }
  } catch (error: any) {
    console.log('✗ Sections check failed');
  }
}

async function seedStudents() {
  try {
    const response = await axios.get(`${API_BASE}/students?limit=1`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });

    if (response.data.data.total === 0) {
      console.log('Creating test students...');

      for (let i = 1; i <= 3; i++) {
        try {
          await axios.post(
            `${API_BASE}/students`,
            {
              firstName: `TestStudent${i}`,
              lastName: `Automation`,
              email: `teststudent${i}@school.com`,
              phone: `9876543${100 + i}`,
              dateOfBirth: '2010-01-15',
              gender: i % 2 === 0 ? 'MALE' : 'FEMALE',
              status: 'ACTIVE',
            },
            { headers: { Authorization: `Bearer ${authToken}` } },
          );
        } catch (error) {
          // Ignore duplicates
        }
      }
      console.log('✓ Students created');
    } else {
      console.log(`✓ Students exist: ${response.data.data.total}`);
    }
  } catch (error: any) {
    console.log('✗ Students check failed');
  }
}

async function seedFees() {
  try {
    // Get a student to attach fees to
    const studentsResponse = await axios.get(`${API_BASE}/students?limit=1`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });

    if (
      studentsResponse.data.data.data &&
      studentsResponse.data.data.data.length > 0
    ) {
      const studentId = studentsResponse.data.data.data[0].id;

      // Get existing fee demands
      const feesResponse = await axios.get(
        `${API_BASE}/finance/fee-demands?studentId=${studentId}`,
        { headers: { Authorization: `Bearer ${authToken}` } },
      );

      if (feesResponse.data.data.length === 0) {
        console.log('Creating test fee demand...');

        try {
          await axios.post(
            `${API_BASE}/finance/fee-demands`,
            {
              studentId,
              amount: 50000,
              dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
                .toISOString()
                .split('T')[0],
              description: 'Monthly tuition fee',
              status: 'PENDING',
            },
            { headers: { Authorization: `Bearer ${authToken}` } },
          );
          console.log('✓ Fee demand created');
        } catch (error) {
          console.log('ℹ Fee demand creation skipped');
        }
      } else {
        console.log(`✓ Fee demands exist: ${feesResponse.data.data.length}`);
      }
    }
  } catch (error: any) {
    console.log('✗ Fees check failed');
  }
}

async function seedAll() {
  console.log('\n📋 Seeding test data...\n');

  const authSuccess = await authenticate();
  if (!authSuccess) {
    console.log('\n❌ Cannot seed: authentication failed');
    console.log(
      'Make sure backend is running on port 3001 and credentials are correct',
    );
    process.exit(1);
  }

  await seedDepartments();
  await seedSections();
  await seedStudents();
  await seedFees();

  console.log('\n✅ Seeding complete\n');
}

seedAll().catch((error) => {
  console.error('Seed error:', error.message);
  process.exit(1);
});
