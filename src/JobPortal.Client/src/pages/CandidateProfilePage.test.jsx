import {
  fireEvent,
  render,
  screen,
} from '@testing-library/react'
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'
import api from '../services/api'
import CandidateProfilePage from './CandidateProfilePage'

vi.mock('../services/api', async (importOriginal) => {
  const actual = await importOriginal()

  return {
    ...actual,
    default: {
      get: vi.fn(),
      put: vi.fn(),
    },
  }
})

describe('CandidateProfilePage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('loads and displays an existing Candidate profile', async () => {
    api.get
      .mockResolvedValueOnce({
        data: [
          {
            skillId: 1,
            name: 'C#',
          },
          {
            skillId: 2,
            name: 'React',
          },
        ],
      })
      .mockResolvedValueOnce({
        data: {
          candidateProfileId: 1,
          userId: 1,
          phoneNumber: '9032931914',
          location: 'Hyderabad',
          education: 'B.Tech CSE',
          experienceYears: 1,
          resumeUrl: 'https://example.com/resume.pdf',
          skills: [
            {
              skillId: 1,
              name: 'C#',
            },
          ],
        },
      })

    render(<CandidateProfilePage />)

    expect(
      await screen.findByDisplayValue('Hyderabad'),
    ).toBeInTheDocument()

    expect(
      screen.getByDisplayValue('B.Tech CSE'),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('checkbox', { name: 'C#' }),
    ).toBeChecked()

    expect(
      screen.getByRole('checkbox', { name: 'React' }),
    ).not.toBeChecked()

    expect(api.get).toHaveBeenCalledWith('/skills')
    expect(api.get).toHaveBeenCalledWith(
      '/candidate-profile/me',
    )
  })

  it('saves the Candidate profile', async () => {
    api.get
      .mockResolvedValueOnce({
        data: [
          {
            skillId: 1,
            name: 'C#',
          },
        ],
      })
      .mockRejectedValueOnce({
        response: {
          status: 404,
          data: {
            message: 'Candidate profile was not found.',
          },
        },
      })

    api.put.mockResolvedValueOnce({
      data: {
        candidateProfileId: 1,
        userId: 1,
        phoneNumber: null,
        location: 'Hyderabad',
        education: 'B.Tech CSE',
        experienceYears: 0,
        resumeUrl: 'https://example.com/resume.pdf',
        skills: [
          {
            skillId: 1,
            name: 'C#',
          },
        ],
      },
    })

    render(<CandidateProfilePage />)

    await screen.findByRole('heading', {
      name: 'Candidate Profile',
    })

    fireEvent.change(
      screen.getByLabelText('Location'),
      {
        target: {
          value: 'Hyderabad',
        },
      },
    )

    fireEvent.change(
      screen.getByLabelText('Education'),
      {
        target: {
          value: 'B.Tech CSE',
        },
      },
    )

    fireEvent.change(
      screen.getByLabelText('Resume URL'),
      {
        target: {
          value: 'https://example.com/resume.pdf',
        },
      },
    )

    fireEvent.click(
      screen.getByRole('checkbox', { name: 'C#' }),
    )

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Save profile',
      }),
    )

    expect(
      await screen.findByRole('status'),
    ).toHaveTextContent('Profile saved successfully.')

    expect(api.put).toHaveBeenCalledWith(
      '/candidate-profile/me',
      {
        phoneNumber: null,
        location: 'Hyderabad',
        education: 'B.Tech CSE',
        experienceYears: 0,
        resumeUrl: 'https://example.com/resume.pdf',
        skillIds: [1],
      },
    )
  })

  it('displays API validation errors when saving fails', async () => {
  api.get
    .mockResolvedValueOnce({
      data: [
        {
          skillId: 1,
          name: 'C#',
        },
      ],
    })
    .mockRejectedValueOnce({
      response: {
        status: 404,
        data: {
          message: 'Candidate profile was not found.',
        },
      },
    })

  api.put.mockRejectedValueOnce({
    response: {
      status: 400,
      data: {
        errors: {
          ResumeUrl: [
            'The ResumeUrl field is not a valid URL.',
          ],
        },
      },
    },
  })

  render(<CandidateProfilePage />)

  await screen.findByRole('heading', {
    name: 'Candidate Profile',
  })

  fireEvent.change(
    screen.getByLabelText('Location'),
    {
      target: {
        value: 'Hyderabad',
      },
    },
  )

  fireEvent.change(
    screen.getByLabelText('Education'),
    {
      target: {
        value: 'B.Tech CSE',
      },
    },
  )

  fireEvent.change(
    screen.getByLabelText('Resume URL'),
    {
      target: {
        value: 'https://example.com/resume.pdf',
      },
    },
  )

  fireEvent.click(
    screen.getByRole('checkbox', { name: 'C#' }),
  )

  fireEvent.click(
    screen.getByRole('button', {
      name: 'Save profile',
    }),
  )

  expect(
    await screen.findByRole('alert'),
  ).toHaveTextContent(
    'The ResumeUrl field is not a valid URL.',
  )
})
})