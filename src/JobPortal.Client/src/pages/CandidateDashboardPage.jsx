import { Link } from 'react-router-dom'

function CandidateDashboardPage() {
  return (
    <main>
      <h1>Candidate Dashboard</h1>
      <p>Manage your profile and view your job applications.</p>

      <nav aria-label="Candidate dashboard">
        <ul>
          <li>
            <Link to="/candidate/profile">
              Create or update profile
            </Link>
          </li>

          <li>
            <Link to="/candidate/applications">
              View my applications
            </Link>
          </li>

          <li>
            <Link to="/jobs">Browse available jobs</Link>
          </li>
        </ul>
      </nav>
    </main>
  )
}

export default CandidateDashboardPage