import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LoginPage from '@/app/login/page';
import DashboardPage from '@/app/dashboard/page';
import { api } from '@/lib/api';
import { TOKEN_STORAGE_KEY } from '@/lib/auth';

const push = jest.fn();
const replace = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push,
    replace,
  }),
}));

describe('login flow', () => {
  beforeEach(() => {
    window.localStorage.clear();
    push.mockClear();
    replace.mockClear();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('logs in with the real backend, stores the token, and redirects to the dashboard', async () => {
    const user = userEvent.setup();

    render(<LoginPage />);

    await user.type(screen.getByLabelText(/email/i), 'admin@globaledu.com');
    await user.type(screen.getByLabelText(/password/i), 'admin123');
    await user.click(screen.getByRole('button', { name: /login/i }));

    await waitFor(() => {
      expect(window.localStorage.getItem(TOKEN_STORAGE_KEY)).toBeTruthy();
      expect(push).toHaveBeenCalledWith('/dashboard');
    });
  });

  it('shows an error for wrong credentials', async () => {
    const user = userEvent.setup();

    render(<LoginPage />);

    await user.type(screen.getByLabelText(/email/i), 'admin@globaledu.com');
    await user.type(screen.getByLabelText(/password/i), 'wrong-password');
    await user.click(screen.getByRole('button', { name: /login/i }));

    expect(
      await screen.findByText(/invalid email or password/i),
    ).toBeInTheDocument();
    expect(window.localStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();
    expect(push).not.toHaveBeenCalled();
  });

  it('redirects unauthenticated users away from the dashboard', async () => {
    render(<DashboardPage />);

    await waitFor(() => {
      expect(push).toHaveBeenCalledWith('/login');
    });
  });

  it('keeps the dashboard accessible after refresh when the token is already stored', async () => {
    jest
      .spyOn(api, 'get')
      .mockResolvedValueOnce({ data: { data: [] } })
      .mockResolvedValueOnce({ data: { data: [] } })
      .mockResolvedValueOnce({ data: { data: [] } });

    window.localStorage.setItem(TOKEN_STORAGE_KEY, 'persisted-token');

    render(<DashboardPage />);

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /dashboard/i }),
      ).toBeInTheDocument();
    });

    expect(push).not.toHaveBeenCalledWith('/login');
  });
});
