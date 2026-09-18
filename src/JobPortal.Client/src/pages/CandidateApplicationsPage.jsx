import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { getErrorMessage } from '../services/api'

const pageSize = 10

function formatValue(value) {
  return value.replace(/([a-z])([A-Z])/g, '$1 $2')
}

function formatDate(value) {
  return new Date(value).toLocaleDateString()
}

function CandidateApplicationsPage() {
  const [response, setResponse] = useState({
    items: [],
    page: 1,
    pageSize,
    totalCount: 0,
    totalPages: 0,
  })
  const [page, setPage] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [withdrawingId, setWithdrawingId] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    let ignore = false

    async function loadApplications() {
      setIsLoading(true)
      setError('')

      try {
        const result = await api.get('/applications/me', {
          params: {
            page,
            pageSize,
          },
        })

        if (!ignore) {
          setResponse(result.data)
        }
      } catch (requestError) {
        if (!ignore) {
          setError(
            getErrorMessage(
              requestError,
              'Unable to load your applications. Please try again.',
            ),
          )
        }
      } finally {
        if (!ignore) {
          setIsLoading(false)
        }
      }
    }

    loadApplications()

    return () => {
      ignore = true
    }
  }, [page])

  async function handleWithdraw(applicationId) {
    const confirmed = window.confirm(
      'Are you sure you want to withdraw this application?',
    )

    if (!confirmed) {
      return
    }

    setWithdrawingId(applicationId)
    setError('')
    setMessage('')

    try {
      const result = await api.patch(
        `/applications/${applicationId}/withdraw`,
      )

      setResponse((currentResponse) => ({
        ...currentResponse,
        items: currentResponse.items.map((application) =>
          application.applicationId === applicationId
            ? result.data
            : application,
        ),
      }))

      setMessage('Application withdrawn successfully.')
    } catch (requestError) {
      setError(
        getErrorMessage(
          requestError,
          'Unable to withdraw the application. Please try again.',
        ),
      )
    } finally {
      setWithdrawingId(null)
    }
  }

  if (isLoading) {
    return (
      <main>
        <p>Loading applications...</p>
      </main>
    )
  }

  return (
    <main>
      <h1>My Applications</h1>

      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}

      {response.items.length === 0 ? (
        <section>
          <p>You have not applied for any jobs yet.</p>
          <Link to="/jobs">Browse available jobs</Link>
        </section>
      ) : (
        <>
          <p>
            {response.totalCount}{' '}
            {response.totalCount === 1
              ? 'application'
              : 'applications'}{' '}
            found
          </p>

          <section>
            {response.items.map((application) => {
              const canWithdraw =
                application.status === 'Applied' ||
                application.status === 'UnderReview'

              return (
                <article key={application.applicationId}>
                  <h2>
                    <Link to={`/jobs/${application.jobId}`}>
                      {application.jobTitle}
                    </Link>
                  </h2>

                  <p>{application.companyName}</p>
                  <p>
                    Application status:{' '}
                    {formatValue(application.status)}
                  </p>
                  <p>
                    Job status: {formatValue(application.jobStatus)}
                  </p>
                  <p>
                    Applied on: {formatDate(application.appliedAt)}
                  </p>

                  <a
                    href={application.resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View submitted resume
                  </a>

                  {application.coverLetter && (
                    <p>
                      Cover letter: {application.coverLetter}
                    </p>
                  )}

                  {canWithdraw && (
                    <button
                      type="button"
                      disabled={
                        withdrawingId === application.applicationId
                      }
                      onClick={() =>
                        handleWithdraw(application.applicationId)
                      }
                    >
                      {withdrawingId === application.applicationId
                        ? 'Withdrawing...'
                        : 'Withdraw application'}
                    </button>
                  )}
                </article>
              )
            })}
          </section>

          <nav aria-label="Application pagination">
            <button
              type="button"
              disabled={response.page <= 1}
              onClick={() =>
                setPage((currentPage) => currentPage - 1)
              }
            >
              Previous
            </button>

            <span>
              Page {response.page} of {response.totalPages}
            </span>

            <button
              type="button"
              disabled={
                response.totalPages === 0 ||
                response.page >= response.totalPages
              }
              onClick={() =>
                setPage((currentPage) => currentPage + 1)
              }
            >
              Next
            </button>
          </nav>
        </>
      )}
    </main>
  )
}

export default CandidateApplicationsPage