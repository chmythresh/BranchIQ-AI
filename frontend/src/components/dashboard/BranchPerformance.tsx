import { branches } from '../../data/dashboardData'

export default function BranchPerformance() {
  return (
    <section className="bi-card">
      <div className="bi-card-heading">
        <div>
          <h3>Branch Performance</h3>
          <p>Regional banking operations overview</p>
        </div>
      </div>

      <div className="bi-table-scroll">
        <table className="bi-table">
          <thead>
            <tr>
              <th>Branch</th>
              <th>Visits</th>
              <th>Avg. Wait</th>
              <th>Capacity</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {branches.map(branch => (
              <tr key={branch.name}>
                <td>{branch.name}</td>
                <td>{branch.visits.toLocaleString()}</td>
                <td>{branch.wait} min</td>
                <td>
                  <div className="bi-capacity">
                    <div className="bi-progress">
                      <div style={{
                        width: `${branch.load}%`,
                        background: branch.load > 90
                          ? '#fb7185'
                          : branch.load > 80
                          ? '#fbbf24'
                          : '#2dd4bf'
                      }} />
                    </div>
                    {branch.load}%
                  </div>
                </td>
                <td>
                  <span className={`bi-status ${branch.status.toLowerCase()}`}>
                    {branch.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
