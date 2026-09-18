import {
    fireEvent,
    render,
    screen,
} from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest'
import api from '../services/api'
import CandidateApplicationsPage from './CandidateApplicationsPage'

vi.mock('../services/api', () => ({
    default: {
        get: vi.fn(),
        patch: vi.fn(),
    },
}))

const application = {
    applicationId: 10,
    jobId: 2,
    jobTitle: 'Associate .NET Developer',
    jobStatus: 'Open',
    companyId: 1,
    companyName: 'Test Technologies',
    candidateUserId: 1,
    candidateName: 'Test Candidate',
    candidateEmail: 'candidate@example.com',
    resumeUrl: 'https://example.com/resume.pdf',
    coverLetter: 'I am interested in this role.',
    status: 'Applied',
    appliedAt: '2026-09-18T00:00:00Z',
    updatedAt: '2026-09-18T00:00:00Z',
}

function createListResponse(items) {
    return {
        items,
        page: 1,
        pageSize: 10,
        totalCount: items.length,
        totalPages: items.length === 0 ? 0 : 1,
    }
}

function renderPage() {
    return render(
        <MemoryRouter>
            <CandidateApplicationsPage />
        </MemoryRouter>,
    )
}

describe('CandidateApplicationsPage', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('loads and displays the candidate applications', async () => {
        api.get.mockResolvedValueOnce({
            data: createListResponse([application]),
        })

        renderPage()

        expect(
            await screen.findByRole('link', {
                name: 'Associate .NET Developer',
            }),
        ).toHaveAttribute('href', '/jobs/2')

        expect(
            screen.getByText('Test Technologies'),
        ).toBeInTheDocument()

        expect(
            screen.getByText(/Application status:/),
        ).toHaveTextContent('Application status: Applied')

        expect(
            screen.getByRole('link', {
                name: 'View submitted resume',
            }),
        ).toHaveAttribute(
            'href',
            'https://example.com/resume.pdf',
        )

        expect(api.get).toHaveBeenCalledWith(
            '/applications/me',
            {
                params: {
                    page: 1,
                    pageSize: 10,
                },
            },
        )
    })

    it('withdraws an eligible application', async () => {
        api.get.mockResolvedValueOnce({
            data: createListResponse([application]),
        })

        api.patch.mockResolvedValueOnce({
            data: {
                ...application,
                status: 'Withdrawn',
                updatedAt: '2026-09-18T01:00:00Z',
            },
        })

        vi.spyOn(window, 'confirm').mockReturnValue(true)

        renderPage()

        fireEvent.click(
            await screen.findByRole('button', {
                name: 'Withdraw application',
            }),
        )

        expect(
            await screen.findByRole('status'),
        ).toHaveTextContent(
            'Application withdrawn successfully.',
        )

        expect(api.patch).toHaveBeenCalledWith(
            '/applications/10/withdraw',
        )

        expect(
            screen.getByText(/Application status:/),
        ).toHaveTextContent('Application status: Withdrawn')

        expect(
            screen.queryByRole('button', {
                name: 'Withdraw application',
            }),
        ).not.toBeInTheDocument()
    })
})