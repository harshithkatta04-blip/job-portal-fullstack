import { Link } from 'react-router-dom'

function EmployerDashboardPage() {
  return (
    <main>
      <h1>Employer Dashboard</h1>
      <p>Manage your company, jobs and applicants.</p>

      <ul>
        <li>
          <Link to="/employer/company">
            Manage company profile
          </Link>
        </li>
        <li>
          <Link to="/jobs">Browse public jobs</Link>
        </li>
      </ul>
    </main>
  )
}

export default EmployerDashboardPage