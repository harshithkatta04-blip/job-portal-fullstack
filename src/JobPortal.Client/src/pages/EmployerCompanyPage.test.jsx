import {
  fireEvent,
  render,
  screen,
} from '@testing-library/react'
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'
import api from '../services/api'
import EmployerCompanyPage from './EmployerCompanyPage'

vi.mock('../services/api', () => ({
  default: {
    get: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
  },
}))

const company = {
  companyId: 1,
  employerUserId: 2,
  name: 'Test Technologies',
  website: 'https://example.com',
  location: 'Hyderabad',
  description: 'A software development company.',
  status: 'Active',
  updatedAt: '2026-09-18T00:00:00Z',
}

describe('EmployerCompanyPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('loads and displays the company profile', async () => {
    api.get.mockResolvedValueOnce({
      data: company,
    })

    render(<EmployerCompanyPage />)

    expect(
      await screen.findByDisplayValue('Test Technologies'),
    ).toBeInTheDocument()

    expect(
      screen.getByDisplayValue('https://example.com'),
    ).toBeInTheDocument()

    expect(
      screen.getByDisplayValue('Hyderabad'),
    ).toBeInTheDocument()

    expect(
      screen.getByDisplayValue(
        'A software development company.',
      ),
    ).toBeInTheDocument()

    expect(api.get).toHaveBeenCalledWith('/companies/me')
  })

  it('updates the company profile', async () => {
    api.get.mockResolvedValueOnce({
      data: company,
    })

    api.put.mockResolvedValueOnce({
      data: {
        ...company,
        name: 'Updated Technologies',
        location: 'Bengaluru',
      },
    })

    render(<EmployerCompanyPage />)

    const nameInput =
      await screen.findByLabelText('Company name')
    const locationInput =
      screen.getByLabelText('Location')

    fireEvent.change(nameInput, {
      target: {
        value: 'Updated Technologies',
      },
    })

    fireEvent.change(locationInput, {
      target: {
        value: 'Bengaluru',
      },
    })

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Save company profile',
      }),
    )

    expect(
      await screen.findByRole('status'),
    ).toHaveTextContent(
      'Company profile saved successfully.',
    )

    expect(api.put).toHaveBeenCalledWith(
      '/companies/me',
      {
        name: 'Updated Technologies',
        website: 'https://example.com',
        location: 'Bengaluru',
        description: 'A software development company.',
      },
    )
  })

  it('deactivates an active company', async () => {
    api.get.mockResolvedValueOnce({
      data: company,
    })

    api.patch.mockResolvedValueOnce({
      data: {
        ...company,
        status: 'Inactive',
      },
    })

    vi.spyOn(window, 'confirm').mockReturnValue(true)

    render(<EmployerCompanyPage />)

    fireEvent.click(
      await screen.findByRole('button', {
        name: 'Deactivate company',
      }),
    )

    expect(
      await screen.findByRole('status'),
    ).toHaveTextContent(
      'Company deactivated successfully.',
    )

    expect(api.patch).toHaveBeenCalledWith(
      '/companies/me/status',
      {
        status: 'Inactive',
      },
    )

    expect(
      screen.getByText('Inactive'),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('button', {
        name: 'Reactivate company',
      }),
    ).toBeInTheDocument()
  })
})