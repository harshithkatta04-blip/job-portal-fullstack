import { useEffect, useState } from 'react'
import api, { getErrorMessage } from '../services/api'

const emptyForm = {
  phoneNumber: '',
  location: '',
  education: '',
  experienceYears: '0',
  resumeUrl: '',
  skillIds: [],
}

function CandidateProfilePage() {
  const [formData, setFormData] = useState(emptyForm)
  const [skills, setSkills] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    let ignore = false

    async function loadPage() {
      setIsLoading(true)
      setError('')

      try {
        const [skillsResponse, profileResponse] = await Promise.all([
          api.get('/skills'),
          api.get('/candidate-profile/me').catch((requestError) => {
            if (requestError.response?.status === 404) {
              return null
            }

            throw requestError
          }),
        ])

        if (ignore) {
          return
        }

        setSkills(skillsResponse.data)

        if (profileResponse) {
          const profile = profileResponse.data

          setFormData({
            phoneNumber: profile.phoneNumber ?? '',
            location: profile.location,
            education: profile.education,
            experienceYears: String(profile.experienceYears),
            resumeUrl: profile.resumeUrl,
            skillIds: profile.skills.map((skill) => skill.skillId),
          })
        }
      } catch (requestError) {
        if (!ignore) {
          setError(
            getErrorMessage(
              requestError,
              'Unable to load your profile. Please try again.',
            ),
          )
        }
      } finally {
        if (!ignore) {
          setIsLoading(false)
        }
      }
    }

    loadPage()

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

  function handleSkillChange(event) {
    const skillId = Number(event.target.value)
    const isChecked = event.target.checked

    setFormData((currentData) => ({
      ...currentData,
      skillIds: isChecked
        ? [...currentData.skillIds, skillId]
        : currentData.skillIds.filter(
          (selectedSkillId) => selectedSkillId !== skillId,
        ),
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setMessage('')
    setIsSaving(true)

    try {
      const request = {
        phoneNumber: formData.phoneNumber.trim() || null,
        location: formData.location.trim(),
        education: formData.education.trim(),
        experienceYears: Number(formData.experienceYears),
        resumeUrl: formData.resumeUrl.trim(),
        skillIds: formData.skillIds,
      }

      const response = await api.put('/candidate-profile/me', request)
      const profile = response.data

      setFormData({
        phoneNumber: profile.phoneNumber ?? '',
        location: profile.location,
        education: profile.education,
        experienceYears: String(profile.experienceYears),
        resumeUrl: profile.resumeUrl,
        skillIds: profile.skills.map((skill) => skill.skillId),
      })

      setMessage('Profile saved successfully.')
    } catch (requestError) {
      setError(
        getErrorMessage(
          requestError,
          'Unable to save your profile. Please try again.',
        ),
      )
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <main>
        <p>Loading profile...</p>
      </main>
    )
  }

  return (
    <main>
      <h1>Candidate Profile</h1>

      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}

      <form onSubmit={handleSubmit}>
        <label htmlFor="phoneNumber">Phone number</label>
        <input
          id="phoneNumber"
          name="phoneNumber"
          type="tel"
          maxLength="20"
          value={formData.phoneNumber}
          onChange={handleChange}
        />

        <label htmlFor="location">Location</label>
        <input
          id="location"
          name="location"
          type="text"
          maxLength="150"
          required
          value={formData.location}
          onChange={handleChange}
        />

        <label htmlFor="education">Education</label>
        <textarea
          id="education"
          name="education"
          maxLength="500"
          required
          value={formData.education}
          onChange={handleChange}
        />

        <label htmlFor="experienceYears">
          Years of experience
        </label>
        <input
          id="experienceYears"
          name="experienceYears"
          type="number"
          min="0"
          max="60"
          required
          value={formData.experienceYears}
          onChange={handleChange}
        />

        <label htmlFor="resumeUrl">Resume URL</label>
        <input
          id="resumeUrl"
          name="resumeUrl"
          type="url"
          maxLength="1000"
          required
          value={formData.resumeUrl}
          onChange={handleChange}
        />

        <fieldset>
          <legend>Skills</legend>

          {skills.length === 0 ? (
            <p>No skills are currently available.</p>
          ) : (
            skills.map((skill) => (
              <label key={skill.skillId}>
                <input
                  type="checkbox"
                  value={skill.skillId}
                  checked={formData.skillIds.includes(
                    skill.skillId,
                  )}
                  onChange={handleSkillChange}
                />
                {skill.name}
              </label>
            ))
          )}
        </fieldset>

        <button
          type="submit"
          disabled={
            isSaving ||
            skills.length === 0 ||
            formData.skillIds.length === 0
          }
        >
          {isSaving ? 'Saving...' : 'Save profile'}
        </button>
      </form>
    </main>
  )
}

export default CandidateProfilePage