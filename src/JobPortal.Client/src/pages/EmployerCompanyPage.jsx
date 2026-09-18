import { useEffect, useState } from 'react'
import api, { getErrorMessage } from '../services/api'

function EmployerCompanyPage() {
  const [company, setCompany] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    website: '',
    location: '',
    description: '',
  })
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isUpdatingStatus, setIsUpdatingStatus] =
    useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    let ignore = false

    async function loadCompany() {
      setIsLoading(true)
      setError('')

      try {
        const response = await api.get('/companies/me')

        if (!ignore) {
          const loadedCompany = response.data

          setCompany(loadedCompany)
          setFormData({
            name: loadedCompany.name,
            website: loadedCompany.website ?? '',
            location: loadedCompany.location,
            description: loadedCompany.description,
          })
        }
      } catch (requestError) {
        if (!ignore) {
          setError(
            getErrorMessage(
              requestError,
              'Unable to load your company. Please try again.',
            ),
          )
        }
      } finally {
        if (!ignore) {
          setIsLoading(false)
        }
      }
    }

    loadCompany()

    return () => {
      ignore = true
    }
  }, [])

  function handleChange(event) {
    const { name, value } = event.target

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setIsSaving(true)
    setError('')
    setMessage('')

    try {
      const response = await api.put('/companies/me', {
        name: formData.name,
        website: formData.website || null,
        location: formData.location,
        description: formData.description,
      })

      setCompany(response.data)
      setMessage('Company profile saved successfully.')
    } catch (requestError) {
      setError(
        getErrorMessage(
          requestError,
          'Unable to save your company profile. Please try again.',
        ),
      )
    } finally {
      setIsSaving(false)
    }
  }

  async function handleStatusChange() {
    const nextStatus =
      company.status === 'Active' ? 'Inactive' : 'Active'

    const action =
      nextStatus === 'Inactive' ? 'deactivate' : 'reactivate'

    const confirmed = window.confirm(
      `Are you sure you want to ${action} your company?`,
    )

    if (!confirmed) {
      return
    }

    setIsUpdatingStatus(true)
    setError('')
    setMessage('')

    try {
      const response = await api.patch(
        '/companies/me/status',
        {
          status: nextStatus,
        },
      )

      setCompany(response.data)
      setMessage(
        nextStatus === 'Active'
          ? 'Company reactivated successfully.'
          : 'Company deactivated successfully.',
      )
    } catch (requestError) {
      setError(
        getErrorMessage(
          requestError,
          `Unable to ${action} your company. Please try again.`,
        ),
      )
    } finally {
      setIsUpdatingStatus(false)
    }
  }

  if (isLoading) {
    return (
      <main>
        <p>Loading company profile...</p>
      </main>
    )
  }

  if (!company) {
    return (
      <main>
        <h1>Company Profile</h1>
        <p role="alert">{error}</p>
      </main>
    )
  }

  return (
    <main>
      <h1>Company Profile</h1>

      <p>
        Company status: <strong>{company.status}</strong>
      </p>

      {company.status === 'Inactive' && (
        <p role="alert">
          Your company is inactive. Its jobs are hidden from
          Candidates.
        </p>
      )}

      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}

      <form onSubmit={handleSubmit}>
        <label htmlFor="name">Company name</label>
        <input
          id="name"
          name="name"
          type="text"
          maxLength={150}
          value={formData.name}
          onChange={handleChange}
          required
        />

        <label htmlFor="website">Website</label>
        <input
          id="website"
          name="website"
          type="url"
          maxLength={500}
          value={formData.website}
          onChange={handleChange}
        />

        <label htmlFor="location">Location</label>
        <input
          id="location"
          name="location"
          type="text"
          maxLength={150}
          value={formData.location}
          onChange={handleChange}
          required
        />

        <label htmlFor="description">
          Company description
        </label>
        <textarea
          id="description"
          name="description"
          maxLength={2000}
          rows={8}
          value={formData.description}
          onChange={handleChange}
          required
        />

        <button
          type="submit"
          disabled={isSaving || isUpdatingStatus}
        >
          {isSaving ? 'Saving...' : 'Save company profile'}
        </button>
      </form>

      <section>
        <h2>Company status</h2>

        <button
          type="button"
          disabled={isSaving || isUpdatingStatus}
          onClick={handleStatusChange}
        >
          {isUpdatingStatus
            ? 'Updating status...'
            : company.status === 'Active'
              ? 'Deactivate company'
              : 'Reactivate company'}
        </button>
      </section>
    </main>
  )
}

export default EmployerCompanyPage