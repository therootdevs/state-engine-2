import { render, screen, waitFor } from '@testing-library/react';
import DashboardPage from '@/app/dashboard/page';
import { api } from '@/lib/api';
import { clearStoredToken, isAuthenticated } from '@/lib/auth';

const push = jest.fn();
const replace = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push,
    replace,
  }),
}));

jest.mock('@/lib/api', () => ({
  api: {
    get: jest.fn(),
  },
}));

jest.mock('@/lib/auth', () => ({
  clearStoredToken: jest.fn(),
  isAuthenticated: jest.fn(),
}));

const apiGet = api.get as jest.Mock;
const clearStoredTokenMock = clearStoredToken as jest.Mock;
const isAuthenticatedMock = isAuthenticated as jest.Mock;

describe('dashboard overview', () => {
  beforeEach(() => {
    push.mockClear();
    replace.mockClear();
    apiGet.mockReset();
    clearStoredTokenMock.mockClear();
    isAuthenticatedMock.mockReset();
  });

  it('shows the overview metrics from API data', async () => {
    isAuthenticatedMock.mockReturnValue(true);
    apiGet
      .mockResolvedValueOnce({
        data: {
          data: [
            { id: '1', isActive: true },
            { id: '2', isActive: true },
          ],
        },
      })
      .mockResolvedValueOnce({
        data: {
          data: [{ id: '3', isActive: false }],
        },
      })
      .mockResolvedValueOnce({
        data: {
          data: [
            { id: 'f1', amount: 5000, status: 'PENDING' },
            { id: 'f2', amount: 3000, status: 'PAID' },
            { id: 'f3', amount: 1200, status: 'OVERDUE' },
          ],
        },
      });

    render(<DashboardPage />);

    expect(screen.getByText('Loading...')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Total Students')).toBeInTheDocument();
      expect(screen.getByText('3')).toBeInTheDocument();
      expect(screen.getByText('2 / 1')).toBeInTheDocument();
      expect(screen.getByText('₹6,200')).toBeInTheDocument();
      expect(
        screen.getByText('1 fee demand(s) are overdue.'),
      ).toBeInTheDocument();
    });
  });

  it('does not break on empty API arrays', async () => {
    isAuthenticatedMock.mockReturnValue(true);
    apiGet
      .mockResolvedValueOnce({ data: { data: [] } })
      .mockResolvedValueOnce({ data: { data: [] } })
      .mockResolvedValueOnce({ data: { data: [] } });

    render(<DashboardPage />);

    await waitFor(() => {
      expect(screen.getByText('0')).toBeInTheDocument();
      expect(screen.getByText('₹0')).toBeInTheDocument();
      expect(
        screen.getByText(
          'No students found. Add your first student to get started.',
        ),
      ).toBeInTheDocument();
    });
  });

  it('redirects to login when not authenticated', async () => {
    isAuthenticatedMock.mockReturnValue(false);

    render(<DashboardPage />);

    await waitFor(() => {
      expect(push).toHaveBeenCalledWith('/login');
    });

    expect(apiGet).not.toHaveBeenCalled();
  });
});
